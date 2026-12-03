"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function HospitalDashboardPage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingStock, setSavingStock] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form states for stock (8 Subtypes: Rh+ & Rh-)
  const [stockAPos, setStockAPos] = useState(0);
  const [stockANeg, setStockANeg] = useState(0);
  const [stockBPos, setStockBPos] = useState(0);
  const [stockBNeg, setStockBNeg] = useState(0);
  const [stockABPos, setStockABPos] = useState(0);
  const [stockABNeg, setStockABNeg] = useState(0);
  const [stockOPos, setStockOPos] = useState(0);
  const [stockONeg, setStockONeg] = useState(0);

  // Emergency Announcement Modal States
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [emergencyBloodType, setEmergencyBloodType] = useState("O+");
  const [emergencyQuantity, setEmergencyQuantity] = useState(3);
  const [emergencyNote, setEmergencyNote] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [hospData, donData] = await Promise.all([
        hospitalService.getMyHospital(),
        hospitalService.getHospitalDonations(),
      ]);

      setHospital(hospData);
      setDonations(donData);

      setStockAPos(hospData.stock_a_pos ?? hospData.stock_a ?? 0);
      setStockANeg(hospData.stock_a_neg ?? 0);
      setStockBPos(hospData.stock_b_pos ?? hospData.stock_b ?? 0);
      setStockBNeg(hospData.stock_b_neg ?? 0);
      setStockABPos(hospData.stock_ab_pos ?? hospData.stock_ab ?? 0);
      setStockABNeg(hospData.stock_ab_neg ?? 0);
      setStockOPos(hospData.stock_o_pos ?? hospData.stock_o ?? 0);
      setStockONeg(hospData.stock_o_neg ?? 0);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal memuat data dashboard rumah sakit");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStock(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await hospitalService.updateMyHospital({
        stock_a_pos: Number(stockAPos),
        stock_a_neg: Number(stockANeg),
        stock_b_pos: Number(stockBPos),
        stock_b_neg: Number(stockBNeg),
        stock_ab_pos: Number(stockABPos),
        stock_ab_neg: Number(stockABNeg),
        stock_o_pos: Number(stockOPos),
        stock_o_neg: Number(stockONeg),
      });

      setSuccessMsg("Stok kantong darah fisik (8 Subtipe Rhesus) berhasil diperbarui!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan perubahan stok");
    } finally {
      setSavingStock(false);
    }
  };

  const handlePublishEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      try {
        const existing = JSON.parse(localStorage.getItem("local_official_posts") || "[]");
        const newPost = {
          id: Date.now(),
          authorType: "hospital",
          authorName: hospital?.name || "Rumah Sakit",
          authorRoleTitle: "Unit Transfusi Darah / Bank Darah",
          category: "urgent",
          title: `Dibutuhkan Segera ${emergencyQuantity} Kantong Darah Golongan ${emergencyBloodType} di ${hospital?.name || "Rumah Sakit"}`,
          description: emergencyNote || `Stok darah golongan ${emergencyBloodType} menipis. Pendonor sukarela diharapkan segera menuju faskes terkait.`,
          bloodTypeNeeded: emergencyBloodType,
          quantityNeeded: Number(emergencyQuantity) || 1,
          location: hospital?.address || "Kota Padang",
          date: new Date().toISOString().split("T")[0],
          contactName: `Petugas UTD ${hospital?.name || "RS"}`,
          contactPhone: emergencyContact || hospital?.phone || "0751-32371",
        };
        localStorage.setItem("local_official_posts", JSON.stringify([newPost, ...existing]));
      } catch (err) {
        console.warn("Gagal menyimpan siaran darurat:", err);
      }
    }

    setSuccessMsg(
      `🚨 Panggilan Darurat Berhasil Disiarkan: Dibutuhkan ${emergencyQuantity} kantong darah Gol. ${emergencyBloodType} di ${hospital?.name || "Rumah Sakit"}!`
    );
    setIsEmergencyModalOpen(false);
    setEmergencyNote("");
    setTimeout(() => setSuccessMsg(""), 6000);
  };

  const totalStock =
    Number(stockAPos) +
    Number(stockANeg) +
    Number(stockBPos) +
    Number(stockBNeg) +
    Number(stockABPos) +
    Number(stockABNeg) +
    Number(stockOPos) +
    Number(stockONeg);

  const pendingCount = donations.filter((d) => d.status === "pending").length;
  const approvedCount = donations.filter((d) => d.status === "approved").length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 bg-gray-200 rounded w-1/3 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Alert Notification */}
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center justify-between shadow-xs">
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
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center justify-between shadow-xs">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg("")} className="text-red-500 hover:text-red-700">✕</button>
        </div>
      )}

      {/* Hospital Banner */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 p-4 sm:p-6 md:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-red-50 px-3 py-1 rounded-full border border-red-100">
            Panel Rumah Sakit
          </span>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-grey-dark mt-2">
            {hospital?.name || "Rumah Sakit"}
          </h2>
          <p className="text-xs md:text-sm text-grey-medium mt-1">
            {hospital?.address || "Kota Padang"} • Telp: {hospital?.phone || "-"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => {
              if (hospital?.phone) setEmergencyContact(hospital.phone);
              setIsEmergencyModalOpen(true);
            }}
            className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2.5 sm:py-3 rounded-xl transition-all shadow-sm shadow-red-200 cursor-pointer"
          >
            <span>🚨 Siarkan Panggilan Darurat Darah</span>
          </button>

          <Link
            href="/hospital/permintaan-darah"
            className="flex items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-bold px-4 py-2.5 sm:py-3 rounded-xl transition-all"
          >
            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>Permintaan Darah Masuk →</span>
          </Link>

          <Link
            href="/hospital/jadwal"
            className="flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold px-4 py-2.5 sm:py-3 rounded-xl transition-all"
          >
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Atur Jadwal Operasional →</span>
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 shadow-xs flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-primary flex items-center justify-center flex-shrink-0">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-grey-medium font-semibold uppercase">Total Stok Darah</p>
            <p className="text-3xl font-extrabold text-grey-dark mt-0.5">{totalStock} <span className="text-sm font-normal text-grey-medium">Kantong</span></p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 shadow-xs flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-amber-600 font-semibold uppercase">Permohonan Pending</p>
            <p className="text-3xl font-extrabold text-amber-600 mt-0.5">{pendingCount} <span className="text-sm font-normal text-grey-medium">Donor</span></p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 shadow-xs flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-green-600 font-semibold uppercase">Donor Disetujui</p>
            <p className="text-3xl font-extrabold text-green-600 mt-0.5">{approvedCount} <span className="text-sm font-normal text-grey-medium">Selesai</span></p>
          </div>
        </div>
      </div>

      {/* Rincian Jumlah Stok Darah 8 Subtipe (A+, A-, B+, B-, AB+, AB-, O+, O-) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h3 className="text-lg font-bold text-grey-dark">Rincian Stok Kantong Darah Fisik (8 Subtipe Rhesus)</h3>
            <p className="text-xs text-grey-medium">
              Ketersediaan kantong darah siap pakai di Unit Transfusi Darah (UTD) {hospital?.name || "Rumah Sakit"} berdasarkan sistem Rhesus (+/-).
            </p>
          </div>
          <span className="text-xs font-semibold text-grey-medium hidden sm:inline">
            Total Fisik: <strong className="text-grey-dark">{totalStock} Kantong</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
          {[
            { type: "A+", base: "A", rhesus: "+", count: stockAPos, color: "text-red-600", bg: "bg-red-50", isRare: false },
            { type: "A-", base: "A", rhesus: "-", count: stockANeg, color: "text-red-700", bg: "bg-red-50/60", isRare: true },
            { type: "B+", base: "B", rhesus: "+", count: stockBPos, color: "text-blue-600", bg: "bg-blue-50", isRare: false },
            { type: "B-", base: "B", rhesus: "-", count: stockBNeg, color: "text-blue-700", bg: "bg-blue-50/60", isRare: true },
            { type: "AB+", base: "AB", rhesus: "+", count: stockABPos, color: "text-purple-600", bg: "bg-purple-50", isRare: false },
            { type: "AB-", base: "AB", rhesus: "-", count: stockABNeg, color: "text-purple-700", bg: "bg-purple-50/60", isRare: true },
            { type: "O+", base: "O", rhesus: "+", count: stockOPos, color: "text-amber-600", bg: "bg-amber-50", isRare: false },
            { type: "O-", base: "O", rhesus: "-", count: stockONeg, color: "text-amber-700", bg: "bg-amber-50/60", isRare: true },
          ].map((item) => {
            const isKosong = item.count === 0;
            const isKritis = item.count > 0 && item.count < 5;
            const isMenipis = item.count >= 5 && item.count < 10;

            return (
              <div
                key={item.type}
                className="bg-white rounded-2xl border border-grey-medium/20 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {item.isRare && (
                  <span className="absolute top-2 right-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    Rh- Langka
                  </span>
                )}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                    <h4 className={`text-3xl font-black ${item.color}`}>{item.type}</h4>
                    <span className="text-[10px] text-grey-medium font-medium">
                      {item.rhesus === "+" ? "Rhesus Positif" : "Rhesus Negatif"}
                    </span>
                  </div>
                  {!item.isRare && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isKosong
                          ? "bg-red-100 text-red-700"
                          : isKritis
                            ? "bg-red-100 text-red-700"
                            : isMenipis
                              ? "bg-amber-100 text-amber-700"
                              : "bg-green-100 text-green-700"
                        }`}
                    >
                      {isKosong ? "Kosong" : isKritis ? "Kritis" : isMenipis ? "Menipis" : "Aman"}
                    </span>
                  )}
                </div>

                <div className="my-3">
                  <p className="text-2xl font-black text-grey-dark">
                    {item.count}{" "}
                    <span className="text-xs font-normal text-grey-medium">Kantong</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                  <span className="text-grey-medium">Status Fisik:</span>
                  <span
                    className={`font-bold ${isKosong
                        ? "text-red-600"
                        : isKritis
                          ? "text-red-500"
                          : isMenipis
                            ? "text-amber-600"
                            : "text-green-600"
                      }`}
                  >
                    {isKosong ? "Perlu Donor Segera" : isKritis ? "Stok Kritis" : isMenipis ? "Perlu Ditambah" : "Tersedia Aman"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Blood Stock Update Form (8 Subtypes) */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 p-4 sm:p-6 md:p-8 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-grey-medium/10 mb-6">
          <div>
            <h3 className="text-lg font-bold text-grey-dark">Kelola & Update Stok Kantong Darah (8 Subtipe)</h3>
            <p className="text-xs text-grey-medium mt-0.5">
              Perbarui jumlah fisik kantong darah secara akurat untuk setiap tipe ABO dan Rhesus (+/-).
            </p>
          </div>
          <span className="text-xs font-bold text-primary bg-red-50 px-2.5 py-1 rounded-lg">
            Petugas Bank Darah
          </span>
        </div>

        <form onSubmit={handleSaveStock} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Golongan Darah A */}
            <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                <span className="text-sm font-extrabold text-grey-dark">Golongan A</span>
                <span className="w-7 h-7 rounded-full bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center">A</span>
              </div>

              {/* A+ */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-grey-dark">A+ (Rh Positif)</span>
                  <span className="text-[10px] text-gray-500 font-medium">Umum</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockAPos(Math.max(0, stockAPos - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockAPos}
                    onChange={(e) => setStockAPos(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockAPos(stockAPos + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* A- */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-red-700">A- (Rh Negatif)</span>
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.2 rounded">Langka</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockANeg(Math.max(0, stockANeg - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockANeg}
                    onChange={(e) => setStockANeg(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockANeg(stockANeg + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Golongan Darah B */}
            <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                <span className="text-sm font-extrabold text-grey-dark">Golongan B</span>
                <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">B</span>
              </div>

              {/* B+ */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-grey-dark">B+ (Rh Positif)</span>
                  <span className="text-[10px] text-gray-500 font-medium">Umum</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockBPos(Math.max(0, stockBPos - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockBPos}
                    onChange={(e) => setStockBPos(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockBPos(stockBPos + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* B- */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-blue-700">B- (Rh Negatif)</span>
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.2 rounded">Langka</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockBNeg(Math.max(0, stockBNeg - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockBNeg}
                    onChange={(e) => setStockBNeg(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockBNeg(stockBNeg + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Golongan Darah AB */}
            <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                <span className="text-sm font-extrabold text-grey-dark">Golongan AB</span>
                <span className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">AB</span>
              </div>

              {/* AB+ */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-grey-dark">AB+ (Rh Positif)</span>
                  <span className="text-[10px] text-gray-500 font-medium">Umum</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockABPos(Math.max(0, stockABPos - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockABPos}
                    onChange={(e) => setStockABPos(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockABPos(stockABPos + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* AB- */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-purple-700">AB- (Rh Negatif)</span>
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.2 rounded">Langka</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockABNeg(Math.max(0, stockABNeg - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockABNeg}
                    onChange={(e) => setStockABNeg(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockABNeg(stockABNeg + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Golongan Darah O */}
            <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                <span className="text-sm font-extrabold text-grey-dark">Golongan O</span>
                <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">O</span>
              </div>

              {/* O+ */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-grey-dark">O+ (Rh Positif)</span>
                  <span className="text-[10px] text-gray-500 font-medium">Umum</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockOPos(Math.max(0, stockOPos - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockOPos}
                    onChange={(e) => setStockOPos(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockOPos(stockOPos + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* O- */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-amber-700">O- (Rh Negatif)</span>
                  <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.2 rounded">Langka</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStockONeg(Math.max(0, stockONeg - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="0"
                    value={stockONeg}
                    onChange={(e) => setStockONeg(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full text-center font-bold text-base bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setStockONeg(stockONeg + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingStock}
              className="bg-primary text-white font-bold px-8 py-3 rounded-xl hover:bg-primary/90 transition-all shadow-sm text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {savingStock ? "Menyimpan Stok..." : "Simpan Perubahan Stok Fisik (8 Subtipe)"}
            </button>
          </div>
        </form>
      </div>

      {/* Recent Incoming Donor Requests */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 p-4 sm:p-6 md:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-grey-medium/10 mb-6">
          <div>
            <h3 className="text-lg font-bold text-grey-dark">Permohonan Donor Terbaru</h3>
            <p className="text-xs text-grey-medium mt-0.5">
              Daftar calon pendonor darah yang mendaftar ke {hospital?.name || "rumah sakit Anda"}.
            </p>
          </div>
          <Link
            href="/hospital/donations"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
          >
            <span>Lihat Semua Permohonan ({donations.length})</span>
            <span>→</span>
          </Link>
        </div>

        {donations.length === 0 ? (
          <div className="text-center py-8 text-grey-medium text-xs">
            Belum ada permohonan donor yang masuk untuk rumah sakit ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-grey-medium uppercase text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4">Nama Pendonor</th>
                  <th className="py-3 px-4">Gol. Darah</th>
                  <th className="py-3 px-4">Jadwal Donor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {donations.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="py-3.5 px-4 font-bold text-grey-dark">
                      {item.user?.name || "Pendonor"}
                      <span className="block text-[11px] font-normal text-grey-medium">{item.user?.phone || "-"}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[11px]">
                        {item.user?.blood_type || "-"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-grey-dark">
                      <span className="font-semibold">{item.schedule_date || "-"}</span>
                      <span className="block text-grey-medium text-[11px]">{item.schedule_time || "-"}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {item.status === "approved" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                          Disetujui
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                          Pending
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                          Ditolak
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href="/hospital/donations"
                        className="text-xs text-primary font-bold hover:underline"
                      >
                        Kelola
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Panggilan Darurat Darah */}
      {isEmergencyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xl">🚨</span>
                <h3 className="font-extrabold text-lg text-grey-dark">
                  Siarkan Panggilan Darurat Darah
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEmergencyModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePublishEmergency} className="space-y-4 text-xs sm:text-sm">
              <p className="text-xs text-grey-medium leading-relaxed bg-red-50 p-3 rounded-xl border border-red-100">
                Pengumuman ini akan langsung muncul di halaman <strong>Postingan & Panggilan Darurat</strong> bagi seluruh pendonor di Kota Padang atas nama <strong>{hospital?.name || "Rumah Sakit"}</strong>.
              </p>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1.5">
                  Pilih Golongan Darah & Rhesus yang Menipis <span className="text-primary">*</span>
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setEmergencyBloodType(b)}
                      className={`py-2 rounded-lg font-black text-xs transition-all border cursor-pointer ${emergencyBloodType === b
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-gray-50 text-grey-dark border-gray-200 hover:bg-gray-100"
                        }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1.5">
                  Jumlah Kantong yang Dibutuhkan <span className="text-primary">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={emergencyQuantity}
                  onChange={(e) => setEmergencyQuantity(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-xs text-grey-dark focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1.5">
                  Keterangan Kebutuhan Darurat <span className="text-primary">*</span>
                </label>
                <textarea
                  rows={3}
                  value={emergencyNote}
                  onChange={(e) => setEmergencyNote(e.target.value)}
                  placeholder="Contoh: Stok golongan O menipis drastis, dibutuhkan segera untuk tindakan operasi darurat pasien kecelakaan di IGD..."
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-xs text-grey-dark focus:border-primary focus:outline-none resize-none"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1.5">
                  Nomor Kontak / WhatsApp Narahubung UTD <span className="text-primary">*</span>
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Contoh: 081234567890 (dr. Jaga UTD)"
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-300 text-xs text-grey-dark focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEmergencyModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm cursor-pointer"
                >
                  Siarkan Sekarang 📢
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
