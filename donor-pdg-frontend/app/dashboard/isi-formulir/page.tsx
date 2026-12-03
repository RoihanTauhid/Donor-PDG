"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Stepper from "@/components/user/Stepper";
import { authService } from "@/service/authService";

export default function IsiFormulirPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [bloodType, setBloodType] = useState("A+");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Verifikasi alur berurutan: Syarat harus sudah disetujui
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasAgreed = sessionStorage.getItem("donor_step_persyaratan") === "true";
      if (!hasAgreed) {
        alert("Pemberitahuan: Anda harus membaca dan menyetujui persyaratan pendonor darah terlebih dahulu.");
        router.replace("/dashboard/persyaratan");
        return;
      }
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await authService.getProfile();
        if (user) {
          if (user.name) setName(user.name);
          if (user.phone) setPhone(user.phone);
          if (user.nik) setIdentityNumber(user.nik);
          if (user.blood_type) {
            let bt = user.blood_type.toUpperCase().trim();
            if (!bt.endsWith("+") && !bt.endsWith("-")) {
              bt = bt + (user.rhesus || "+");
            }
            setBloodType(bt);
          }
          if (user.gender) setGender(user.gender);
          if (user.address) setAddress(user.address);
          if (user.birth_date) setBirthDate(user.birth_date);
        }
      } catch (err) {
        console.error("Gagal mengambil data profil:", err);
      }
    };

    loadProfile();
  }, []);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfirmed) {
      alert("Harap centang konfirmasi bahwa data diri Anda sudah benar sebelum melanjutkan.");
      return;
    }

    setLoading(true);
    try {
      const rhesus = bloodType.includes("-") ? "-" : "+";
      if (typeof window !== "undefined") {
        sessionStorage.setItem("donor_step_formulir", "true");
        sessionStorage.setItem("donor_name", name);
        sessionStorage.setItem("donor_phone", phone);
        sessionStorage.setItem("donor_blood_type", bloodType);
        sessionStorage.setItem("donor_rhesus", rhesus);
        sessionStorage.setItem("donor_address", address);
      }
      router.push("/dashboard/input-jadwal");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/dashboard/persyaratan");
  };

  if (checkingAuth) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs text-grey-medium">Memeriksa kelengkapan alur pendaftaran...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 pb-12">
      <Stepper currentStep={2} />

      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-1">
            <span className="text-grey-dark">Verifikasi Data </span>
            <span className="text-primary">Pendonor Darah</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Data formulir otomatis mengikuti data profil resmi Anda yang telah terverifikasi.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0 self-start">
          🔒 Terisi Otomatis dari Profil
        </span>
      </div>

      <form onSubmit={handleNext} className="bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs space-y-5">
        <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
          <svg className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-bold">Data Terkunci Mengikuti Akun Terverifikasi</p>
            <p className="text-[11px] text-blue-800/80 mt-0.5">
              Kolom di bawah ini diambil langsung dari Profil Pendonor Anda dan tidak dapat diubah di sini.{" "}
              <Link href="/dashboard/profil" className="font-bold underline hover:text-blue-950">
                Ubah Data Profil →
              </Link>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Nama Lengkap (Sesuai KTP)
            </label>
            <input
              type="text"
              value={name || "-"}
              readOnly
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-semibold text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Nomor KTP / NIK
            </label>
            <input
              type="text"
              value={identityNumber || "Belum dilengkapi di Profil"}
              readOnly
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-mono font-semibold text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Nomor Telepon / WhatsApp
            </label>
            <input
              type="tel"
              value={phone || "-"}
              readOnly
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-semibold text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Tanggal Lahir
            </label>
            <input
              type="date"
              value={birthDate}
              readOnly
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-semibold text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Jenis Kelamin
            </label>
            <input
              type="text"
              value={gender || "-"}
              readOnly
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-semibold text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1.5">
              Golongan Darah & Rhesus
            </label>
            <div className="w-full px-4 py-2.5 rounded-xl border border-red-200 bg-red-50/70 text-primary font-black text-sm flex items-center justify-between cursor-not-allowed">
              <span>{bloodType || "-"}</span>
              <span className="text-[11px] font-semibold bg-white px-2 py-0.5 rounded-md border border-red-200 text-primary">
                {bloodType.includes("-") ? "Rhesus Negatif (Rh-)" : "Rhesus Positif (Rh+)"}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-grey-dark mb-1.5">
            Alamat Lengkap (Sesuai KTP)
          </label>
          <textarea
            rows={2}
            value={address || "-"}
            readOnly
            disabled
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-grey-dark/90 font-medium text-sm resize-none cursor-not-allowed"
          ></textarea>
        </div>

        {/* Konfirmasi Kebenaran Data */}
        <div className="p-4 sm:p-5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2.5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isConfirmed}
              onChange={(e) => setIsConfirmed(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-primary rounded cursor-pointer shrink-0"
            />
            <div className="text-xs sm:text-sm text-grey-dark leading-relaxed">
              <span className="font-bold">Apakah data diri Anda di atas sudah benar sesuai KTP?</span>{" "}
              Saya menyatakan seluruh identitas diri dan golongan darah di atas adalah benar untuk keperluan pendaftaran donor darah.
            </div>
          </label>
          <div className="pl-8 text-xs text-amber-800">
            Jika belum benar atau ingin memperbarui data diri,{" "}
            <Link href="/dashboard/profil" className="font-bold text-primary underline hover:text-primary/80">
              ubah profil data diri segera di sini →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 sm:gap-4 pt-4 border-t border-grey-medium/10">
          <button
            type="button"
            onClick={handleBack}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl border border-gray-300 text-grey-dark hover:bg-gray-50 text-[11px] sm:text-sm font-semibold transition-colors cursor-pointer text-center"
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali</span>
          </button>

          <button
            type="submit"
            disabled={loading || !isConfirmed}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-primary hover:bg-primary/90 text-white px-3 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-center"
          >
            <span>{loading ? "Memproses..." : "Lanjut ke Jadwal Donor"}</span>
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
