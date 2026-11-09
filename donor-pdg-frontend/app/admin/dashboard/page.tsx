"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { donationService, DonationData, AdminStats } from "@/service/donationService";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import { formatIndonesianDate } from "@/utils/formatDate";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [donations, setDonations] = useState<DonationData[]>([]);
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  // Mengambil data statistik, rumah sakit, dan permohonan donasi
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      const [statsData, donationsData, hospitalsData] = await Promise.all([
        donationService.getStats(),
        donationService.getAllDonations(),
        hospitalService.getAll(),
      ]);
      setStats(statsData);
      setDonations(donationsData);
      setHospitals(hospitalsData);
    } catch (err: any) {
      setError(err.message || "Gagal memuat data dashboard admin");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Filter pencarian aktivitas donasi
  const filteredDonations = donations.filter((d) => {
    const userName = d.user?.name || "";
    const hospitalName = d.hospital?.name || "";
    const q = search.toLowerCase();
    return userName.toLowerCase().includes(q) || hospitalName.toLowerCase().includes(q);
  });

  // Hitung total stok darah se-Kota Padang (Per Golongan Darah)
  const cityStockA = hospitals.reduce((acc, h) => acc + (h.stock_a || 0), 0);
  const cityStockB = hospitals.reduce((acc, h) => acc + (h.stock_b || 0), 0);
  const cityStockAB = hospitals.reduce((acc, h) => acc + (h.stock_ab || 0), 0);
  const cityStockO = hospitals.reduce((acc, h) => acc + (h.stock_o || 0), 0);
  const cityTotalStock = cityStockA + cityStockB + cityStockAB + cityStockO;

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            <span className="text-grey-dark">PANEL </span>
            <span className="text-primary">SUPER ADMIN (PMI / DINKES)</span>
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Pusat pemantauan stok darah, evaluasi faskes resmi, dan koordinasi donasi se-Kota Padang.
          </p>
        </div>

        <button
          onClick={loadDashboardData}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-grey-dark bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-xs"
        >
          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Stok Kota */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-[#8c1723] p-6 text-white shadow-md">
          <p className="text-xs font-semibold text-white/80 uppercase">Total Stok Darah Kota</p>
          <h2 className="text-4xl font-extrabold my-2">
            {loading ? "..." : cityTotalStock} <span className="text-sm font-normal text-white/80">Kantong</span>
          </h2>
          <p className="text-[11px] text-white/70">Tersedia di seluruh faskes rekanan</p>
        </div>

        {/* Total Faskes */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-6 shadow-xs">
          <p className="text-xs font-semibold text-grey-medium uppercase">Rumah Sakit Rekanan</p>
          <h2 className="text-4xl font-extrabold text-grey-dark my-2">
            {loading ? "..." : stats?.total_hospitals ?? hospitals.length}
          </h2>
          <Link href="/admin/dashboard/gol-darah" className="text-xs font-bold text-primary hover:underline">
            Kelola Faskes Terdaftar →
          </Link>
        </div>

        {/* Pendonor Terdaftar */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-6 shadow-xs">
          <p className="text-xs font-semibold text-grey-medium uppercase">Pendonor Terdaftar</p>
          <h2 className="text-4xl font-extrabold text-grey-dark my-2">
            {loading ? "..." : stats?.total_users ?? 0}
          </h2>
          <Link href="/admin/dashboard/pendonor" className="text-xs font-bold text-primary hover:underline">
            Lihat Data Pendonor →
          </Link>
        </div>

        {/* Total Pengajuan */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-6 shadow-xs">
          <p className="text-xs font-semibold text-grey-medium uppercase">Total Pengajuan Donor</p>
          <h2 className="text-4xl font-extrabold text-grey-dark my-2">
            {loading ? "..." : stats?.total_donations ?? donations.length}
          </h2>
          <p className="text-xs text-amber-600 font-semibold">
            {stats?.pending_donations ?? 0} Menunggu Verifikasi RS
          </p>
        </div>
      </div>

      {/* Total Stok Darah Kota Per Golongan Darah */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h2 className="text-lg font-bold text-grey-dark">
              Total Stok Darah Se-Kota Padang (Per Golongan Darah)
            </h2>
            <p className="text-xs text-grey-medium">
              Agregat ketersediaan kantong darah dari seluruh rumah sakit rekanan di Kota Padang.
            </p>
          </div>
          <span className="text-xs font-bold text-primary bg-red-50 border border-red-200 px-3 py-1 rounded-full self-start sm:self-auto">
            Total Kota: {loading ? "..." : cityTotalStock} Kantong
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Total Golongan A */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                <h3 className="text-3xl font-black text-red-600">A</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                cityStockA < 10 ? "bg-red-100 text-red-700" : cityStockA < 20 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
              }`}>
                {cityStockA < 10 ? "Kritis" : cityStockA < 20 ? "Waspada" : "Aman"}
              </span>
            </div>
            <div className="my-3">
              <p className="text-3xl font-black text-grey-dark">
                {loading ? "..." : cityStockA} <span className="text-xs font-normal text-grey-medium">Kantong</span>
              </p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
              <span>Porsi Pasokan:</span>
              <span className="font-bold text-grey-dark">
                {cityTotalStock > 0 ? Math.round((cityStockA / cityTotalStock) * 100) : 0}%
              </span>
            </div>
          </div>

          {/* Total Golongan B */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                <h3 className="text-3xl font-black text-blue-600">B</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                cityStockB < 10 ? "bg-red-100 text-red-700" : cityStockB < 20 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
              }`}>
                {cityStockB < 10 ? "Kritis" : cityStockB < 20 ? "Waspada" : "Aman"}
              </span>
            </div>
            <div className="my-3">
              <p className="text-3xl font-black text-grey-dark">
                {loading ? "..." : cityStockB} <span className="text-xs font-normal text-grey-medium">Kantong</span>
              </p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
              <span>Porsi Pasokan:</span>
              <span className="font-bold text-grey-dark">
                {cityTotalStock > 0 ? Math.round((cityStockB / cityTotalStock) * 100) : 0}%
              </span>
            </div>
          </div>

          {/* Total Golongan AB */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                <h3 className="text-3xl font-black text-purple-600">AB</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                cityStockAB < 10 ? "bg-red-100 text-red-700" : cityStockAB < 20 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
              }`}>
                {cityStockAB < 10 ? "Kritis" : cityStockAB < 20 ? "Waspada" : "Aman"}
              </span>
            </div>
            <div className="my-3">
              <p className="text-3xl font-black text-grey-dark">
                {loading ? "..." : cityStockAB} <span className="text-xs font-normal text-grey-medium">Kantong</span>
              </p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
              <span>Porsi Pasokan:</span>
              <span className="font-bold text-grey-dark">
                {cityTotalStock > 0 ? Math.round((cityStockAB / cityTotalStock) * 100) : 0}%
              </span>
            </div>
          </div>

          {/* Total Golongan O */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                <h3 className="text-3xl font-black text-amber-600">O</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                cityStockO < 10 ? "bg-red-100 text-red-700" : cityStockO < 20 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
              }`}>
                {cityStockO < 10 ? "Kritis" : cityStockO < 20 ? "Waspada" : "Aman"}
              </span>
            </div>
            <div className="my-3">
              <p className="text-3xl font-black text-grey-dark">
                {loading ? "..." : cityStockO} <span className="text-xs font-normal text-grey-medium">Kantong</span>
              </p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
              <span>Porsi Pasokan:</span>
              <span className="font-bold text-grey-dark">
                {cityTotalStock > 0 ? Math.round((cityStockO / cityTotalStock) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Monitoring Stok Darah Per Rumah Sakit Se-Kota Padang */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-grey-dark">
              Monitoring Ketersediaan Darah Per Rumah Sakit
            </h2>
            <p className="text-xs text-grey-medium">
              Data stok fisik yang diperbarui langsung oleh Petugas Bank Darah masing-masing rumah sakit.
            </p>
          </div>

          <Link
            href="/admin/dashboard/gol-darah"
            className="text-xs font-bold text-primary hover:underline px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 self-start sm:self-auto"
          >
            + Daftarkan Faskes Baru
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-gray-50 text-grey-dark font-bold text-xs uppercase border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Nama Rumah Sakit</th>
                <th className="py-3 px-3 text-center">Gol. A</th>
                <th className="py-3 px-3 text-center">Gol. B</th>
                <th className="py-3 px-3 text-center">Gol. AB</th>
                <th className="py-3 px-3 text-center">Gol. O</th>
                <th className="py-3 px-4 text-center">Total Kantong</th>
                <th className="py-3 px-4 text-center">Status Pasokan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {hospitals.map((h) => {
                const totalHosp = (h.stock_a || 0) + (h.stock_b || 0) + (h.stock_ab || 0) + (h.stock_o || 0);
                const isCritical = totalHosp < 10 || h.stock_a === 0 || h.stock_b === 0 || h.stock_ab === 0 || h.stock_o === 0;

                return (
                  <tr key={h.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-grey-dark">{h.name}</p>
                      <p className="text-[11px] text-grey-medium">{h.address}</p>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold text-grey-dark">{h.stock_a}</td>
                    <td className="py-3.5 px-3 text-center font-bold text-grey-dark">{h.stock_b}</td>
                    <td className="py-3.5 px-3 text-center font-bold text-grey-dark">{h.stock_ab}</td>
                    <td className="py-3.5 px-3 text-center font-bold text-grey-dark">{h.stock_o}</td>
                    <td className="py-3.5 px-4 text-center font-extrabold text-primary text-sm">
                      {totalHosp}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {isCritical ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                          Perlu Pasokan
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                          Aman
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aktivitas Donasi Terbaru (Monitoring Only) */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-grey-dark">
              Aktivitas Donasi Terkini di Seluruh Faskes
            </h2>
            <p className="text-xs text-grey-medium">
              Verifikasi kehadiran pendonor dieksekusi langsung oleh petugas medis di UTD Rumah Sakit.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="Cari pendonor atau RS..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50/50 py-2 pl-4 pr-10 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary shadow-xs"
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                <path d="m21 21-4.3-4.3" strokeWidth={2} strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#cc2b3e] text-white font-semibold">
              <tr>
                <th className="px-4 py-3.5">Nama Pendonor</th>
                <th className="px-4 py-3.5">Rumah Sakit Tujuan</th>
                <th className="px-4 py-3.5 text-center">Tgl Pengajuan</th>
                <th className="px-4 py-3.5 text-center">Jadwal Donor</th>
                <th className="px-4 py-3.5 text-center">Status Verifikasi Faskes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDonations.slice(0, 10).map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-4 py-3.5 font-bold text-grey-dark">
                    {row.user?.name || "User #" + row.user_id}
                    <span className="block text-[11px] font-normal text-grey-medium">
                      Gol. {row.user?.blood_type || "-"} • {row.user?.phone || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-grey-dark font-medium">
                    {row.hospital?.name || "RS #" + row.hospital_id}
                  </td>
                  <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                    {formatIndonesianDate(row.created_at)}
                  </td>
                  <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                    {row.schedule_date || "Sesuai Jadwal"}
                  </td>
                  <td className="px-4 py-3.5 text-center whitespace-nowrap">
                    {row.status === "approved" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        Disetujui Faskes
                      </span>
                    ) : row.status === "rejected" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        Ditolak Faskes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        Menunggu Verifikasi Faskes
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
