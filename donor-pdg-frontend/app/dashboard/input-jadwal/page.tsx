"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Stepper from "@/components/user/Stepper";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function InputJadwalPage() {
  const router = useRouter();
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>("");
  // Generate tanggal realtime 3 hari ke depan dalam format Bahasa Indonesia
  const generateDates = () => {
    const list: string[] = [];
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];

    for (let i = 0; i < 4; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dayName = days[d.getDay()];
      const dateNum = String(d.getDate()).padStart(2, "0");
      const monthName = months[d.getMonth()];
      const year = d.getFullYear();
      list.push(`${dayName}, ${dateNum} ${monthName} ${year}`);
    }
    return list;
  };

  const availableDates = generateDates();
  const [selectedDate, setSelectedDate] = useState<string>(availableDates[0]);
  const [customDate, setCustomDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("08:00 - 10:00");
  const [loading, setLoading] = useState<boolean>(true);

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

  // Ambil daftar rumah sakit asli dari database
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const data = await hospitalService.getAll();
        setHospitals(data);
        if (data.length > 0) {
          setSelectedHospitalId(data[0].id.toString());
        }
      } catch (err) {
        console.error("Gagal memuat rumah sakit:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, []);

  const selectedHospital = hospitals.find((h) => h.id.toString() === selectedHospitalId);

  // Format tanggal minimal untuk input type="date"
  const todayISO = new Date().toISOString().split("T")[0];

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedHospitalId) {
      alert("Silakan pilih Rumah Sakit tujuan");
      return;
    }

    const finalDate = customDate || selectedDate;
    if (!finalDate) {
      alert("Silakan pilih tanggal donor");
      return;
    }

    // Simpan pilihan ke sessionStorage untuk disubmit di langkah terakhir
    if (typeof window !== "undefined") {
      sessionStorage.setItem("donor_step_jadwal", "true");
      sessionStorage.setItem("donation_hospital_id", selectedHospitalId);
      sessionStorage.setItem("donation_hospital_name", selectedHospital?.name || "Rumah Sakit");
      sessionStorage.setItem("donation_date", finalDate);
      sessionStorage.setItem("donation_time", selectedTime);
    }

    router.push("/dashboard/surat-rujukan");
  };

  const handleBack = () => {
    router.push("/dashboard/isi-formulir");
  };

  return (
    <div className="w-full">
      <Stepper currentStep={3} />

      <h2 className="text-2xl font-extrabold tracking-tight mb-8 uppercase">
        <span className="text-grey-dark">Input Jadwal </span>
        <span className="text-primary">Pendonor Darah</span>
      </h2>

      <form onSubmit={handleNext} className="space-y-8">
        {/* Pilih Tanggal Realtime */}
        <div>
          <label className="block text-sm font-semibold text-grey-dark mb-3">Pilih Tanggal Donor (Realtime)</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            {availableDates.map((date, idx) => (
              <label key={date} className="relative cursor-pointer">
                <input
                  type="radio"
                  name="tanggalDonor"
                  value={date}
                  checked={!customDate && selectedDate === date}
                  onChange={() => {
                    setSelectedDate(date);
                    setCustomDate("");
                  }}
                  className="peer sr-only"
                />
                <div className="w-full rounded-md border border-grey-medium/30 bg-white p-3.5 text-center text-xs sm:text-sm font-medium text-grey-dark peer-checked:border-primary peer-checked:bg-primary/5 hover:bg-grey-light/30 transition-colors shadow-xs">
                  <div className="font-bold">{date.split(",")[0]}</div>
                  <div className="text-xs text-grey-medium mt-0.5">{date.split(",")[1]}</div>
                </div>
              </label>
            ))}
          </div>

          {/* Opsi Pilih Tanggal Lain */}
          <div className="max-w-md">
            <label className="block text-xs font-medium text-grey-medium mb-1.5">Atau pilih tanggal lain:</label>
            <input
              type="date"
              min={todayISO}
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setSelectedDate("");
              }}
              className="w-full rounded-md border border-grey-medium/50 bg-white py-2 px-3 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
            />
          </div>
        </div>

        {/* Pilih Waktu (Pagi s/d Malam 19:00 - 21:00) */}
        <div>
          <label className="block text-sm font-semibold text-grey-dark mb-2">Pilih Waktu / Sesi Donor</label>
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-full md:w-1/2 rounded-md border border-grey-medium/50 bg-white py-3 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
            required
          >
            <option value="" disabled>Pilih Waktu</option>
            <option value="08:00 - 10:00 WIB">Pagi: 08:00 - 10:00 WIB</option>
            <option value="10:00 - 12:00 WIB">Siang: 10:00 - 12:00 WIB</option>
            <option value="13:00 - 15:00 WIB">Siang: 13:00 - 15:00 WIB</option>
            <option value="16:00 - 18:00 WIB">Sore: 16:00 - 18:00 WIB</option>
            <option value="19:00 - 21:00 WIB">Malam: 19:00 - 21:00 WIB</option>
          </select>
        </div>

        {/* Pilih Rumah Sakit dari Database */}
        <div>
          <label className="block text-sm font-semibold text-grey-dark mb-2">Lokasi Unit Donor Darah / Rumah Sakit</label>
          <select
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            className="w-full md:w-1/2 rounded-md border border-grey-medium/50 bg-white py-3 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
            required
            disabled={loading}
          >
            <option value="" disabled>
              {loading ? "Memuat rumah sakit..." : "Pilih Lokasi Rumah Sakit"}
            </option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} - {h.address}
              </option>
            ))}
          </select>

          {/* Info Jadwal Operasional Rumah Sakit Terpilih */}
          {selectedHospital && (
            <div className="mt-3 p-3.5 bg-primary/5 border border-primary/20 rounded-md max-w-xl text-xs space-y-1">
              <div className="flex items-center gap-2 text-primary font-bold">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Jadwal Donor {selectedHospital.name}</span>
              </div>
              <p className="text-grey-dark">
                Hari: <strong className="font-semibold">{selectedHospital.operational_days || "Senin - Sabtu"}</strong>
                {" • "}
                Jam: <strong className="font-semibold">{selectedHospital.operational_hours || "08:00 - 20:00"}</strong>
              </p>
            </div>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="flex items-center justify-between pt-8">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center justify-center space-x-2 border border-grey-medium/50 text-grey-dark bg-white px-6 py-2.5 rounded-md hover:bg-grey-light/30 transition-colors shadow-xs font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali</span>
          </button>

          <button
            type="submit"
            className="flex items-center justify-center space-x-2 bg-primary text-white px-6 py-2.5 rounded-md hover:bg-primary/90 transition-colors shadow-xs font-medium"
          >
            <span>Selanjutnya</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
