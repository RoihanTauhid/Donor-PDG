"use client";

import React, { useState, useEffect } from "react";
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
    setLoading(true);

    try {
      const rhesus = bloodType.includes("-") ? "-" : "+";
      // Simpan data profil terbaru
      await authService.updateProfile({
        name,
        phone,
        nik: identityNumber,
        address,
        gender,
        birth_date: birthDate,
        blood_type: bloodType,
        rhesus,
      });

      // Tandai langkah formulir telah selesai
      if (typeof window !== "undefined") {
        sessionStorage.setItem("donor_step_formulir", "true");
        sessionStorage.setItem("donor_name", name);
        sessionStorage.setItem("donor_phone", phone);
        sessionStorage.setItem("donor_blood_type", bloodType);
        sessionStorage.setItem("donor_rhesus", rhesus);
        sessionStorage.setItem("donor_address", address);
      }

      router.push("/dashboard/input-jadwal");
    } catch (err) {
      console.error("Gagal memperbarui data profil:", err);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("donor_step_formulir", "true");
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
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4">
      <Stepper currentStep={2} />

      <div className="mb-8">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-2">
          <span className="text-grey-dark">Isi Formulir </span>
          <span className="text-primary">Pendonor Darah</span>
        </h2>
        <p className="text-xs sm:text-sm text-grey-medium">
          Lengkapi data identitas pendonor darah di bawah ini dengan benar.
        </p>
      </div>

      <form onSubmit={handleNext} className="bg-white rounded-xl border border-grey-medium/20 p-6 md:p-8 shadow-xs space-y-6">
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
            Nama Lengkap <span className="text-primary">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-grey-medium/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm bg-white"
            placeholder="Masukkan nama lengkap Anda"
            required
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
            Nomor KTP / Identitas <span className="text-primary">*</span>
          </label>
          <input
            type="text"
            value={identityNumber}
            onChange={(e) => setIdentityNumber(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-grey-medium/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm bg-white"
            placeholder="Contoh: 1371012345670001"
            required
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
            Alamat Lengkap <span className="text-primary">*</span>
          </label>
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg border border-grey-medium/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none bg-white"
            placeholder="Masukkan alamat domisili Anda di Kota Padang"
            required
          ></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
              Nomor Telepon / WhatsApp <span className="text-primary">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-grey-medium/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm bg-white"
              placeholder="Contoh: 081234567890"
              required
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
              Tanggal Lahir <span className="text-primary">*</span>
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-grey-medium/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm bg-white"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2.5">
            Jenis Kelamin <span className="text-primary">*</span>
          </label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-grey-dark">
              <input
                type="radio"
                name="gender"
                value="Laki-laki"
                checked={gender === "Laki-laki"}
                onChange={(e) => setGender(e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary"
              />
              <span>Laki-laki</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-grey-dark">
              <input
                type="radio"
                name="gender"
                value="Perempuan"
                checked={gender === "Perempuan"}
                onChange={(e) => setGender(e.target.value)}
                className="w-4 h-4 text-primary focus:ring-primary"
              />
              <span>Perempuan</span>
            </label>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark">
              Golongan Darah & Rhesus Anda <span className="text-primary">*</span>
            </label>
            <span className="text-[11px] text-grey-medium">Pilih sesuai kartu golongan darah / KTP</span>
          </div>

          {/* 4 Kolom Golongan: Positif di Atas, Negatif di Bawah */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
            {[
              {
                group: "Golongan A",
                options: [
                  { type: "A+", desc: "Rh+ (Umum)" },
                  { type: "A-", desc: "Rh- (Langka)" },
                ],
              },
              {
                group: "Golongan B",
                options: [
                  { type: "B+", desc: "Rh+ (Umum)" },
                  { type: "B-", desc: "Rh- (Langka)" },
                ],
              },
              {
                group: "Golongan AB",
                options: [
                  { type: "AB+", desc: "Rh+ (Umum)" },
                  { type: "AB-", desc: "Rh- (Langka)" },
                ],
              },
              {
                group: "Golongan O",
                options: [
                  { type: "O+", desc: "Rh+ (Umum)" },
                  { type: "O-", desc: "Rh- (Langka)" },
                ],
              },
            ].map((col) => (
              <div
                key={col.group}
                className="bg-gray-50/70 border border-gray-200/80 rounded-xl p-2.5 flex flex-col gap-2"
              >
                <span className="text-[11px] font-bold text-grey-dark uppercase text-center block pb-1 border-b border-gray-200/60">
                  {col.group}
                </span>

                {col.options.map((item) => {
                  const isSelected = bloodType === item.type;
                  const isNeg = item.type.includes("-");

                  return (
                    <label
                      key={item.type}
                      className={`flex items-center justify-between py-2 px-2.5 rounded-lg border-2 cursor-pointer transition-all ${
                        isSelected
                          ? "border-primary bg-red-50 text-primary shadow-xs ring-2 ring-primary/20 font-bold"
                          : "border-gray-200 bg-white text-grey-dark hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="bloodType"
                        value={item.type}
                        checked={isSelected}
                        onChange={(e) => setBloodType(e.target.value)}
                        className="sr-only"
                      />
                      <span className={`text-sm font-extrabold ${isNeg ? "text-red-700" : ""}`}>
                        {item.type}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                          isNeg
                            ? "bg-amber-100 text-amber-800"
                            : "text-grey-medium"
                        }`}
                      >
                        {item.desc}
                      </span>
                    </label>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-grey-medium/10">
          <button
            type="button"
            onClick={handleBack}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-gray-300 text-grey-dark hover:bg-gray-50 text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali</span>
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-7 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm disabled:opacity-50"
          >
            <span>{loading ? "Menyimpan..." : "Lanjut ke Jadwal Donor"}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
