"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Stepper from "@/components/user/Stepper";
import { donationService } from "@/service/donationService";
import { authService } from "@/service/authService";

export default function SuratRujukanPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [scheduleInfo, setScheduleInfo] = useState<{ date: string; time: string } | null>(null);
  const [donorDetails, setDonorDetails] = useState<{
    hospitalName: string;
    hospitalId: number;
    date: string;
    time: string;
    donorName: string;
    bloodType: string;
  }>({
    hospitalName: "Rumah Sakit",
    hospitalId: 1,
    date: "",
    time: "",
    donorName: "",
    bloodType: "",
  });

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasAgreed = sessionStorage.getItem("donor_step_persyaratan") === "true";
      const hasForm = sessionStorage.getItem("donor_step_formulir") === "true";
      const hasJadwal = sessionStorage.getItem("donor_step_jadwal") === "true";

      if (!hasAgreed) {
        alert("Pemberitahuan: Harap setujui persyaratan pendonor darah terlebih dahulu.");
        router.replace("/dashboard/persyaratan");
        return;
      }
      if (!hasForm) {
        alert("Pemberitahuan: Harap lengkapi formulir pendonor terlebih dahulu.");
        router.replace("/dashboard/isi-formulir");
        return;
      }
      if (!hasJadwal) {
        alert("Pemberitahuan: Harap tentukan jadwal donor terlebih dahulu.");
        router.replace("/dashboard/input-jadwal");
        return;
      }

      const date = sessionStorage.getItem("donation_date") || "";
      const time = sessionStorage.getItem("donation_time") || "";
      const hospitalId = Number(sessionStorage.getItem("donation_hospital_id") || "1");
      const hospitalName = sessionStorage.getItem("donation_hospital_name") || "Rumah Sakit";
      const storedName = sessionStorage.getItem("donor_name") || "";
      const storedBlood = sessionStorage.getItem("donor_blood_type") || "";

      if (date && time) {
        setScheduleInfo({ date, time });
      }

      setDonorDetails({
        hospitalName,
        hospitalId,
        date,
        time,
        donorName: storedName || "Pendonor",
        bloodType: storedBlood || "-",
      });

      // Fallback & Sinkronisasi langsung dari Profil Resmi Backend agar tidak pernah kosong ("-")
      authService
        .getProfile()
        .then((user) => {
          if (user) {
            let bt = (user.blood_type || "").toUpperCase().trim();
            if (bt && !bt.endsWith("+") && !bt.endsWith("-")) {
              bt = bt + (user.rhesus || "+");
            }
            setDonorDetails((prev) => ({
              ...prev,
              donorName: user.name || prev.donorName,
              bloodType: bt || (storedBlood && storedBlood !== "-" ? storedBlood : "-"),
            }));
          }
        })
        .catch(() => {});
    }
  }, [router]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file?: File) => {
    if (!file) return;

    setError("");

    // Validasi ukuran: max 5MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("Ukuran file terlalu besar. Maksimal ukuran file adalah 5MB.");
      return;
    }

    // Validasi tipe file
    const validTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      setError("Format file tidak didukung. Harap upload gambar (JPG, PNG, WEBP) atau PDF.");
      return;
    }

    setSelectedFile(file);

    // Buat preview jika gambar
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setFilePreview(url);
    } else {
      setFilePreview(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndSetFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClickSelesai = () => {
    // Tampilkan modal konfirmasi terlebih dahulu sebelum submit final
    setShowConfirmModal(true);
  };

  const handleExecuteSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      let hospitalId = donorDetails.hospitalId || 1;
      let scheduleDate = donorDetails.date;
      let scheduleTime = donorDetails.time;

      if (typeof window !== "undefined") {
        const storedId = sessionStorage.getItem("donation_hospital_id");
        if (storedId) {
          hospitalId = Number(storedId);
        }
        scheduleDate = sessionStorage.getItem("donation_date") || scheduleDate;
        scheduleTime = sessionStorage.getItem("donation_time") || scheduleTime;
      }

      // Kirim permohonan donasi beserta surat rujukan dan jadwal
      await donationService.create({
        hospital_id: hospitalId,
        schedule_date: scheduleDate,
        schedule_time: scheduleTime,
        referral_letter: selectedFile,
      });

      // Bersihkan data form pendaftaran donor di sessionStorage
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("donor_step_persyaratan");
        sessionStorage.removeItem("donor_step_formulir");
        sessionStorage.removeItem("donor_step_jadwal");
        sessionStorage.removeItem("donation_hospital_id");
        sessionStorage.removeItem("donation_hospital_name");
        sessionStorage.removeItem("donation_date");
        sessionStorage.removeItem("donation_time");
        sessionStorage.removeItem("donor_name");
        sessionStorage.removeItem("donor_phone");
        sessionStorage.removeItem("donor_blood_type");
        sessionStorage.removeItem("donor_rhesus");
        sessionStorage.removeItem("donor_address");
      }

      setShowConfirmModal(false);
      setShowModal(true);
    } catch (err: any) {
      setError(err.message || "Gagal mengirim pengajuan donor darah");
      setShowConfirmModal(false);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/dashboard/input-jadwal");
  };

  const handleGoToRiwayat = () => {
    setShowModal(false);
    router.push("/dashboard/riwayat-donor");
  };

  const handleGoToDashboard = () => {
    setShowModal(false);
    router.push("/dashboard/stok-darah");
  };

  return (
    <div className="w-full relative max-w-4xl mx-auto pb-12">
      <Stepper currentStep={4} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight uppercase">
          <span className="text-grey-dark">Surat Rujukan </span>
          <span className="text-primary">Donor Darah</span>
        </h2>
        {scheduleInfo && (
          <div className="text-xs bg-red-50 text-primary border border-red-200 px-3 py-1.5 rounded-full font-medium inline-flex items-center gap-1.5 self-start">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Jadwal: {scheduleInfo.date} ({scheduleInfo.time})</span>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 mb-6 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
          <button onClick={() => setError("")} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {/* Upload Box */}
      <div className="border border-grey-medium/30 p-6 md:p-10 text-sm text-grey-dark rounded-xl bg-white shadow-sm space-y-6 mb-8 text-center">
        <div>
          <h3 className="font-bold text-lg text-grey-dark">Upload Surat Rujukan dari Rumah Sakit</h3>
          <p className="text-xs text-grey-medium mt-1">
            Lampirkan foto surat rujukan atau surat keterangan donor dari dokter / rumah sakit (Opsional). Format JPG, PNG, atau PDF (Maks. 5MB).
          </p>
        </div>

        {!selectedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-all cursor-pointer ${
              isDragging
                ? "border-primary bg-red-50/50 scale-[1.01]"
                : "border-grey-medium/40 bg-grey-light/10 hover:bg-grey-light/30 hover:border-primary/60"
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-primary mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-grey-dark mb-1">
              {isDragging ? "Lepaskan file di sini" : "Tarik & Lepas file surat rujukan di sini"}
            </p>
            <p className="text-xs text-grey-medium mb-5">atau klik tombol di bawah untuk memilih file dari perangkat Anda</p>
            
            <button
              type="button"
              className="bg-primary text-white text-xs font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm pointer-events-none"
            >
              Pilih Dokumen
            </button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          /* File Preview Card */
          <div className="border border-green-200 bg-green-50/40 rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
            <div className="flex items-center space-x-4 w-full sm:w-auto">
              {filePreview ? (
                <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 bg-white">
                  <Image
                    src={filePreview}
                    alt="Preview Surat Rujukan"
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-lg bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-grey-dark truncate max-w-xs md:max-w-md">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-grey-medium">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • {selectedFile.type || "Document"}
                </p>
                <span className="inline-block mt-1 text-[11px] font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded">
                  ✓ Siap diunggah
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs px-3 py-1.5 border border-grey-medium/40 hover:bg-white rounded-md text-grey-dark font-medium transition-colors"
              >
                Ganti File
              </button>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 rounded-md font-medium transition-colors"
              >
                Hapus
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
                onChange={handleFileChange}
              />
            </div>
          </div>
        )}

        <div className="text-xs text-grey-medium bg-grey-light/20 p-3 rounded-lg text-left flex items-start gap-2">
          <svg className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            Jika Anda belum memiliki surat rujukan, Anda tetap dapat menekan tombol <strong>Selesai</strong> untuk mengajukan permohonan donor darah reguler langsung ke rumah sakit.
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          disabled={loading}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 border border-grey-medium/50 text-grey-dark bg-white px-6 py-2.5 rounded-lg hover:bg-grey-light/30 transition-colors shadow-sm font-medium disabled:opacity-50"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Kembali</span>
        </button>

        <button
          onClick={handleClickSelesai}
          type="button"
          disabled={loading}
          className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-primary text-white px-10 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm font-semibold disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Mengirim Data Donor...</span>
            </>
          ) : (
            <span>Selesai & Kirim Pengajuan</span>
          )}
        </button>
      </div>

      {/* Confirmation Modal Sebelum Kirim */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 sm:p-7 relative border border-gray-100 animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start gap-3.5 pb-4 border-b border-gray-100">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-primary flex items-center justify-center flex-shrink-0 text-2xl">
                🩸
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-grey-dark">
                  Konfirmasi Pengajuan Donor Darah
                </h3>
                <p className="text-xs text-grey-medium mt-0.5">
                  Mohon periksa kembali jadwal dan rumah sakit tujuan sebelum mengirim permohonan.
                </p>
              </div>
            </div>

            {/* Pertanyaan Utama */}
            <div className="my-5 p-4 rounded-xl bg-red-50/50 border border-red-100 text-xs sm:text-sm text-grey-dark leading-relaxed">
              <p>
                Apakah Anda yakin ingin mendonorkan darah di{" "}
                <strong className="text-primary font-bold">
                  {donorDetails.hospitalName || "Rumah Sakit Tujuan"}
                </strong>{" "}
                pada tanggal{" "}
                <strong className="text-grey-dark font-bold">
                  {donorDetails.date || "Sesuai Jadwal"}
                </strong>{" "}
                pukul{" "}
                <strong className="text-grey-dark font-bold">
                  {donorDetails.time || "Sesi Pilihan"}
                </strong>
                ?
              </p>
            </div>

            {/* Rincian Ringkas Data */}
            <div className="bg-gray-50/80 rounded-xl p-3.5 border border-gray-200/60 space-y-2 text-xs mb-6">
              <div className="flex justify-between items-center py-1 border-b border-gray-200/50">
                <span className="text-grey-medium">Nama Calon Pendonor:</span>
                <span className="font-bold text-grey-dark">{donorDetails.donorName || "Pendonor"}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-200/50">
                <span className="text-grey-medium">Golongan Darah:</span>
                <span className="font-extrabold text-primary px-2 py-0.5 rounded bg-red-100 text-xs">
                  {donorDetails.bloodType || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-200/50">
                <span className="text-grey-medium">Rumah Sakit:</span>
                <span className="font-bold text-grey-dark text-right">{donorDetails.hospitalName}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-200/50">
                <span className="text-grey-medium">Jadwal Donor:</span>
                <span className="font-bold text-grey-dark text-right">{donorDetails.date} ({donorDetails.time})</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-grey-medium">Dokumen Rujukan:</span>
                <span className="font-medium text-grey-dark">
                  {selectedFile ? (
                    <span className="text-green-700 font-semibold">✓ Dilampirkan ({selectedFile.name})</span>
                  ) : (
                    <span className="text-gray-400 italic">Tanpa Surat Rujukan</span>
                  )}
                </span>
              </div>
            </div>

            {/* Tombol Konfirmasi */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-grey-dark hover:bg-gray-50 text-xs font-semibold transition-colors cursor-pointer"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={handleExecuteSubmit}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <span>Ya, Saya Yakin Kirim ➜</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-5">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-grey-dark">
                  Pengajuan Donor Berhasil!
                </h3>
                <p className="text-sm text-grey-medium mt-2 leading-relaxed">
                  Permohonan donor darah Anda telah berhasil dikirim ke rumah sakit tujuan. Anda dapat memantau status persetujuan pada menu Riwayat Donor.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleGoToRiwayat}
                  className="w-full bg-primary text-white font-semibold py-2.5 px-4 rounded-lg hover:bg-primary/90 transition-colors shadow-sm text-sm"
                >
                  Lihat Riwayat Donor
                </button>
                <button
                  onClick={handleGoToDashboard}
                  className="w-full border border-grey-medium/40 text-grey-dark font-medium py-2.5 px-4 rounded-lg hover:bg-grey-light/30 transition-colors text-sm"
                >
                  Stok Darah
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
