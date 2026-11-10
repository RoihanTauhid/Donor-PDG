"use client";

import React, { useState, useEffect } from "react";
import { hospitalService, HospitalData } from "@/service/hospitalService";

const ALL_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export default function HospitalJadwalPage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [selectedDays, setSelectedDays] = useState<string[]>([
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ]);
  const [formatStyle, setFormatStyle] = useState<"detail" | "range">("detail");
  const [operationalDays, setOperationalDays] = useState("Senin - Sabtu");
  const [timeSlots, setTimeSlots] = useState<{ start: string; end: string }[]>([
    { start: "08:00", end: "20:00" },
  ]);
  const [operationalHours, setOperationalHours] = useState("08:00 - 20:00 WIB");
  const [donationSchedule, setDonationSchedule] = useState("");

  const parseHoursToSlots = (text: string): { start: string; end: string }[] => {
    if (!text || text.toLowerCase().includes("24 jam")) {
      return [{ start: "00:00", end: "23:59" }];
    }
    const matches = [...text.matchAll(/(\d{2}[:.]\d{2})\s*[-–]\s*(\d{2}[:.]\d{2})/g)];
    if (matches.length > 0) {
      return matches.map((m) => ({
        start: m[1].replace(".", ":"),
        end: m[2].replace(".", ":"),
      }));
    }
    return [{ start: "08:00", end: "20:00" }];
  };

  const generateHoursFromSlots = (slots: { start: string; end: string }[]): string => {
    if (slots.length === 0) return "";
    return (
      slots
        .map((s) => `${s.start.replace(":", ".")} - ${s.end.replace(":", ".")}`)
        .join(" & ") + " WIB"
    );
  };

  const parseDaysFromString = (text: string): string[] => {
    if (!text) return ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const lower = text.toLowerCase();

    if (
      lower.includes("setiap hari") ||
      (lower.includes("senin") && lower.includes("minggu"))
    ) {
      return [...ALL_DAYS];
    }

    // Check consecutive ranges
    for (let i = 0; i < ALL_DAYS.length; i++) {
      for (let j = i + 1; j < ALL_DAYS.length; j++) {
        const p1 = `${ALL_DAYS[i].toLowerCase()} - ${ALL_DAYS[j].toLowerCase()}`;
        const p2 = `${ALL_DAYS[i].toLowerCase()} s/d ${ALL_DAYS[j].toLowerCase()}`;
        if (lower.includes(p1) || lower.includes(p2)) {
          return ALL_DAYS.slice(i, j + 1);
        }
      }
    }

    // Check individual days
    const matched = ALL_DAYS.filter((d) => lower.includes(d.toLowerCase()));
    return matched.length > 0 ? matched : ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  };

  const generateDaysText = (days: string[], style: "detail" | "range") => {
    if (days.length === 0) return "Tutup";
    if (days.length === 7) return "Setiap Hari (Senin - Minggu)";

    const sorted = [...days].sort((a, b) => ALL_DAYS.indexOf(a) - ALL_DAYS.indexOf(b));

    if (style === "range") {
      const indices = sorted.map((d) => ALL_DAYS.indexOf(d));
      const isConsecutive = indices.every(
        (val, idx) => idx === 0 || val === indices[idx - 1] + 1
      );
      if (isConsecutive && sorted.length >= 2) {
        return `${ALL_DAYS[indices[0]]} - ${ALL_DAYS[indices[indices.length - 1]]}`;
      }
    }

    return sorted.join(", ");
  };

  const fetchHospital = async () => {
    setLoading(true);
    try {
      const data = await hospitalService.getMyHospital();
      setHospital(data);
      const daysText = data.operational_days || "Senin - Sabtu";
      const hoursText = data.operational_hours || "08.00 - 20.00 WIB";
      setOperationalDays(daysText);
      setSelectedDays(parseDaysFromString(daysText));
      setOperationalHours(hoursText);
      setTimeSlots(parseHoursToSlots(hoursText));
      setDonationSchedule(data.donation_schedule || "");
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat jadwal rumah sakit");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospital();
  }, []);

  const handleAddTimeSlot = () => {
    const nextSlots = [...timeSlots, { start: "16:00", end: "20:00" }];
    setTimeSlots(nextSlots);
    setOperationalHours(generateHoursFromSlots(nextSlots));
  };

  const handleRemoveTimeSlot = (index: number) => {
    if (timeSlots.length <= 1) return;
    const nextSlots = timeSlots.filter((_, idx) => idx !== index);
    setTimeSlots(nextSlots);
    setOperationalHours(generateHoursFromSlots(nextSlots));
  };

  const handleUpdateTimeSlot = (index: number, field: "start" | "end", value: string) => {
    const nextSlots = timeSlots.map((slot, idx) =>
      idx === index ? { ...slot, [field]: value } : slot
    );
    setTimeSlots(nextSlots);
    setOperationalHours(generateHoursFromSlots(nextSlots));
  };

  const handleApplyHourPreset = (presetText: string) => {
    setOperationalHours(presetText);
    setTimeSlots(parseHoursToSlots(presetText));
  };

  const toggleDay = (day: string) => {
    let nextDays: string[];
    if (selectedDays.includes(day)) {
      nextDays = selectedDays.filter((d) => d !== day);
    } else {
      nextDays = [...selectedDays, day];
    }
    setSelectedDays(nextDays);
    setOperationalDays(generateDaysText(nextDays, formatStyle));
  };

  const handleApplyPreset = (presetDays: string[], customText?: string) => {
    setSelectedDays(presetDays);
    if (customText) {
      setOperationalDays(customText);
    } else {
      setOperationalDays(generateDaysText(presetDays, formatStyle));
    }
  };

  const handleFormatChange = (newStyle: "detail" | "range") => {
    setFormatStyle(newStyle);
    setOperationalDays(generateDaysText(selectedDays, newStyle));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await hospitalService.updateMyHospital({
        operational_days: operationalDays,
        operational_hours: operationalHours,
        donation_schedule: donationSchedule,
      });

      setSuccessMsg("Jadwal operasional donor berhasil diperbarui!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan jadwal");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      <div>
        <h2 className="text-2xl font-extrabold text-grey-dark uppercase tracking-tight">
          Pengaturan <span className="text-primary">Jadwal Donor Fleksibel</span>
        </h2>
        <p className="text-xs text-grey-medium mt-1">
          Sesuaikan hari pelayanan operasional (misal: Senin - Minggu, Senin - Kamis saja, atau hari tertentu) dan jam buka UTD rumah sakit Anda.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-semibold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg("")} className="text-green-500 hover:text-green-700">✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg("")} className="text-red-500 hover:text-red-700">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Settings */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Bagian Hari Operasional */}
            <div className="space-y-3 pb-6 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="block text-xs font-bold text-grey-dark uppercase tracking-wider">
                  Hari Pelayanan Donor Darah <span className="text-primary">*</span>
                </label>

                {/* Format Switcher */}
                <div className="inline-flex items-center p-1 bg-gray-100 rounded-lg text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => handleFormatChange("detail")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      formatStyle === "detail"
                        ? "bg-white text-grey-dark shadow-xs font-bold"
                        : "text-grey-medium hover:text-grey-dark"
                    }`}
                  >
                    Rincian Hari (Senin, Selasa...)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormatChange("range")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      formatStyle === "range"
                        ? "bg-white text-grey-dark shadow-xs font-bold"
                        : "text-grey-medium hover:text-grey-dark"
                    }`}
                  >
                    Rentang (Senin - Kamis)
                  </button>
                </div>
              </div>

              {/* 7 Interactive Day Buttons (Pills) */}
              <div>
                <p className="text-xs text-grey-medium mb-2">
                  Klik untuk memilih hari aktif pelayanan donor:
                </p>
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {ALL_DAYS.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all border flex flex-col items-center justify-center cursor-pointer ${
                          isSelected
                            ? "bg-primary text-white border-primary shadow-xs ring-2 ring-primary/20"
                            : "bg-gray-50 text-grey-dark border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        <span className="text-[10px] opacity-80">{isSelected ? "✓" : "○"}</span>
                        <span>{day}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[11px] font-semibold text-grey-medium block">
                  Pilihan Cepat / Preset Populer:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset([...ALL_DAYS], "Setiap Hari (Senin - Minggu)")}
                    className="text-xs px-3 py-1.5 rounded-lg border bg-gray-50 border-gray-200 text-grey-dark hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    🌟 Setiap Hari (Senin - Minggu)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleApplyPreset(
                        ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
                        "Senin - Sabtu"
                      )
                    }
                    className="text-xs px-3 py-1.5 rounded-lg border bg-gray-50 border-gray-200 text-grey-dark hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    🏢 Senin - Sabtu
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleApplyPreset(
                        ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
                        "Senin - Jumat"
                      )
                    }
                    className="text-xs px-3 py-1.5 rounded-lg border bg-gray-50 border-gray-200 text-grey-dark hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    💼 Senin - Jumat
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleApplyPreset(
                        ["Senin", "Selasa", "Rabu", "Kamis"],
                        "Senin, Selasa, Rabu, Kamis"
                      )
                    }
                    className="text-xs px-3 py-1.5 rounded-lg border bg-red-50 border-red-200 text-primary hover:bg-red-100 font-bold cursor-pointer"
                  >
                    🗓️ Senin, Selasa, Rabu, Kamis
                  </button>
                </div>
              </div>

              {/* Custom Editable Text Field */}
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-grey-dark mb-1">
                  Teks Tampilan Jadwal Hari (Dapat Anda Edit Bebas):
                </label>
                <input
                  type="text"
                  value={operationalDays}
                  onChange={(e) => {
                    setOperationalDays(e.target.value);
                    setSelectedDays(parseDaysFromString(e.target.value));
                  }}
                  placeholder="Contoh: Senin, Selasa, Rabu, Kamis atau Setiap Hari (Senin - Minggu)"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary focus:outline-none bg-white"
                  required
                />
                <p className="text-[11px] text-grey-medium mt-1">
                  💡 Teks ini adalah yang ditampilkan langsung ke masyarakat di katalog faskes dan formulir donor darah.
                </p>
              </div>
            </div>

            {/* Bagian Jam Operasional Fleksibel (Mendukung Multi-Sesi per Hari) */}
            <div className="space-y-4 pb-6 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-bold text-grey-dark uppercase tracking-wider">
                    Jam Operasional Donor Darah <span className="text-primary">*</span>
                  </label>
                  <p className="text-[11px] text-grey-medium mt-0.5">
                    Anda dapat mengatur 1 sesi penuh atau menambahkan 2 sesi waktu operasional (misal Pagi & Sore/Malam).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddTimeSlot}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors cursor-pointer shrink-0 self-start"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Tambah Sesi Jam Operasional</span>
                </button>
              </div>

              {/* Time Slot Rows */}
              <div className="space-y-2.5">
                {timeSlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3"
                  >
                    <span className="text-xs font-extrabold text-primary bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg shrink-0">
                      Sesi {idx + 1}
                    </span>

                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => handleUpdateTimeSlot(idx, "start", e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                      <span className="text-xs font-bold text-grey-medium">s/d</span>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => handleUpdateTimeSlot(idx, "end", e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>

                    {timeSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTimeSlot(idx)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                        title="Hapus Sesi Ini"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Preset Jam Populer (Termasuk 2 Sesi) */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-grey-medium block">
                  Preset Cepat:
                </span>
                <div className="flex flex-wrap gap-2">
                  {[
                    "08.00 - 12.00 & 16.00 - 20.00 WIB",
                    "08.00 - 20.00 WIB",
                    "08.00 - 16.00 WIB",
                    "08.00 - 14.00 WIB",
                    "24 Jam Penuh (UGD / UTD)",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleApplyHourPreset(preset)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        operationalHours === preset
                          ? "bg-primary text-white border-primary font-bold"
                          : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-grey-dark mb-1">
                  Teks Jam Operasional Final (Dapat Diedit Manual):
                </label>
                <input
                  type="text"
                  value={operationalHours}
                  onChange={(e) => setOperationalHours(e.target.value)}
                  placeholder="Contoh: 08.00 - 12.00 & 16.00 - 20.00 WIB"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary focus:outline-none bg-white"
                  required
                />
              </div>
            </div>

            {/* Bagian Catatan / Panduan */}
            <div>
              <label className="block text-xs font-bold text-grey-dark uppercase tracking-wider mb-1.5">
                Panduan Kedatangan & Catatan Tambahan (Opsional)
              </label>
              <textarea
                rows={3}
                value={donationSchedule}
                onChange={(e) => setDonationSchedule(e.target.value)}
                placeholder="Contoh: Lokasi UTD di Gedung B Lantai 1. Calon pendonor diharapkan tidur minimal 6 jam, sarapan terlebih dahulu, dan membawa KTP asli."
                className="w-full border border-gray-300 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 transition-all shadow-sm text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Menyimpan Jadwal..." : "Simpan Perubahan Jadwal Fleksibel"}
            </button>
          </form>
        </div>

        {/* Live Preview Card */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-grey-dark pb-3 border-b border-gray-100 mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
              Live Preview untuk Pendonor
            </h3>

            <div className="border border-red-100 bg-red-50/40 rounded-xl p-4 space-y-3.5">
              <div>
                <span className="text-[10px] font-extrabold text-primary uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-red-100">
                  Unit Donor Darah
                </span>
                <p className="text-base font-extrabold text-grey-dark mt-1.5">{hospital?.name || "Rumah Sakit"}</p>
                <p className="text-xs text-grey-medium">{hospital?.address || "Kota Padang"}</p>
              </div>

              {/* Day badges preview */}
              <div className="bg-white p-3 rounded-xl border border-red-100/60 shadow-2xs space-y-2.5">
                <div>
                  <span className="text-[10px] font-bold text-grey-medium uppercase block mb-1">Hari Pelayanan:</span>
                  <div className="flex flex-wrap gap-1">
                    {ALL_DAYS.map((d) => {
                      const active = selectedDays.includes(d);
                      return (
                        <span
                          key={d}
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            active
                              ? "bg-green-100 text-green-800 border border-green-200"
                              : "bg-gray-100 text-gray-400 line-through"
                          }`}
                        >
                          {d.slice(0, 3)}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-bold text-grey-dark">{operationalDays || "Senin - Sabtu"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-bold text-primary">{operationalHours || "08:00 - 20:00 WIB"}</span>
                  </div>
                </div>
              </div>

              {donationSchedule && (
                <div className="text-xs text-grey-dark bg-white p-3 rounded-xl border border-gray-100 italic leading-relaxed">
                  &ldquo;{donationSchedule}&rdquo;
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 text-[11px] text-grey-medium text-center">
            Informasi jadwal ini otomatis terintegrasi ke seluruh halaman pencarian donor darah Kota Padang.
          </div>
        </div>
      </div>
    </div>
  );
}
