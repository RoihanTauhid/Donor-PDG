"use client";

import React, { useState, useEffect } from "react";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import { authService, UserProfile } from "@/service/authService";

export default function HospitalProfilePage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"card" | "edit">("card");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewPhotoModal, setPreviewPhotoModal] = useState(false);

  // Form edit states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hospRes, profRes] = await Promise.allSettled([
        hospitalService.getMyHospital(),
        authService.getProfile(),
      ]);

      if (hospRes.status === "fulfilled" && hospRes.value) {
        const h = hospRes.value;
        setHospital(h);
        setName(h.name || "");
        setPhone(h.phone || "");
        setAddress(h.address || "");
        setImagePreview(hospitalService.getImageUrl(h.image));
      }

      if (profRes.status === "fulfilled" && profRes.value) {
        setProfile(profRes.value);
      }
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Gagal memuat profil rumah sakit" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran foto rumah sakit maksimal 5MB");
        return;
      }
      setImageFile(file);

      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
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
      formData.append("address", address);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      await hospitalService.updateMyHospital(formData);
      setFeedback({ type: "success", text: "Profil dan foto rumah sakit berhasil diperbarui!" });
      setImageFile(null);
      await fetchData();
      setActiveTab("card");
    } catch (err: any) {
      setFeedback({ type: "error", text: err.message || "Gagal menyimpan perubahan profil rumah sakit" });
    } finally {
      setSaving(false);
    }
  };

  const totalStock = hospital
    ? (hospital.stock_a_pos ?? hospital.stock_a ?? 0) +
      (hospital.stock_a_neg ?? 0) +
      (hospital.stock_b_pos ?? hospital.stock_b ?? 0) +
      (hospital.stock_b_neg ?? 0) +
      (hospital.stock_ab_pos ?? hospital.stock_ab ?? 0) +
      (hospital.stock_ab_neg ?? 0) +
      (hospital.stock_o_pos ?? hospital.stock_o ?? 0) +
      (hospital.stock_o_neg ?? 0)
    : 0;

  return (
    <div className="w-full max-w-4xl pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase">
            <span className="text-grey-dark">PROFIL & KARTU DIGITAL </span>
            <span className="text-primary">RUMAH SAKIT</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Identitas resmi fasilitas pelayanan darah rumah sakit yang terdaftar di jaringan Donor.Pdg Kota Padang.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200 self-start">
          <button
            onClick={() => setActiveTab("card")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "card"
                ? "bg-white text-primary shadow-xs"
                : "text-grey-medium hover:text-grey-dark"
            }`}
          >
            Kartu Digital RS
          </button>
          <button
            onClick={() => setActiveTab("edit")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "edit"
                ? "bg-white text-primary shadow-xs"
                : "text-grey-medium hover:text-grey-dark"
            }`}
          >
            Edit Profil RS
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center justify-between animate-in fade-in ${
            feedback.type === "success"
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <span className="font-medium">{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="opacity-60 hover:opacity-100">
            ✕
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl p-12 border border-gray-200 text-center shadow-xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent mb-3"></div>
          <p className="text-xs text-grey-medium">Memuat kartu digital rumah sakit...</p>
        </div>
      ) : activeTab === "card" ? (
        <div className="space-y-6">
          {/* KARTU DIGITAL RUMAH SAKIT */}
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-800 via-blue-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl border border-blue-400/30">
            {/* Watermark Hospital Icon */}
            <div className="absolute -right-8 -bottom-10 opacity-10 pointer-events-none text-white">
              <svg className="w-72 h-72" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z" />
              </svg>
            </div>

            {/* Card Header */}
            <div className="flex items-start justify-between border-b border-white/20 pb-4 mb-6">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-blue-200 block">
                  KARTU IDENTITAS FASKES & UTD RESMI
                </span>
                <h3 className="text-xl font-black tracking-tight">
                  DONOR.PDG <span className="font-light text-blue-200">KOTA PADANG</span>
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold bg-white/15 backdrop-blur-xs px-3 py-1 rounded-full border border-white/25 text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Faskes Terverifikasi
              </span>
            </div>

            {/* Card Body */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              {/* Hospital Photo & Code */}
              <div className="flex flex-col items-center sm:items-start">
                <div className="w-36 h-28 rounded-2xl bg-white/10 border-2 border-white/40 p-1 backdrop-blur-xs shadow-lg overflow-hidden flex items-center justify-center">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt={hospital?.name || "Foto Rumah Sakit"}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <span className="text-3xl font-black text-white">RS</span>
                  )}
                </div>
                <div className="mt-3 text-center sm:text-left">
                  <span className="text-[10px] text-blue-200 block uppercase">Kode Faskes Resmi</span>
                  <span className="text-xs font-mono font-bold tracking-wider bg-black/25 px-2.5 py-1 rounded-lg inline-block mt-0.5">
                    FASKES-PDG-{String(hospital?.id || 1).padStart(4, "0")}
                  </span>
                </div>
              </div>

              {/* Hospital Details */}
              <div className="sm:col-span-2 space-y-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Nama Fasilitas Kesehatan</span>
                  <h4 className="text-lg sm:text-2xl font-black leading-tight text-white">
                    {hospital?.name || "-"}
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Akun Pengelola</span>
                    <span className="font-semibold break-all">{profile?.email || "-"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Telepon / Call Center</span>
                    <span className="font-bold">{hospital?.phone || "-"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Hari Operasional</span>
                    <span className="font-semibold">{hospital?.operational_days || "Senin - Sabtu"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Jam Operasional</span>
                    <span className="font-semibold">{hospital?.operational_hours || "08:00 - 20:00 WIB"}</span>
                  </div>
                </div>

                <div className="pt-1">
                  <span className="text-[10px] uppercase tracking-wider text-blue-200 block">Alamat Lengkap Rumah Sakit</span>
                  <p className="text-xs text-white/95 leading-relaxed">{hospital?.address || "-"}</p>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-white text-blue-900 px-3.5 py-1.5 rounded-xl font-black text-sm shadow-sm flex items-center gap-2">
                  <span className="text-xs font-medium text-grey-dark">Total Stok Darah:</span>
                  <span className="text-primary font-black">{totalStock} Kantong</span>
                </div>
              </div>

              {imagePreview && (
                <button
                  onClick={() => setPreviewPhotoModal(true)}
                  className="text-xs font-bold bg-white/15 hover:bg-white/25 text-white px-3.5 py-1.5 rounded-xl border border-white/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Lihat Foto Rumah Sakit</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: EDIT PROFIL RUMAH SAKIT */
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-grey-medium/20 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-extrabold text-grey-dark">Perbarui Informasi & Foto Rumah Sakit</h3>
            <p className="text-xs text-grey-medium">Perubahan data rumah sakit langsung tampil di Katalog RS Masyarakat & Panel Super Admin.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-grey-dark mb-1">
                Nama Rumah Sakit <span className="text-primary">*</span>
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
                Telepon / Call Center UTD <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 0751-32371"
                className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1">
              Alamat Lengkap Rumah Sakit <span className="text-primary">*</span>
            </label>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm resize-none font-medium"
              required
            ></textarea>
          </div>

          <div>
            <label className="block text-xs font-semibold text-grey-dark mb-1">
              Foto Bangunan / UTD Rumah Sakit
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview RS"
                  className="w-32 h-24 rounded-xl object-cover border border-gray-200 shrink-0"
                />
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                />
                <p className="text-[11px] text-grey-medium mt-1.5">
                  Format JPG, PNG, atau WebP (maks. 5MB). Foto akan tampil di Kartu Digital & Katalog Pencarian Pendonor.
                </p>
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
              {saving ? "Menyimpan..." : "Simpan Perubahan Profil RS"}
            </button>
          </div>
        </form>
      )}

      {/* Modal Preview Foto RS */}
      {previewPhotoModal && imagePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setPreviewPhotoModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-sm text-grey-dark">Foto {hospital?.name}</h3>
              <button onClick={() => setPreviewPhotoModal(false)} className="text-gray-400 hover:text-gray-600 p-1">
                ✕
              </button>
            </div>
            <div className="my-4 max-h-[65vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-xl p-2">
              <img src={imagePreview} alt={hospital?.name || "Foto RS"} className="max-h-[60vh] w-auto object-contain rounded-lg" />
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewPhotoModal(false)}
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
