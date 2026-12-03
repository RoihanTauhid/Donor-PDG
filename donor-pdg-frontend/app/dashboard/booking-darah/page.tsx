"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import { bookingService } from "@/service/bookingService";
import { formatIndonesianDate } from "@/utils/formatDate";

export default function BookingDarahPage() {
  const router = useRouter();

  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields - Data Pasien & Pemohon
  const [name, setName] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [isIdentityConfirmed, setIsIdentityConfirmed] = useState(false);

  // Form Fields - Kebutuhan Darah & Faskes
  const [bloodType, setBloodType] = useState("A+");
  const [quantity, setQuantity] = useState(1);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("08:00 - 10:00 WIB (Sesi Pagi)");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [referralFile, setReferralFile] = useState<File | null>(null);
  const [referralBase64, setReferralBase64] = useState<string | null>(null);

  // Master Data
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Ambil profil user & daftar rumah sakit
  useEffect(() => {
    const initData = async () => {
      try {
        const [profileRes, hospitalRes] = await Promise.allSettled([
          authService.getProfile(),
          hospitalService.getAll(),
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value) {
          const user = profileRes.value;
          setUserProfile(user);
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

        if (hospitalRes.status === "fulfilled" && hospitalRes.value) {
          setHospitals(hospitalRes.value);
          if (hospitalRes.value.length > 0) {
            setSelectedHospitalId(hospitalRes.value[0].id.toString());
          }
        }
      } catch (err) {
        console.error("Gagal memuat data awal booking darah:", err);
      } finally {
        setLoadingHospitals(false);
      }
    };

    initData();

    // Default pickup date: besok
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setPickupDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Handle file rujukan dokter
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran file maksimal 5MB");
        return;
      }
      setReferralFile(file);

      const reader = new FileReader();
      reader.onload = () => {
        setReferralBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Rumah sakit yang dipilih
  const selectedHospital = useMemo(() => {
    return hospitals.find((h) => h.id.toString() === selectedHospitalId) || null;
  }, [hospitals, selectedHospitalId]);

  // Helper: Ambil stok per golongan darah & rhesus di RS terpilih
  const getStockForType = (type: string) => {
    if (!selectedHospital) return 0;
    switch (type) {
      case "A+":
        return selectedHospital.stock_a_pos ?? selectedHospital.stock_a ?? 0;
      case "A-":
        return selectedHospital.stock_a_neg ?? 0;
      case "B+":
        return selectedHospital.stock_b_pos ?? selectedHospital.stock_b ?? 0;
      case "B-":
        return selectedHospital.stock_b_neg ?? 0;
      case "AB+":
        return selectedHospital.stock_ab_pos ?? selectedHospital.stock_ab ?? 0;
      case "AB-":
        return selectedHospital.stock_ab_neg ?? 0;
      case "O+":
        return selectedHospital.stock_o_pos ?? selectedHospital.stock_o ?? 0;
      case "O-":
        return selectedHospital.stock_o_neg ?? 0;
      default:
        return 0;
    }
  };

  // Cek stok darah di RS terpilih
  const currentStock = useMemo(() => {
    return getStockForType(bloodType);
  }, [selectedHospital, bloodType]);

  // Sesuaikan jumlah pesanan secara otomatis agar tidak melebihi stok yang tersedia
  useEffect(() => {
    if (currentStock === 0) {
      setQuantity(0);
    } else if (quantity > currentStock) {
      setQuantity(currentStock);
    } else if (quantity === 0 && currentStock > 0) {
      setQuantity(1);
    }
  }, [currentStock]);

  // Klik tombol Simpan -> Buka Modal Konfirmasi
  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedHospital) {
      alert("Silakan pilih Rumah Sakit tujuan pengambilan darah.");
      return;
    }

    if (currentStock <= 0) {
      alert(`Maaf, stok darah golongan ${bloodType} di ${selectedHospital.name} saat ini kosong (0 kantong). Silakan pilih rumah sakit lain.`);
      return;
    }

    if (quantity <= 0) {
      alert("Jumlah kantong darah yang dipesan minimal 1 kantong.");
      return;
    }

    if (quantity > currentStock) {
      alert(`Jumlah pesanan (${quantity} kantong) tidak boleh melebihi stok yang tersedia (${currentStock} kantong di ${selectedHospital.name}).`);
      return;
    }

    if (!isIdentityConfirmed) {
      alert("Harap centang konfirmasi bahwa data penanggung jawab sudah benar sesuai profil.");
      return;
    }

    if (!pickupDate) {
      alert("Silakan tentukan tanggal penjemputan darah.");
      return;
    }

    setShowConfirmModal(true);
  };

  // Eksekusi final simpan booking ke Backend PostgreSQL
  const handleExecuteSubmit = async () => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("hospital_id", selectedHospitalId);
      formData.append("patient_name", name);
      formData.append("identity_number", identityNumber);
      formData.append("address", address);
      formData.append("phone", phone);
      formData.append("birth_date", birthDate);
      formData.append("gender", gender);
      formData.append("blood_type", bloodType);
      formData.append("quantity", String(quantity));
      formData.append("pickup_date", pickupDate);
      formData.append("pickup_time", pickupTime);
      formData.append("medical_history", medicalHistory || "Kebutuhan transfusi darah pasien.");

      if (referralFile) {
        formData.append("referral_letter", referralFile);
      }

      await bookingService.create(formData);
      bookingService.clearLegacyLocalBookings();

      setShowConfirmModal(false);
      setShowSuccessModal(true);
    } catch (err: any) {
      console.error("Gagal menyimpan data booking darah:", err);
      alert(err.message || "Terjadi kesalahan saat menyimpan pemesanan darah.");
    } finally {
      setSubmitting(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    router.push("/dashboard/riwayat-booking");
  };

  const todayISO = new Date().toISOString().split("T")[0];

  return (
    <div className="w-full max-w-4xl pb-16">
      {/* Title Header */}
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase">
          <span className="text-grey-dark">FORMULIR </span>
          <span className="text-primary">BOOKING KANTONG DARAH</span>
        </h2>
        <p className="text-xs sm:text-sm text-grey-medium mt-1">
          Pemesanan kantong darah resmi untuk kebutuhan transfusi, tindakan operasi, atau medis darurat di Rumah Sakit Kota Padang.
        </p>
      </div>

      <form onSubmit={handlePreSubmit} className="space-y-6">
        {/* BAGIAN 1: PEMILIHAN RUMAH SAKIT & KEBUTUHAN DARAH */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-grey-medium/20 shadow-xs space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">1</span>
            <h3 className="font-bold text-sm text-grey-dark uppercase tracking-wide">
              Pilihan Rumah Sakit & Kebutuhan Darah
            </h3>
          </div>

          {/* Pilih Rumah Sakit Tujuan */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
              Rumah Sakit Tujuan Pengambilan Darah <span className="text-primary">*</span>
            </label>
            {loadingHospitals ? (
              <div className="py-3 px-4 bg-gray-50 rounded-xl text-xs text-grey-medium animate-pulse">
                Memuat daftar rumah sakit penyedia darah...
              </div>
            ) : (
              <div className="space-y-3">
                <select
                  value={selectedHospitalId}
                  onChange={(e) => setSelectedHospitalId(e.target.value)}
                  className="w-full bg-white px-4 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
                  required
                >
                  {hospitals.map((hosp) => (
                    <option key={hosp.id} value={hosp.id}>
                      {hosp.name} — {hosp.address}
                    </option>
                  ))}
                </select>

                {/* Info Card RS Terpilih */}
                {selectedHospital && (
                  <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/70 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="font-bold text-grey-dark text-sm flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <span>{selectedHospital.name}</span>
                      </div>
                      <p className="text-grey-medium">{selectedHospital.address}</p>
                      <p className="text-grey-medium">
                        Jam Layanan: <span className="text-grey-dark font-medium">{selectedHospital.operational_hours || "24 Jam / 08:00 - 20:00 WIB"}</span>
                      </p>
                    </div>
                    {selectedHospital.phone && (
                      <div className="text-xs bg-white px-3 py-1.5 rounded-lg border border-gray-200 font-semibold text-grey-dark flex items-center gap-1 self-start sm:self-auto">
                        <svg className="w-3.5 h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span>{selectedHospital.phone}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Pemilihan Golongan Darah & Rhesus (4 Kolom Atas Bawah) */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2.5">
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark">
                Golongan Darah Pasien yang Dibutuhkan <span className="text-primary">*</span>
              </label>
              <span className="text-[11px] text-grey-medium">Pastikan sesuai hasil lab / resep dokter</span>
            </div>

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
                    const itemStock = getStockForType(item.type);

                    return (
                      <label
                        key={item.type}
                        className={`flex flex-col items-center justify-center py-2 px-2 rounded-lg border cursor-pointer transition-all text-center select-none ${
                          isSelected
                            ? "border-primary bg-red-50 text-primary shadow-xs ring-2 ring-primary/20 font-black"
                            : itemStock === 0
                            ? "border-gray-200 bg-gray-50/60 text-gray-400 hover:border-gray-300"
                            : "border-gray-200 bg-white text-grey-dark hover:border-gray-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="bloodTypeBooking"
                          value={item.type}
                          checked={isSelected}
                          onChange={(e) => setBloodType(e.target.value)}
                          className="sr-only"
                        />
                        <span className="font-black text-sm leading-tight">{item.type}</span>
                        <span
                          className={`text-[9px] mt-0.5 font-medium ${
                            isNeg ? "text-amber-700 font-bold" : "text-grey-medium"
                          }`}
                        >
                          {item.desc}
                        </span>
                        {/* Status Sisa Stok Realtime */}
                        {selectedHospital && (
                          <span
                            className={`text-[10px] mt-1 font-bold px-1.5 py-0.5 rounded ${
                              itemStock > 0
                                ? isSelected
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {itemStock > 0 ? `Sisa ${itemStock} kntg` : "Stok 0"}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Jumlah Kantong & Indikator Ketersediaan Stok Real-Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs sm:text-sm font-semibold text-grey-dark">
                  Jumlah Kantong Darah yang Dipesan <span className="text-primary">*</span>
                </label>
                {currentStock > 0 && (
                  <span className="text-[11px] font-semibold text-grey-medium">
                    Maks. <strong className="text-primary">{currentStock}</strong> kantong
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={quantity <= 1 || currentStock === 0}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={`w-10 h-10 rounded-xl font-bold text-base flex items-center justify-center transition-colors ${
                    quantity <= 1 || currentStock === 0
                      ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                      : "bg-gray-100 hover:bg-gray-200 text-grey-dark cursor-pointer active:scale-95"
                  }`}
                  title={quantity <= 1 ? "Jumlah minimal 1 kantong" : "Kurangi jumlah"}
                >
                  -
                </button>
                <div
                  className={`flex-1 text-center font-black text-lg py-2 rounded-xl border transition-all ${
                    currentStock === 0
                      ? "bg-red-50 border-red-200 text-red-600"
                      : "bg-gray-50 border-gray-200 text-primary"
                  }`}
                >
                  {quantity} <span className="text-xs font-semibold text-grey-medium">Kantong</span>
                </div>
                <button
                  type="button"
                  disabled={quantity >= currentStock || currentStock === 0}
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  className={`w-10 h-10 rounded-xl font-bold text-base flex items-center justify-center transition-colors ${
                    quantity >= currentStock || currentStock === 0
                      ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                      : "bg-gray-100 hover:bg-gray-200 text-grey-dark cursor-pointer active:scale-95"
                  }`}
                  title={
                    currentStock === 0
                      ? "Stok sedang kosong"
                      : quantity >= currentStock
                      ? `Tidak dapat memesan melebihi stok yang tersedia (${currentStock} kantong)`
                      : "Tambah jumlah"
                  }
                >
                  +
                </button>
              </div>
              <p className="text-[10px] text-grey-medium mt-1">
                {currentStock === 0
                  ? "⚠️ Stok golongan darah ini sedang kosong (0 kantong) di rumah sakit terpilih."
                  : quantity >= currentStock
                  ? `⚠️ Jumlah telah mencapai batas maksimum ketersediaan stok (${currentStock} kantong).`
                  : "1 kantong rata-rata berisi 250 - 350 ml darah."}
              </p>
            </div>

            {/* LIVE STOCK INDICATOR */}
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-2">
                Status Ketersediaan di Rumah Sakit
              </label>
              {selectedHospital ? (
                currentStock > 0 ? (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-xs flex items-start gap-2.5 text-green-800">
                    <svg className="w-5 h-5 text-green-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <span className="font-bold block">Stok Tersedia ({currentStock} Kantong)</span>
                      <p className="text-[11px] text-green-700 mt-0.5 leading-snug">
                        Stok golongan {bloodType} di {selectedHospital.name} mencukupi pesanan Anda ({quantity} kantong). Pemesanan dibatasi maksimal {currentStock} kantong sesuai ketersediaan fisik.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs flex items-start gap-2.5 text-red-800">
                    <svg className="w-5 h-5 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <span className="font-bold block">Stok Kosong (0 Kantong)</span>
                      <p className="text-[11px] text-red-700 mt-0.5 leading-snug">
                        Stok {bloodType} di {selectedHospital.name} saat ini kosong. Sistem membatasi pemesanan agar tidak terjadi kegagalan pemenuhan darah. Silakan pilih rumah sakit lain yang memiliki stok.
                      </p>
                    </div>
                  </div>
                )
              ) : (
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-grey-medium">
                  Pilih rumah sakit untuk melihat ketersediaan stok darah.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BAGIAN 2: DATA PASIEN & KONTAK PENANGGUNG JAWAB (TERKUNCI MENGIKUTI PROFIL) */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-grey-medium/20 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">2</span>
              <h3 className="font-bold text-sm text-grey-dark uppercase tracking-wide">
                Data Pasien & Penanggung Jawab
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 self-start">
              🔒 Mengikuti Data Profil Akun
            </span>
          </div>

          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900">
            Data penanggung jawab di bawah ini diambil otomatis dari profil akun Anda dan tidak dapat diubah di halaman ini.{" "}
            <Link href="/dashboard/profil" className="font-bold underline hover:text-blue-950">
              Ubah Profil →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                Nama Lengkap Penanggung Jawab / Pasien
              </label>
              <input
                type="text"
                value={name || "-"}
                readOnly
                disabled
                className="w-full bg-gray-100 px-3.5 py-2.5 rounded-xl border border-gray-200 text-grey-dark/90 font-semibold text-xs sm:text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                NIK / No. Identitas
              </label>
              <input
                type="text"
                value={identityNumber || "-"}
                readOnly
                disabled
                className="w-full bg-gray-100 px-3.5 py-2.5 rounded-xl border border-gray-200 text-grey-dark/90 font-mono font-semibold text-xs sm:text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                Nomor Telepon / WhatsApp Penanggung Jawab
              </label>
              <input
                type="tel"
                value={phone || "-"}
                readOnly
                disabled
                className="w-full bg-gray-100 px-3.5 py-2.5 rounded-xl border border-gray-200 text-grey-dark/90 font-semibold text-xs sm:text-sm cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={birthDate}
                  readOnly
                  disabled
                  className="w-full bg-gray-100 px-3 py-2.5 rounded-xl border border-gray-200 text-grey-dark/90 font-semibold text-xs cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                  Jenis Kelamin
                </label>
                <input
                  type="text"
                  value={gender || "-"}
                  readOnly
                  disabled
                  className="w-full bg-gray-100 px-3 py-2.5 rounded-xl border border-gray-200 text-grey-dark/90 font-semibold text-xs cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
              Alamat Domisili
            </label>
            <textarea
              rows={2}
              value={address || "-"}
              readOnly
              disabled
              className="w-full bg-gray-100 px-3.5 py-2 rounded-xl border border-gray-200 text-grey-dark/90 font-medium text-xs sm:text-sm resize-none cursor-not-allowed"
            ></textarea>
          </div>

          {/* Checkbox Konfirmasi Data Penanggung Jawab */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isIdentityConfirmed}
                onChange={(e) => setIsIdentityConfirmed(e.target.checked)}
                className="mt-0.5 w-5 h-5 accent-primary rounded cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-grey-dark leading-relaxed">
                <strong className="font-bold">Apakah data penanggung jawab di atas sudah benar?</strong>{" "}
                Saya memastikan nama, NIK, dan kontak di atas adalah valid sesuai akun untuk verifikasi bank darah rumah sakit.
              </span>
            </label>
            <div className="pl-8 text-xs text-amber-800">
              Jika belum benar,{" "}
              <Link href="/dashboard/profil" className="font-bold text-primary underline hover:text-primary/80">
                ubah data profil Anda segera →
              </Link>
            </div>
          </div>
        </div>

        {/* BAGIAN 3: WAKTU PENJEMPUTAN & ALASAN MEDIS */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-grey-medium/20 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <span className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">3</span>
            <h3 className="font-bold text-sm text-grey-dark uppercase tracking-wide">
              Jadwal Penjemputan & Keterangan Medis
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                Tanggal Pengambilan Kantong Darah <span className="text-primary">*</span>
              </label>
              <input
                type="date"
                min={todayISO}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full bg-white px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
                Estimasi Sesi / Jam Pengambilan <span className="text-primary">*</span>
              </label>
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full bg-white px-3.5 py-2.5 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm font-medium"
              >
                <option value="08:00 - 10:00 WIB (Sesi Pagi)">08:00 - 10:00 WIB (Sesi Pagi)</option>
                <option value="10:00 - 12:00 WIB (Sesi Siang)">10:00 - 12:00 WIB (Sesi Siang)</option>
                <option value="13:00 - 15:00 WIB (Sesi Siang)">13:00 - 15:00 WIB (Sesi Siang)</option>
                <option value="15:00 - 17:00 WIB (Sesi Sore)">15:00 - 17:00 WIB (Sesi Sore)</option>
                <option value="19:00 - 21:00 WIB (Darurat/Malam)">19:00 - 21:00 WIB (Darurat/Malam)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1.5">
              Diagnosa Medis / Keperluan Darah untuk Apa? <span className="text-primary">*</span>
            </label>
            <textarea
              rows={3}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              placeholder="Contoh: Operasi caesar melahirkan, penanganan anemia gravis dengan Hb 6.5, perdarahan pasca kecelakaan, atau transfusi rutin thalassemia."
              className="w-full bg-white px-3.5 py-2 rounded-xl border border-grey-medium/40 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-xs sm:text-sm resize-none"
              required
            ></textarea>
          </div>

          {/* Upload Surat Rujukan / Resep Dokter (Opsional) */}
          <div className="pt-1">
            <label className="block text-xs sm:text-sm font-semibold text-grey-dark mb-1">
              Lampiran Surat Pengantar / Permintaan Transfusi dari Dokter{" "}
              <span className="text-grey-medium text-[11px] font-normal">(Opsional namun dianjurkan)</span>
            </label>
            <p className="text-[11px] text-grey-medium mb-2">
              Unggah foto surat rujukan atau formulir permintaan transfusi resmi untuk mempercepat proses persetujuan oleh petugas bank darah.
            </p>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
              />
              {referralFile && (
                <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-lg border border-green-200">
                  ✓ File terpilih: {referralFile.name}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2">
          <Link
            href="/dashboard/riwayat-booking"
            className="text-xs text-grey-medium hover:text-grey-dark font-semibold px-4 py-2"
          >
            ← Kembali ke Riwayat
          </Link>

          <button
            type="submit"
            disabled={currentStock === 0}
            className={`px-7 py-3 rounded-xl flex items-center gap-2 transition-all font-bold text-xs sm:text-sm shadow-sm ${
              currentStock === 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none"
                : "bg-primary hover:bg-primary/90 text-white cursor-pointer"
            }`}
          >
            <span>{currentStock === 0 ? "Stok Darah Kosong" : "Lanjutkan Pemesanan Darah"}</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </form>

      {/* CONFIRMATION MODAL SEBELUM SUBMIT */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-50 text-primary flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="font-extrabold text-base text-grey-dark">
                  Konfirmasi Pemesanan Kantong Darah
                </h3>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <div className="my-4 space-y-3 text-xs">
              <p className="text-grey-dark font-medium leading-relaxed">
                Apakah Anda yakin ingin mengajukan pemesanan kantong darah dengan rincian berikut?
              </p>

              <div className="bg-gray-50 p-4 rounded-xl space-y-2.5 border border-gray-100">
                <div className="flex justify-between items-center pb-2 border-b border-gray-200/60">
                  <span className="text-grey-medium">Rumah Sakit Tujuan:</span>
                  <span className="font-bold text-primary text-right">{selectedHospital?.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Nama Pasien:</span>
                  <span className="font-bold text-grey-dark">{name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Golongan Darah & Rhesus:</span>
                  <span className="font-black text-xs px-2 py-0.5 rounded bg-red-100 text-red-700">
                    {bloodType}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Jumlah Pesanan:</span>
                  <span className="font-bold text-grey-dark">{quantity} Kantong</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Rencana Pengambilan:</span>
                  <span className="font-semibold text-grey-dark">
                    {formatIndonesianDate(pickupDate)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Estimasi Waktu:</span>
                  <span className="font-semibold text-grey-dark">{pickupTime}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200/60">
                  <span className="text-grey-medium">Dokumen Surat Rujukan:</span>
                  <span className={`font-semibold ${referralFile ? "text-green-600" : "text-gray-400"}`}>
                    {referralFile ? "✓ Terlampir" : "Tanpa Lampiran"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-grey-dark hover:bg-gray-100 font-semibold text-xs transition-colors"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleExecuteSubmit}
                className="px-5 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              >
                {submitting ? "Menyimpan..." : "Ya, Kirim Pemesanan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h3 className="text-base font-extrabold text-grey-dark mb-1">
              Pemesanan Darah Berhasil Terkirim!
            </h3>
            <p className="text-xs text-grey-medium mb-5 leading-relaxed">
              Permintaan Anda telah tercatat dan ditujukan ke <strong className="text-grey-dark">{selectedHospital?.name}</strong>. Silakan pantau perkembangannya melalui menu Riwayat Booking Darah.
            </p>

            <button
              onClick={closeSuccessModal}
              className="w-full bg-primary hover:bg-primary/90 text-white py-2.5 rounded-xl font-bold text-xs transition-colors"
            >
              Buka Riwayat Booking Saya
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
