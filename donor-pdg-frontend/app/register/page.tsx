"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";

function PasswordToggleButton({
  visible,
  onToggle,
  label,
}: {
  visible: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-grey-dark hover:text-primary transition-colors focus:outline-none cursor-pointer"
    >
      {visible ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Akun & Login
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Step 2: Data Identitas KTP
  const [nik, setNik] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [bloodType, setBloodType] = useState("A+");
  const [address, setAddress] = useState("");

  // Step 3: Foto Profil & Foto KTP
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [ktpFile, setKtpFile] = useState<File | null>(null);
  const [ktpPreview, setKtpPreview] = useState<string | null>(null);

  const handleImageChange = (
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

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok");
      setLoading(false);
      return;
    }

    if (nik.length < 16) {
      setError("NIK harus berupa 16 digit angka sesuai KTP");
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("password", password);
      formData.append("nik", nik);
      formData.append("birth_date", birthDate);
      formData.append("gender", gender);
      formData.append("blood_type", bloodType);
      formData.append("rhesus", bloodType.includes("-") ? "-" : "+");
      formData.append("address", address);

      if (ktpFile) {
        formData.append("ktp_image", ktpFile);
      }
      if (profileFile) {
        formData.append("profile_image", profileFile);
      }

      await authService.register(formData);
      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message || "Pendaftaran gagal, silakan periksa data yang dimasukkan.");
    } finally {
      setLoading(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 sm:py-12 px-4 sm:px-6 relative">
      {/* Tombol Kembali ke Beranda */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-grey-dark hover:text-primary transition-colors text-xs font-semibold px-3 py-2 rounded-xl hover:bg-white bg-white/70 border border-gray-200/60 shadow-2xs group"
          title="Kembali ke Beranda"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Kembali ke Beranda</span>
        </Link>

        <Link href="/login" className="text-xs font-semibold text-primary hover:underline">
          Sudah punya akun? Masuk
        </Link>
      </div>

      <div className="w-full max-w-2xl bg-white rounded-3xl border border-grey-medium/20 shadow-xs p-6 sm:p-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              <span className="text-primary">Donor</span>
              <span className="text-grey-dark">.Pdg</span>
            </h1>
          </Link>
          <h2 className="text-lg sm:text-xl font-bold text-grey-dark mt-2">
            Registrasi Akun Pendonor Darah
          </h2>
          <p className="text-xs text-grey-medium mt-1 max-w-md mx-auto">
            Lengkapi data identitas Anda satu kali untuk kemudahan verifikasi donor darah dan pemesanan kantong darah di Kota Padang.
          </p>
        </div>

        {error && (
          <div className="p-3.5 mb-6 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-6">
          {/* SEKSI 1: AKUN LOGIN */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-bold">1</span>
              <h3 className="font-bold text-xs uppercase tracking-wider text-grey-dark">Informasi Akun Login</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-grey-dark mb-1">
                  Nama Lengkap Sesuai KTP <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Muhammad Ilham"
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
                  placeholder="Contoh: 081234567890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Alamat Email (Username Login) <span className="text-primary">*</span>
              </label>
              <input
                type="email"
                placeholder="emailanda@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-grey-dark mb-1">
                  Password <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                    required
                    minLength={6}
                  />
                  <PasswordToggleButton
                    visible={showPassword}
                    onToggle={() => setShowPassword((prev) => !prev)}
                    label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-grey-dark mb-1">
                  Konfirmasi Password <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Ulangi password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                    required
                    minLength={6}
                  />
                  <PasswordToggleButton
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword((prev) => !prev)}
                    label={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Lihat konfirmasi password"}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SEKSI 2: DATA IDENTITAS KTP */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-bold">2</span>
              <h3 className="font-bold text-xs uppercase tracking-wider text-grey-dark">Data Identitas Kependudukan (KTP)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-grey-dark mb-1">
                  NIK (16 Digit Angka) <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  maxLength={16}
                  placeholder="1371xxxxxxxxxxxx"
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

            {/* Golongan Darah & Rhesus (4 Kolom Vertikal) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-grey-dark">
                  Golongan Darah & Rhesus Anda <span className="text-primary">*</span>
                </label>
                <span className="text-[10px] text-grey-medium">Pilih sesuai kartu golongan darah / KTP</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  {
                    group: "Golongan A",
                    options: [
                      { type: "A+", desc: "Rh+" },
                      { type: "A-", desc: "Rh-" },
                    ],
                  },
                  {
                    group: "Golongan B",
                    options: [
                      { type: "B+", desc: "Rh+" },
                      { type: "B-", desc: "Rh-" },
                    ],
                  },
                  {
                    group: "Golongan AB",
                    options: [
                      { type: "AB+", desc: "Rh+" },
                      { type: "AB-", desc: "Rh-" },
                    ],
                  },
                  {
                    group: "Golongan O",
                    options: [
                      { type: "O+", desc: "Rh+" },
                      { type: "O-", desc: "Rh-" },
                    ],
                  },
                ].map((col) => (
                  <div
                    key={col.group}
                    className="bg-gray-50/70 border border-gray-200/80 rounded-xl p-2 flex flex-col gap-1.5"
                  >
                    <span className="text-[10px] font-bold text-grey-dark uppercase text-center block pb-1 border-b border-gray-200/60">
                      {col.group}
                    </span>

                    {col.options.map((item) => {
                      const isSelected = bloodType === item.type;
                      const isNeg = item.type.includes("-");

                      return (
                        <label
                          key={item.type}
                          className={`flex items-center justify-between py-1.5 px-2 rounded-lg border cursor-pointer transition-all select-none ${
                            isSelected
                              ? "border-primary bg-red-50 text-primary shadow-2xs ring-1 ring-primary/30 font-black"
                              : "border-gray-200 bg-white text-grey-dark hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="regBloodType"
                            value={item.type}
                            checked={isSelected}
                            onChange={(e) => setBloodType(e.target.value)}
                            className="sr-only"
                          />
                          <span className="font-extrabold text-xs">{item.type}</span>
                          <span
                            className={`text-[9px] ${
                              isNeg ? "text-amber-700 font-bold" : "text-grey-medium"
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

            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Alamat Lengkap Sesuai KTP <span className="text-primary">*</span>
              </label>
              <textarea
                rows={2}
                placeholder="Jl. Perintis Kemerdekaan No. 12, RT 01 / RW 03, Kel. Jati Baru, Kec. Padang Timur, Kota Padang"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm resize-none font-medium"
                required
              ></textarea>
            </div>
          </div>

          {/* SEKSI 3: UPLOAD FOTO PROFIL & FOTO KTP */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-[11px] font-bold">3</span>
              <h3 className="font-bold text-xs uppercase tracking-wider text-grey-dark">Foto Profil & Dokumen KTP</h3>
            </div>

            {/* Foto Profil (Untuk Kartu Digital Pendonor) */}
            <div className="p-4 bg-red-50/30 border border-dashed border-red-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
              {profilePreview ? (
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary shrink-0 bg-white shadow-xs">
                  <img src={profilePreview} alt="Pratinjau Foto Profil" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-white border border-red-200 flex items-center justify-center text-primary/40 shrink-0 shadow-2xs">
                  <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              )}

              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs font-bold text-grey-dark mb-1">
                  Foto Profil (Untuk Kartu Digital Pendonor)
                </p>
                <label className="inline-block cursor-pointer bg-white border border-gray-300 hover:border-primary text-grey-dark hover:text-primary px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs">
                  <span>{profileFile ? "Ganti Foto Profil" : "Upload Foto Profil"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(e, setProfileFile, setProfilePreview, "foto profil")}
                    className="sr-only"
                  />
                </label>
                <p className="text-[11px] text-grey-medium mt-1">
                  Foto wajah jelas (JPG/PNG maks. 5MB) akan ditampilkan pada Kartu Digital Pendonor Anda.
                </p>
                {profileFile && (
                  <span className="text-[11px] text-green-700 font-semibold block mt-1">
                    ✓ Foto profil siap diunggah: {profileFile.name}
                  </span>
                )}
              </div>
            </div>

            {/* Foto KTP (Untuk Verifikasi Admin) */}
            <div className="p-4 bg-gray-50 border border-dashed border-gray-300 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
              {ktpPreview ? (
                <div className="w-36 h-24 rounded-xl overflow-hidden border border-gray-200 shrink-0 bg-white shadow-2xs relative">
                  <img src={ktpPreview} alt="Pratinjau KTP" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-20 h-16 rounded-xl bg-gray-200/70 border border-gray-300 flex items-center justify-center text-gray-400 shrink-0">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
              )}

              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs font-bold text-grey-dark mb-1">
                  Foto Kartu Tanda Penduduk (KTP)
                </p>
                <label className="inline-block cursor-pointer bg-white border border-gray-300 hover:border-primary text-grey-dark hover:text-primary px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs">
                  <span>{ktpFile ? "Ganti Foto KTP" : "Pilih Foto KTP"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(e, setKtpFile, setKtpPreview, "foto KTP")}
                    className="sr-only"
                  />
                </label>
                <p className="text-[11px] text-grey-medium mt-1">
                  Format JPG, PNG atau WebP (maks. 5MB). Pastikan NIK dan nama terbaca jelas untuk validasi Super Admin.
                </p>
                {ktpFile && (
                  <span className="text-[11px] text-green-700 font-semibold block mt-1">
                    ✓ Foto KTP siap diunggah: {ktpFile.name}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-all text-xs sm:text-sm shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Mendaftarkan Akun Anda...</span>
                </>
              ) : (
                <span>Daftar Akun Pendonor Sekarang</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-amber-50">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              Menunggu Validasi Super Admin
            </div>

            <h3 className="text-lg sm:text-xl font-extrabold text-grey-dark mb-2">
              Pendaftaran Berhasil Diajukan!
            </h3>
            <p className="text-xs text-grey-medium mb-4 leading-relaxed">
              Data identitas dan dokumen KTP Anda telah tersimpan dengan aman. Demi mencegah data fiktif dan penyusup, Super Admin PMI Kota Padang akan memvalidasi keabsahan data Anda terlebih dahulu sebelum akun diaktifkan.
            </p>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] text-grey-dark text-left space-y-1.5 mb-6">
              <div className="flex items-start gap-2">
                <span className="text-primary font-bold">✓</span>
                <span>Data NIK, Golongan Darah, dan KTP masuk ke antrean verifikasi resmi.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary font-bold">✓</span>
                <span>Setelah disetujui Super Admin, Anda dapat langsung login dan menggunakan seluruh layanan secara otomatis tanpa perlu mengisi ulang KTP.</span>
              </div>
            </div>

            <button
              onClick={closeSuccessModal}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-3.5 rounded-xl transition-colors text-xs shadow-sm"
            >
              Mengerti & Kembali ke Halaman Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
