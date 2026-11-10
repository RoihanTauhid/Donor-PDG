"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authService, UserProfile } from "@/service/authService";
import { formatIndonesianDate } from "@/utils/formatDate";
import { API_BASE_URL } from "@/service/api";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"card" | "edit">("card");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewKtpModal, setPreviewKtpModal] = useState(false);

  // Form edit states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nik, setNik] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [birthDate, setBirthDate] = useState("");
  const [bloodType, setBloodType] = useState("A+");
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [ktpPreview, setKtpPreview] = useState<string | null>(null);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  const resolveUploadUrl = (path?: string) => {
    if (!path) return null;
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    const base = API_BASE_URL.replace("/api", "");
    return `${base}/${path.replace(/^\//, "")}`;
  };

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const user = await authService.getProfile();
      setProfile(user);

      if (user) {
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
        setNik(user.nik || "");
        setAddress(user.address || "");
        setGender(user.gender || "Laki-laki");
        setBirthDate(user.birth_date || "");

        if (user.blood_type) {
          let bt = user.blood_type.toUpperCase().trim();
          if (!bt.endsWith("+") && !bt.endsWith("-")) {
            bt = bt + (user.rhesus || "+");
          }
          setBloodType(bt);
        }

        setKtpPreview(resolveUploadUrl(user.ktp_image));
        setProfilePreview(resolveUploadUrl(user.profile_image));
      }
    } catch (err: any) {
      console.error("Gagal memuat profil:", err);
      setFeedback({ type: "error", text: err.message || "Gagal memuat profil pengguna" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleImageFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: (f: File) => void,
    setPreview: (p: string) => void,
    label: string
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert(`Ukuran ${label} maksimal 5MB`);
        return;
      }
      setFile(file);

      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("phone", phone);
      formData.append("email", email);
      formData.append("nik", nik);
      formData.append("address", address);
      formData.append("gender", gender);
      formData.append("birth_date", birthDate);
      formData.append("blood_type", bloodType);
      formData.append("rhesus", bloodType.includes("-") ? "-" : "+");

      if (ktpFile) {
        formData.append("ktp_image", ktpFile);
      }
      if (profileFile) {
        formData.append("profile_image", profileFile);
      }

      await authService.updateProfile(formData);
      setFeedback({ type: "success", text: "Profil dan data identitas Anda berhasil diperbarui!" });
      await fetchProfile();
      setActiveTab("card");
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Gagal menyimpan perubahan profil" });
    } finally {
      setSaving(false);
    }
  };

  const getAge = (dobString?: string) => {
    if (!dobString) return "-";
    try {
      const dob = new Date(dobString);
      const diff = Date.now() - dob.getTime();
      const ageDate = new Date(diff);
      return Math.abs(ageDate.getUTCFullYear() - 1970) + " Tahun";
    } catch {
      return "-";
    }
  };

  return (
    <div className="w-full max-w-4xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase">
            <span className="text-grey-dark">PROFIL & KARTU DIGITAL </span>
            <span className="text-primary">PENDONOR</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Data identitas kependudukan terverifikasi untuk kemudahan donor darah dan pemesanan darah di Kota Padang.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab("card")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "card"
                ? "bg-white text-primary shadow-xs"
                : "text-grey-medium hover:text-grey-dark"
            }`}
          >
            🪪 Kartu Pendonor
          </button>
          <button
            onClick={() => setActiveTab("edit")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "edit"
                ? "bg-white text-primary shadow-xs"
                : "text-grey-medium hover:text-grey-dark"
            }`}
          >
            ✏️ Ubah Data Profil
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 mb-6 rounded-2xl text-xs sm:text-sm flex items-center justify-between shadow-xs ${
            feedback.type === "success"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="font-bold ml-2">✕</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-grey-medium animate-pulse text-xs">
          Memuat data profil pengguna...
        </div>
      ) : activeTab === "card" ? (
        /* TAB 1: KARTU DIGITAL PENDONOR */
        <div className="space-y-6">
          {/* DIGITAL ID CARD */}
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-red-600 to-rose-700 text-white p-6 sm:p-8 shadow-xl border border-red-400/30">
            {/* Watermark Logo Background */}
            <div className="absolute -right-8 -bottom-10 opacity-10 pointer-events-none text-white">
              <svg className="w-72 h-72" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>

            {/* Card Header */}
            <div className="flex items-start justify-between border-b border-white/20 pb-4 mb-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-white/80 block">
                  KARTU TANDA PENDONOR RESMI
                </span>
                <h3 className="text-xl font-black tracking-tight">
                  DONOR.PDG <span className="font-light text-white/80">KOTA PADANG</span>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/30 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Terverifikasi
                </span>
              </div>
            </div>

            {/* Card Body */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              {/* Profile Avatar / Photo */}
              <div className="flex flex-col items-center sm:items-start">
                <div className="w-28 h-28 rounded-2xl bg-white/15 border-2 border-white/50 p-1 backdrop-blur-xs shadow-lg overflow-hidden flex items-center justify-center">
                  {profilePreview ? (
                    <img src={profilePreview} alt={profile?.name || "Foto Profil Pendonor"} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <span className="text-4xl font-black text-white">
                      {profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}
                    </span>
                  )}
                </div>
                <div className="mt-3 text-center sm:text-left">
                  <span className="text-[10px] text-white/70 block uppercase">Nomor Anggota</span>
                  <span className="text-xs font-mono font-bold tracking-wider bg-black/20 px-2.5 py-1 rounded-lg inline-block mt-0.5">
                    PDG-USR-{String(profile?.id || 1).padStart(5, "0")}
                  </span>
                </div>
              </div>

              {/* Identity Details */}
              <div className="sm:col-span-2 space-y-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/70 block">Nama Lengkap</span>
                  <h4 className="text-lg sm:text-xl font-black leading-tight text-white">{profile?.name || "-"}</h4>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/70 block">NIK (KTP)</span>
                    <span className="font-mono font-bold">{profile?.nik || "Belum diisi"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/70 block">Tanggal Lahir / Usia</span>
                    <span className="font-semibold">
                      {profile?.birth_date ? `${formatIndonesianDate(profile.birth_date)} (${getAge(profile.birth_date)})` : "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/70 block">Jenis Kelamin</span>
                    <span className="font-semibold">{profile?.gender || "-"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-white/70 block">WhatsApp / Kontak</span>
                    <span className="font-semibold">{profile?.phone || "-"}</span>
                  </div>
                </div>

                <div className="pt-1">
                  <span className="text-[10px] uppercase tracking-wider text-white/70 block">Alamat Domisili</span>
                  <p className="text-xs text-white/90 line-clamp-2 leading-relaxed">{profile?.address || "Belum melengkapi alamat"}</p>
                </div>
              </div>
            </div>

            {/* Card Footer: Blood Type Badge & Status */}
            <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-white text-primary px-3.5 py-1.5 rounded-xl font-black text-base shadow-sm flex items-center gap-1.5">
                  <span className="text-xs font-medium text-grey-dark">Golongan:</span>
                  <span>{bloodType || "O+"}</span>
                </div>
                <div className="text-xs text-white/80">
                  <span>Rhesus: <strong>{bloodType.includes("-") ? "Negatif (-)" : "Positif (+)"}</strong></span>
                </div>
              </div>

              {ktpPreview && (
                <button
                  onClick={() => setPreviewKtpModal(true)}
                  className="text-xs font-bold bg-white/20 hover:bg-white/30 text-white px-3.5 py-1.5 rounded-xl border border-white/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Lihat Dokumen KTP</span>
                </button>
              )}
            </div>
          </div>

          {/* Benefit Card */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-primary flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-bold text-grey-dark block">Otomatis Terisi</span>
                <span className="text-[11px] text-grey-medium">Tidak perlu mengetik NIK ulang saat donor</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-bold text-grey-dark block">Booking Darah Cepat</span>
                <span className="text-[11px] text-grey-medium">Pemesanan kantong darah langsung terverifikasi</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-bold text-grey-dark block">Data Aman & Resmi</span>
                <span className="text-[11px] text-grey-medium">Terintegrasi dengan rumah sakit se-Padang</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: EDIT DATA PROFIL */
        <form onSubmit={handleSaveProfile} className="bg-white p-6 sm:p-8 rounded-3xl border border-grey-medium/20 shadow-xs space-y-6">
          <div className="border-b border-gray-100 pb-3 flex items-center justify-between">
            <h3 className="font-bold text-sm text-grey-dark uppercase tracking-wide">
              Perbarui Data Identitas Pendonor
            </h3>
            <span className="text-xs text-grey-medium">* Data wajib diisi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Nama Lengkap Sesuai KTP <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Nomor Telepon / WhatsApp <span className="text-primary">*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                NIK (16 Digit Angka) <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-mono font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Tanggal Lahir <span className="text-primary">*</span>
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Jenis Kelamin <span className="text-primary">*</span>
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium bg-white"
                required
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </div>

          {/* Pilihan Golongan Darah */}
          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-2">
              Golongan Darah & Rhesus <span className="text-primary">*</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl">
              {[
                { group: "Golongan A", options: [{ type: "A+", desc: "Rh+" }, { type: "A-", desc: "Rh-" }] },
                { group: "Golongan B", options: [{ type: "B+", desc: "Rh+" }, { type: "B-", desc: "Rh-" }] },
                { group: "Golongan AB", options: [{ type: "AB+", desc: "Rh+" }, { type: "AB-", desc: "Rh-" }] },
                { group: "Golongan O", options: [{ type: "O+", desc: "Rh+" }, { type: "O-", desc: "Rh-" }] },
              ].map((col) => (
                <div key={col.group} className="bg-gray-50/70 border border-gray-200/80 rounded-xl p-2 flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-grey-dark uppercase text-center block pb-1 border-b border-gray-200/60">
                    {col.group}
                  </span>
                  {col.options.map((item) => (
                    <label
                      key={item.type}
                      className={`flex items-center justify-between py-1.5 px-2 rounded-lg border cursor-pointer transition-all select-none ${
                        bloodType === item.type
                          ? "border-primary bg-red-50 text-primary shadow-2xs font-black"
                          : "border-gray-200 bg-white text-grey-dark hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="editBloodType"
                        value={item.type}
                        checked={bloodType === item.type}
                        onChange={(e) => setBloodType(e.target.value)}
                        className="sr-only"
                      />
                      <span className="font-extrabold text-xs">{item.type}</span>
                      <span className="text-[9px] text-grey-medium">{item.desc}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1">
              Alamat Lengkap Sesuai KTP <span className="text-primary">*</span>
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm resize-none font-medium"
              required
            ></textarea>
          </div>

          {/* Ganti Foto Profil & Foto KTP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Foto Profil Kartu Digital
              </label>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                {profilePreview ? (
                  <img src={profilePreview} alt="Profil" className="w-14 h-14 rounded-full object-cover border border-gray-200 shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
                    {name ? name.charAt(0).toUpperCase() : "U"}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFileChange(e, setProfileFile, setProfilePreview, "foto profil")}
                  className="text-xs w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Foto Dokumen KTP
              </label>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                {ktpPreview && (
                  <img src={ktpPreview} alt="KTP" className="w-16 h-12 rounded-lg object-cover border border-gray-200 shrink-0" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageFileChange(e, setKtpFile, setKtpPreview, "foto KTP")}
                  className="text-xs w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setActiveTab("card")}
              className="px-4 py-2.5 rounded-xl border border-gray-300 text-grey-dark hover:bg-gray-100 font-semibold text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? "Menyimpan Data..." : "Simpan Perubahan Profil"}
            </button>
          </div>
        </form>
      )}

      {/* KTP MODAL PREVIEW */}
      {previewKtpModal && ktpPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setPreviewKtpModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-sm text-grey-dark">Foto Dokumen KTP Anda</h3>
              <button onClick={() => setPreviewKtpModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
                ✕
              </button>
            </div>
            <div className="my-4 max-h-[65vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-xl p-2">
              <img src={ktpPreview} alt="KTP Lengkap" className="max-h-[60vh] w-auto object-contain rounded-lg" />
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewKtpModal(false)}
                className="bg-grey-dark text-white text-xs px-4 py-2 rounded-xl hover:bg-black font-medium"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

