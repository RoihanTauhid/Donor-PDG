"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Stepper from "@/components/user/Stepper";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

const ALL_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const DAY_INDEX_MAP: { [key: number]: string } = {
  0: "Minggu",
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

// Helper: Parse hari operasional dari database menjadi daftar hari yang diizinkan
const parseOperationalDays = (text?: string): string[] => {
  if (!text) return ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const lower = text.toLowerCase().trim();

  // Jika buka setiap hari atau 24 jam
  if (
    lower.includes("setiap hari") ||
    lower.includes("24 jam") ||
    (lower.includes("senin") && lower.includes("minggu") && !lower.includes(","))
  ) {
    return [...ALL_DAYS];
  }

  // Cek range berturutan (contoh: "Senin - Sabtu", "Senin - Jumat", "Senin s/d Jumat")
  for (let i = 0; i < ALL_DAYS.length; i++) {
    for (let j = i + 1; j < ALL_DAYS.length; j++) {
      const p1 = `${ALL_DAYS[i].toLowerCase()} - ${ALL_DAYS[j].toLowerCase()}`;
      const p2 = `${ALL_DAYS[i].toLowerCase()} s/d ${ALL_DAYS[j].toLowerCase()}`;
      const p3 = `${ALL_DAYS[i].toLowerCase()} sd ${ALL_DAYS[j].toLowerCase()}`;
      if (lower.includes(p1) || lower.includes(p2) || lower.includes(p3)) {
        return ALL_DAYS.slice(i, j + 1);
      }
    }
  }

  // Cek hari spesifik yang tercantum (contoh: "Senin, Rabu, Jumat, Sabtu" atau "Senin dan Kamis")
  const matched = ALL_DAYS.filter((d) => lower.includes(d.toLowerCase()));
  return matched.length > 0 ? matched : ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
};

// Helper: Mengecek apakah rumah sakit buka pada hari tertentu
const isHospitalOpenOnDate = (d: Date, opDays?: string): boolean => {
  const allowedDays = parseOperationalDays(opDays);
  const currentDayName = DAY_INDEX_MAP[d.getDay()];
  return allowedDays.includes(currentDayName);
};

export default function InputJadwalPage() {
  const router = useRouter();
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [customDate, setCustomDate] = useState<string>("");
  const [dateWarning, setDateWarning] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [customTime, setCustomTime] = useState<string>("");

  // Format tanggal minimal untuk input type="date" (hari ini)
  const todayISO = new Date().toISOString().split("T")[0];

  // Verifikasi alur berurutan
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasAgreed = sessionStorage.getItem("donor_step_persyaratan") === "true";
      const hasForm = sessionStorage.getItem("donor_step_formulir") === "true";
      if (!hasAgreed) {
        alert("Pemberitahuan: Silakan setujui persyaratan pendonor darah terlebih dahulu.");
        router.replace("/dashboard/persyaratan");
        return;
      }
      if (!hasForm) {
        alert("Pemberitahuan: Silakan lengkapi formulir identitas pendonor terlebih dahulu.");
        router.replace("/dashboard/isi-formulir");
        return;
      }
    }
  }, [router]);

  // Ambil daftar rumah sakit asli dari database dan cek query param
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const data = await hospitalService.getAll();
        setHospitals(data);

        // Cek apakah ada query param ?hospitalId=...
        let initialId = "";
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const qId = params.get("hospitalId");
          if (qId && data.some((h) => h.id.toString() === qId)) {
            initialId = qId;
          }
        }

        if (!initialId && data.length > 0) {
          initialId = data[0].id.toString();
        }
        setSelectedHospitalId(initialId);
      } catch (err) {
        console.error("Gagal memuat rumah sakit:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, []);

  const selectedHospital = useMemo(
    () => hospitals.find((h) => h.id.toString() === selectedHospitalId),
    [hospitals, selectedHospitalId]
  );

  // Helper: Generate tanggal realtime yang hanya mencakup hari operasional RS terpilih
  const availableDates = useMemo(() => {
    const list: { full: string; dayName: string; dateNum: string; monthName: string; year: number }[] = [];
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    // Periksa hingga 21 hari ke depan untuk menemukan 4 hari operasional terdekat
    for (let i = 0; i < 21; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const isOpen = isHospitalOpenOnDate(d, selectedHospital?.operational_days);

      if (isOpen) {
        const dayName = days[d.getDay()];
        const dateNum = String(d.getDate()).padStart(2, "0");
        const monthName = months[d.getMonth()];
        const year = d.getFullYear();
        list.push({
          full: `${dayName}, ${dateNum} ${monthName} ${year}`,
          dayName,
          dateNum,
          monthName,
          year,
        });
      }

      if (list.length >= 4) break;
    }

    return list;
  }, [selectedHospital]);

  // Helper: Generate opsi jam / sesi berdasarkan jam operasional RS terpilih
  const availableTimeSlots = useMemo(() => {
    if (!selectedHospital?.operational_hours) {
      return [
        "08:00 - 10:00 WIB",
        "10:00 - 12:00 WIB",
        "13:00 - 15:00 WIB",
        "16:00 - 18:00 WIB",
      ];
    }

    const op = selectedHospital.operational_hours.replace(/wib/gi, "").trim();

    // Jika ada multi-sesi jam operasional dengan separator '&' atau ',' (contoh: "08.00 - 12.00 & 16.00 - 20.00")
    if (op.includes("&") || op.includes(",")) {
      const parts = op.split(/[&,]/).map((s) => s.trim()).filter(Boolean);
      return parts.map((part, idx) => {
        const cleanPart = part.replace(/\./g, ":");
        return `Sesi ${idx + 1}: ${cleanPart} WIB`;
      });
    }

    // Jika rentang tunggal (contoh: "08:00 - 20:00" atau "08.00 - 14.00")
    const match = op.match(/(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/);
    if (match) {
      const startH = parseInt(match[1], 10);
      const endH = parseInt(match[3], 10);
      const slots: string[] = [];

      for (let h = startH; h < endH; h += 2) {
        const nextH = Math.min(h + 2, endH);
        slots.push(
          `${String(h).padStart(2, "0")}:00 - ${String(nextH).padStart(2, "0")}:00 WIB`
        );
      }

      if (slots.length > 0) return slots;
    }

    // Fallback: Tampilkan waktu operasional RS
    return [`Sesi Operasional: ${selectedHospital.operational_hours}`];
  }, [selectedHospital]);

  // Reset tanggal & jam saat berganti rumah sakit agar selalu sinkron dengan ketersediaan RS terpilih
  useEffect(() => {
    if (availableDates.length > 0) {
      setSelectedDate(availableDates[0].full);
      setCustomDate("");
      setDateWarning("");
    }
    if (availableTimeSlots.length > 0) {
      setSelectedTime(availableTimeSlots[0]);
      setCustomTime("");
    }
  }, [selectedHospitalId, availableDates, availableTimeSlots]);

  // Validasi jika user memilih tanggal manual dari input kalender
  const handleCustomDateChange = (dateVal: string) => {
    setCustomDate(dateVal);
    setSelectedDate("");

    if (!dateVal) {
      setDateWarning("");
      return;
    }

    const [yearStr, monthStr, dayStr] = dateVal.split("-");
    const pickedDate = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1, parseInt(dayStr, 10));
    const isOpen = isHospitalOpenOnDate(pickedDate, selectedHospital?.operational_days);
    const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const dayName = dayNames[pickedDate.getDay()];

    if (!isOpen) {
      setDateWarning(
        `⚠️ Peringatan: ${selectedHospital?.name || "Rumah Sakit"} tidak beroperasi pada hari ${dayName}. Jadwal operasional: ${selectedHospital?.operational_days || "Senin - Sabtu"}.`
      );
    } else {
      setDateWarning("");
    }
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedHospitalId) {
      alert("Silakan pilih Rumah Sakit tujuan terlebih dahulu.");
      return;
    }

    const finalDate = customDate
      ? (() => {
          const [yearStr, monthStr, dayStr] = customDate.split("-");
          const d = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10) - 1, parseInt(dayStr, 10));
          const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
          const months = [
            "Januari", "Februari", "Maret", "April", "Mei", "Juni",
            "Juli", "Agustus", "September", "Oktober", "November", "Desember"
          ];
          return `${days[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
        })()
      : selectedDate;

    if (!finalDate) {
      alert("Silakan pilih tanggal donor.");
      return;
    }

    if (dateWarning) {
      alert("Tanggal yang Anda pilih berada di luar jadwal operasional rumah sakit. Silakan pilih hari buka faskes.");
      return;
    }

    const finalTime = customTime || selectedTime;
    if (!finalTime) {
      alert("Silakan pilih sesi waktu donor.");
      return;
    }

    // Simpan pilihan ke sessionStorage untuk disubmit di langkah terakhir (surat rujukan)
    if (typeof window !== "undefined") {
      sessionStorage.setItem("donor_step_jadwal", "true");
      sessionStorage.setItem("donation_hospital_id", selectedHospitalId);
      sessionStorage.setItem("donation_hospital_name", selectedHospital?.name || "Rumah Sakit");
      sessionStorage.setItem("donation_date", finalDate);
      sessionStorage.setItem("donation_time", finalTime);
    }

    router.push("/dashboard/surat-rujukan");
  };

  const handleBack = () => {
    router.push("/dashboard/isi-formulir");
  };

  return (
    <div className="w-full">
      <Stepper currentStep={3} />

      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight uppercase">
          <span className="text-grey-dark">Input Jadwal </span>
          <span className="text-primary">Pendonor Darah</span>
        </h2>
        <p className="text-xs md:text-sm text-grey-medium mt-1">
          Pilih unit donor darah rumah sakit terlebih dahulu untuk menyesuaikan tanggal dan sesi waktu yang disediakan oleh pihak faskes.
        </p>
      </div>

      <form onSubmit={handleNext} className="space-y-8">
        {/* ============================================================ */}
        {/* LANGKAH 1: PILIH LOKASI / UNIT DONOR DARAH RUMAH SAKIT DULU  */}
        {/* ============================================================ */}
        <div className="bg-white rounded-2xl border-2 border-primary/20 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-gray-100">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-black flex items-center justify-center shrink-0">
              1
            </span>
            <label className="text-sm md:text-base font-extrabold text-grey-dark">
              Pilih Lokasi Unit Donor Darah / Rumah Sakit
            </label>
            <span className="text-xs text-red-500 font-bold">*Wajib Pertama</span>
          </div>

          <div>
            <select
              value={selectedHospitalId}
              onChange={(e) => setSelectedHospitalId(e.target.value)}
              className="w-full rounded-xl border border-grey-medium/40 bg-white py-3 px-4 text-sm font-semibold text-grey-dark outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-xs transition-all cursor-pointer"
              required
              disabled={loading}
            >
              <option value="" disabled>
                {loading ? "Memuat data rumah sakit..." : "-- Pilih Unit Donor Darah / Rumah Sakit Tujuan --"}
              </option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} — {h.address}
                </option>
              ))}
            </select>
          </div>

          {/* Info Detail Jadwal Operasional Rumah Sakit yang Dipilih */}
          {selectedHospital && (
            <div className="p-4 bg-red-50/60 border border-red-100 rounded-xl space-y-2.5 transition-all animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-grey-dark text-sm md:text-base flex items-center gap-2">
                    <span className="text-primary font-bold">🏥</span> {selectedHospital.name}
                  </h4>
                  <p className="text-xs text-grey-medium mt-0.5">{selectedHospital.address}</p>
                </div>
                {selectedHospital.phone && (
                  <span className="text-xs bg-white text-grey-dark px-3 py-1 rounded-full border border-gray-200 font-medium w-fit">
                    Telp/UTD: {selectedHospital.phone}
                  </span>
                )}
              </div>

              <div className="pt-2 border-t border-red-100/60 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-grey-dark">🗓️ Hari Buka:</span>
                  <span className="font-extrabold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                    {selectedHospital.operational_days || "Senin - Sabtu"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-grey-dark">⏰ Jam Pelayanan:</span>
                  <span className="font-extrabold text-primary bg-white px-2 py-0.5 rounded border border-red-200">
                    {selectedHospital.operational_hours || "08:00 - 20:00 WIB"}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-grey-medium italic">
                ℹ️ Tanggal dan sesi waktu di bawah ini telah disesuaikan langsung dengan jam operasional yang ditetapkan oleh pihak {selectedHospital.name}.
              </p>
            </div>
          )}
        </div>

        {/* ============================================================ */}
        {/* LANGKAH 2: PILIH TANGGAL (HANYA HARI OPERASIONAL RUMAH SAKIT) */}
        {/* ============================================================ */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-gray-100">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-black flex items-center justify-center">
              2
            </span>
            <div>
              <label className="text-sm md:text-base font-extrabold text-grey-dark">
                Pilih Tanggal Donor
              </label>
              <p className="text-xs text-grey-medium">
                Pilihan tanggal yang tersedia hanya pada hari buka {selectedHospital?.name || "faskes"}
              </p>
            </div>
          </div>

          <div>
            <MobileCarousel
              desktopGridClass="md:grid-cols-2 lg:grid-cols-4 md:gap-3"
              itemCount={availableDates.length}
              className="mb-4"
            >
              {availableDates.map((item) => (
                <label key={item.full} className="relative cursor-pointer shrink-0 w-[68%] sm:w-[46%] md:w-auto snap-center">
                  <input
                    type="radio"
                    name="tanggalDonor"
                    value={item.full}
                    checked={!customDate && selectedDate === item.full}
                    onChange={() => {
                      setSelectedDate(item.full);
                      setCustomDate("");
                      setDateWarning("");
                    }}
                    className="peer sr-only"
                  />
                  <div className="w-full rounded-xl border border-grey-medium/30 bg-white p-3.5 text-center text-xs sm:text-sm font-medium text-grey-dark peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-2 peer-checked:ring-primary/20 hover:bg-gray-50 transition-all shadow-xs">
                    <div className="font-extrabold text-grey-dark">{item.dayName}</div>
                    <div className="text-xs text-primary font-bold mt-0.5">
                      {item.dateNum} {item.monthName}
                    </div>
                    <div className="text-[10px] text-green-700 bg-green-50 rounded mt-1.5 py-0.5 font-medium border border-green-100">
                      ✓ Unit Buka
                    </div>
                  </div>
                </label>
              ))}
            </MobileCarousel>

            {/* Opsi Pilih Tanggal Lain via Datepicker */}
            <div className="max-w-md pt-2">
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Atau pilih tanggal lain di kalender:
              </label>
              <input
                type="date"
                min={todayISO}
                value={customDate}
                onChange={(e) => handleCustomDateChange(e.target.value)}
                className="w-full rounded-xl border border-grey-medium/40 bg-white py-2.5 px-3.5 text-sm text-grey-dark outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-xs cursor-pointer"
              />
              {dateWarning && (
                <div className="mt-2 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium animate-in fade-in">
                  {dateWarning}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* LANGKAH 3: PILIH SESI JAM (SESUAI JAM OPERASIONAL RUMAH SAKIT) */}
        {/* ============================================================ */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-5 md:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-gray-100">
            <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-black flex items-center justify-center">
              3
            </span>
            <div>
              <label className="text-sm md:text-base font-extrabold text-grey-dark">
                Pilih Sesi / Waktu Donor
              </label>
              <p className="text-xs text-grey-medium">
                Sesi jam diatur langsung berdasarkan jam ketersediaan petugas UTD {selectedHospital?.name || "faskes"} ({selectedHospital?.operational_hours || "08:00 - 20:00 WIB"})
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Opsi Kartu Sesi Cepat */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {availableTimeSlots.map((slot) => (
                <label key={slot} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="sesiWaktu"
                    value={slot}
                    checked={!customTime && selectedTime === slot}
                    onChange={() => {
                      setSelectedTime(slot);
                      setCustomTime("");
                    }}
                    className="peer sr-only"
                  />
                  <div className="w-full rounded-xl border border-grey-medium/30 bg-white p-3.5 text-left text-xs sm:text-sm font-medium text-grey-dark peer-checked:border-primary peer-checked:bg-primary/5 peer-checked:ring-2 peer-checked:ring-primary/20 hover:bg-gray-50 transition-all shadow-xs flex items-center justify-between">
                    <div>
                      <div className="font-bold text-grey-dark">{slot}</div>
                      <div className="text-[11px] text-grey-medium mt-0.5">Pelayanan Donor</div>
                    </div>
                    <span className="text-primary font-black opacity-0 peer-checked:opacity-100">✓</span>
                  </div>
                </label>
              ))}
            </div>

            {/* Atau Input Waktu Khusus */}
            <div className="max-w-md pt-2">
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Atau tentukan jam perkiraan kedatangan khusus:
              </label>
              <input
                type="text"
                placeholder={`Contoh: 09:30 WIB (dalam rentang ${selectedHospital?.operational_hours || "08:00 - 20:00"})`}
                value={customTime}
                onChange={(e) => {
                  setCustomTime(e.target.value);
                  setSelectedTime("");
                }}
                className="w-full rounded-xl border border-grey-medium/40 bg-white py-2.5 px-3.5 text-sm text-grey-dark outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-xs"
              />
            </div>
          </div>
        </div>

        {/* Ringkasan Singkat Jadwal yang Dipilih */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-grey-medium font-medium">Ringkasan Rencana Donor:</span>
            <div className="font-extrabold text-grey-dark mt-0.5 text-sm">
              🏥 {selectedHospital?.name || "Belum dipilih"} • 🗓️ {customDate || selectedDate || "Belum dipilih"} • ⏰ {customTime || selectedTime || "Belum dipilih"}
            </div>
          </div>
          <span className="text-[11px] text-green-700 font-bold bg-green-50 px-2.5 py-1 rounded-full border border-green-200 shrink-0 w-fit">
            ✓ Siap Dicantumkan di Surat Rujukan
          </span>
        </div>

        {/* Tombol Aksi Navigasi */}
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 sm:gap-4 pt-3 sm:pt-4">
          <button
            type="button"
            onClick={handleBack}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 border border-grey-medium/50 text-grey-dark bg-white px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-xl hover:bg-gray-100 transition-colors shadow-xs font-bold text-[11px] sm:text-sm cursor-pointer text-center"
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali ke Formulir</span>
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-primary text-white px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-xl hover:bg-primary/90 transition-all shadow-sm shadow-primary/20 font-bold text-[11px] sm:text-sm cursor-pointer text-center"
          >
            <span>Lanjut ke Surat Rujukan</span>
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
