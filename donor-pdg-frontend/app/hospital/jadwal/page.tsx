"use client";

import React, { useState, useEffect } from "react";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function HospitalJadwalPage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [operationalDays, setOperationalDays] = useState("Senin - Sabtu");
  const [operationalHours, setOperationalHours] = useState("08:00 - 20:00 WIB");
  const [donationSchedule, setDonationSchedule] = useState("");

  const fetchHospital = async () => {
    setLoading(true);
    try {
      const data = await hospitalService.getMyHospital();
      setHospital(data);
      setOperationalDays(data.operational_days || "Senin - Sabtu");
      setOperationalHours(data.operational_hours || "08:00 - 20:00 WIB");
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
    <div className="space-y-6 max-w-4xl pb-12">
      <div>
        <h2 className="text-2xl font-extrabold text-grey-dark uppercase tracking-tight">
          Pengaturan <span className="text-primary">Jadwal Donor</span>
        </h2>
        <p className="text-xs text-grey-medium mt-1">
          Atur hari pelayanan, rentang jam buka donor, dan panduan kedatangan untuk calon pendonor di rumah sakit Anda.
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form Settings */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs">
          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Hari Pelayanan Donor Darah
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {["Senin - Sabtu", "Senin - Jumat", "Setiap Hari (Senin - Minggu)", "Senin - Kamis & Sabtu"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setOperationalDays(preset)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      operationalDays === preset
                        ? "bg-primary text-white border-primary font-bold"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={operationalDays}
                onChange={(e) => setOperationalDays(e.target.value)}
                placeholder="Contoh: Senin - Sabtu"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary focus:outline-none"
                required
              />
              <p className="text-[11px] text-grey-medium mt-1">
                Jadwal hari ini akan ditampilkan langsung di profil rumah sakit dan pemilihan jadwal donor bagi masyarakat.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Jam Operasional Donor Darah
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {["08:00 - 20:00 WIB", "08:00 - 21:00 WIB", "08:00 - 16:00 WIB", "08:00 - 14:00 WIB"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setOperationalHours(preset)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      operationalHours === preset
                        ? "bg-primary text-white border-primary font-bold"
                        : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={operationalHours}
                onChange={(e) => setOperationalHours(e.target.value)}
                placeholder="Contoh: 08:00 - 20:00 WIB"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-primary focus:outline-none"
                required
              />
              <p className="text-[11px] text-grey-medium mt-1">
                Contoh: 08:00 - 20:00 WIB atau 24 Jam UGD/UTD.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Panduan Kedatangan & Syarat Khusus Rumah Sakit
              </label>
              <textarea
                rows={4}
                value={donationSchedule}
                onChange={(e) => setDonationSchedule(e.target.value)}
                placeholder="Contoh: Lokasi pengambilan darah di Ruang UTD Lt. 1 Gedung B. Pendonor diharapkan istirahat cukup min. 6 jam sebelum donor dan membawa kartu identitas asli."
                className="w-full border border-gray-300 rounded-xl p-3.5 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary text-white font-bold py-3.5 rounded-xl hover:bg-primary/90 transition-all shadow-sm text-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {saving ? "Menyimpan Jadwal..." : "Simpan Perubahan Jadwal"}
            </button>
          </form>
        </div>

        {/* Live Preview Card */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-grey-dark pb-3 border-b border-gray-100 mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
              Preview Tampilan Calon Pendonor
            </h3>

            <div className="border border-red-100 bg-red-50/40 rounded-xl p-4 space-y-3">
              <div>
                <p className="text-[11px] font-bold text-primary uppercase">Rumah Sakit</p>
                <p className="text-sm font-extrabold text-grey-dark">{hospital?.name || "RS Semen Padang"}</p>
              </div>

              <div className="bg-white p-3 rounded-lg border border-red-100/60 shadow-2xs space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="font-semibold text-grey-dark">{operationalDays || "Senin - Sabtu"}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-semibold text-primary">{operationalHours || "08:00 - 20:00 WIB"}</span>
                </div>
              </div>

              {donationSchedule && (
                <div className="text-[11px] text-grey-dark bg-white p-2.5 rounded-lg border border-gray-100 italic">
                  &ldquo;{donationSchedule}&rdquo;
                </div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-grey-medium mt-6 text-center">
            Perubahan jadwal akan langsung terlihat saat calon pendonor memilih jadwal donor darah di website.
          </p>
        </div>
      </div>
    </div>
  );
}
