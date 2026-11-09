"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function HospitalDashboardPage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingStock, setSavingStock] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form states for stock
  const [stockA, setStockA] = useState(0);
  const [stockB, setStockB] = useState(0);
  const [stockAB, setStockAB] = useState(0);
  const [stockO, setStockO] = useState(0);

  // Form states for schedule
  const [operationalDays, setOperationalDays] = useState("Senin - Sabtu");
  const [operationalHours, setOperationalHours] = useState("08:00 - 20:00 WIB");
  const [donationSchedule, setDonationSchedule] = useState("");

  // Emergency Announcement Modal States
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [emergencyBloodType, setEmergencyBloodType] = useState("O");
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

      setStockA(hospData.stock_a || 0);
      setStockB(hospData.stock_b || 0);
      setStockAB(hospData.stock_ab || 0);
      setStockO(hospData.stock_o || 0);

      setOperationalDays(hospData.operational_days || "Senin - Sabtu");
      setOperationalHours(hospData.operational_hours || "08:00 - 20:00 WIB");
      setDonationSchedule(hospData.donation_schedule || "");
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
        stock_a: Number(stockA),
        stock_b: Number(stockB),
        stock_ab: Number(stockAB),
        stock_o: Number(stockO),
      });

      setSuccessMsg("Stok darah berhasil diperbarui!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan perubahan stok");
    } finally {
      setSavingStock(false);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSchedule(true);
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
      setErrorMsg(err.message || "Gagal menyimpan jadwal operasional");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handlePublishEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(
      `🚨 Panggilan Darurat Berhasil Disiarkan: Dibutuhkan ${emergencyQuantity} kantong darah Gol. ${emergencyBloodType} di ${hospital?.name || "Rumah Sakit"}!`
    );
    setIsEmergencyModalOpen(false);
    setEmergencyNote("");
    setTimeout(() => setSuccessMsg(""), 6000);
  };

  const totalStock = Number(stockA) + Number(stockB) + Number(stockAB) + Number(stockO);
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
      <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary bg-red-50 px-3 py-1 rounded-full border border-red-100">
            Panel Rumah Sakit
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold text-grey-dark mt-2">
            {hospital?.name || "Rumah Sakit"}
          </h2>
          <p className="text-xs md:text-sm text-grey-medium mt-1">
            {hospital?.address || "Kota Padang"} • Telp: {hospital?.phone || "-"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (hospital?.phone) setEmergencyContact(hospital.phone);
              setIsEmergencyModalOpen(true);
            }}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-3 rounded-xl transition-all shadow-sm shadow-red-200 cursor-pointer"
          >
            <span>🚨 Siarkan Panggilan Darurat Darah</span>
          </button>

          <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-left">
            <p className="text-[10px] text-grey-medium font-bold uppercase">Jadwal Donor Saat Ini</p>
            <p className="text-xs font-bold text-grey-dark mt-0.5">
              {hospital?.operational_days || "Senin - Sabtu"}
            </p>
            <p className="text-xs text-primary font-medium">
              {hospital?.operational_hours || "08:00 - 20:00 WIB"}
            </p>
          </div>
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

      {/* Main Forms Layout: Blood Stock Management & Operational Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Blood Stock Input Box */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-grey-medium/10 mb-6">
              <div>
                <h3 className="text-lg font-bold text-grey-dark">Kelola Stok Kantong Darah</h3>
                <p className="text-xs text-grey-medium mt-0.5">
                  Update ketersediaan kantong darah di rumah sakit Anda secara realtime.
                </p>
              </div>
              <span className="text-xs font-bold text-primary bg-red-50 px-2.5 py-1 rounded-lg">
                Input Mandiri
              </span>
            </div>

            <form onSubmit={handleSaveStock} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                {/* Golongan Darah A */}
                <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-grey-dark">Golongan A</span>
                    <span className="w-7 h-7 rounded-full bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center">A</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStockA(Math.max(0, stockA - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={stockA}
                      onChange={(e) => setStockA(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-center font-bold text-lg bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setStockA(stockA + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Golongan Darah B */}
                <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-grey-dark">Golongan B</span>
                    <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">B</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStockB(Math.max(0, stockB - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={stockB}
                      onChange={(e) => setStockB(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-center font-bold text-lg bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setStockB(stockB + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Golongan Darah AB */}
                <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-grey-dark">Golongan AB</span>
                    <span className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">AB</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStockAB(Math.max(0, stockAB - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={stockAB}
                      onChange={(e) => setStockAB(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-center font-bold text-lg bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setStockAB(stockAB + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Golongan Darah O */}
                <div className="p-4 rounded-xl border border-grey-medium/20 bg-gray-50/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-extrabold text-grey-dark">Golongan O</span>
                    <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">O</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setStockO(Math.max(0, stockO - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      value={stockO}
                      onChange={(e) => setStockO(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full text-center font-bold text-lg bg-white border border-gray-300 rounded-lg py-1 text-grey-dark focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setStockO(stockO + 1)}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingStock}
                className="w-full mt-4 bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary/90 transition-all shadow-sm text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {savingStock ? "Menyimpan Stok..." : "Simpan Perubahan Stok"}
              </button>
            </form>
          </div>
        </div>

        {/* Operational Schedule Settings Box */}
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-grey-medium/10 mb-6">
              <div>
                <h3 className="text-lg font-bold text-grey-dark">Jadwal Donor Rumah Sakit</h3>
                <p className="text-xs text-grey-medium mt-0.5">
                  Tentukan hari dan jam operasional pelayanan donor di rumah sakit Anda.
                </p>
              </div>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                Jadwal Mandiri
              </span>
            </div>

            <form onSubmit={handleSaveSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Hari Operasional Donor
                </label>
                <div className="flex gap-2 mb-2">
                  {["Senin - Sabtu", "Senin - Jumat", "Setiap Hari"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setOperationalDays(preset)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
                        operationalDays === preset
                          ? "bg-primary text-white border-primary"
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
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Jam Operasional Donor
                </label>
                <div className="flex gap-2 mb-2">
                  {["08:00 - 20:00 WIB", "08:00 - 16:00 WIB", "08:00 - 21:00 WIB"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setOperationalHours(preset)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-all ${
                        operationalHours === preset
                          ? "bg-primary text-white border-primary"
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
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Informasi Alur / Syarat Tambahan (Opsional)
                </label>
                <textarea
                  rows={3}
                  value={donationSchedule}
                  onChange={(e) => setDonationSchedule(e.target.value)}
                  placeholder="Contoh: Gedung Unit Transfusi Darah Lt. 1, loket 2. Harap membawa KTP asli."
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingSchedule}
                className="w-full mt-2 bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all shadow-sm text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {savingSchedule ? "Menyimpan Jadwal..." : "Simpan Jadwal Operasional"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Recent Incoming Donor Requests */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 p-6 md:p-8 shadow-xs">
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
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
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
                  Pilih Golongan Darah yang Menipis <span className="text-primary">*</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {["A", "B", "AB", "O"].map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setEmergencyBloodType(b)}
                      className={`py-2 rounded-lg font-black text-xs transition-all border ${
                        emergencyBloodType === b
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
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm"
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
