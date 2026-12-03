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
  const loadDashboardData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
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
      if (!silent) setError(err.message || "Gagal memuat data dashboard admin");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData(false);

    const onFocus = () => loadDashboardData(true);
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => loadDashboardData(true), 15000);

    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, []);

  // Filter pencarian aktivitas donasi
  const filteredDonations = donations.filter((d) => {
    const userName = d.user?.name || "";
    const hospitalName = d.hospital?.name || "";
    const q = search.toLowerCase();
    return userName.toLowerCase().includes(q) || hospitalName.toLowerCase().includes(q);
  });

  // Hitung total stok darah se-Kota Padang (8 Subtipe Rhesus)
  const cityStockAPos = hospitals.reduce((acc, h) => acc + (h.stock_a_pos ?? h.stock_a ?? 0), 0);
  const cityStockANeg = hospitals.reduce((acc, h) => acc + (h.stock_a_neg ?? 0), 0);
  const cityStockBPos = hospitals.reduce((acc, h) => acc + (h.stock_b_pos ?? h.stock_b ?? 0), 0);
  const cityStockBNeg = hospitals.reduce((acc, h) => acc + (h.stock_b_neg ?? 0), 0);
  const cityStockABPos = hospitals.reduce((acc, h) => acc + (h.stock_ab_pos ?? h.stock_ab ?? 0), 0);
  const cityStockABNeg = hospitals.reduce((acc, h) => acc + (h.stock_ab_neg ?? 0), 0);
  const cityStockOPos = hospitals.reduce((acc, h) => acc + (h.stock_o_pos ?? h.stock_o ?? 0), 0);
  const cityStockONeg = hospitals.reduce((acc, h) => acc + (h.stock_o_neg ?? 0), 0);

  const cityStockA = cityStockAPos + cityStockANeg;
  const cityStockB = cityStockBPos + cityStockBNeg;
  const cityStockAB = cityStockABPos + cityStockABNeg;
  const cityStockO = cityStockOPos + cityStockONeg;
  const cityTotalStock = cityStockA + cityStockB + cityStockAB + cityStockO;

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
            <span className="text-grey-dark">PANEL </span>
            <span className="text-primary">SUPER ADMIN (PMI / DINKES)</span>
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Pusat pemantauan stok darah, evaluasi faskes resmi, dan koordinasi donasi se-Kota Padang.
          </p>
        </div>

        <button
          onClick={() => loadDashboardData(false)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-grey-dark bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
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

      {/* Pending User Verification Notice Banner */}
      {stats && (stats.pending_users ?? 0) > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-amber-900">
                Ada {stats.pending_users} calon pendonor baru menunggu validasi KTP & persetujuan akun
              </p>
              <p className="text-[11px] text-amber-700">
                Pemeriksaan data KTP dan NIK diperlukan sebelum pengguna dapat mengakses fitur pendonoran darah.
              </p>
            </div>
          </div>
          <Link
            href="/admin/dashboard/verifikasi-user"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 whitespace-nowrap"
          >
            Validasi Sekarang →
          </Link>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {/* Total Stok Kota */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-[#8c1723] p-4 sm:p-6 text-white shadow-md flex flex-col justify-between">
          <p className="text-[10px] sm:text-xs font-semibold text-white/80 uppercase leading-tight">Total Stok Darah Kota</p>
          <h2 className="text-2xl sm:text-4xl font-extrabold my-1.5 sm:my-2">
            {loading ? "..." : cityTotalStock} <span className="text-xs sm:text-sm font-normal text-white/80">Kantong</span>
          </h2>
          <p className="text-[10px] sm:text-[11px] text-white/75 leading-snug">Tersedia di seluruh faskes rekanan</p>
        </div>

        {/* Total Faskes */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <p className="text-[10px] sm:text-xs font-semibold text-grey-medium uppercase leading-tight">Rumah Sakit Rekanan</p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-grey-dark my-1.5 sm:my-2">
            {loading ? "..." : stats?.total_hospitals ?? hospitals.length}
          </h2>
          <Link href="/admin/dashboard/gol-darah" className="text-[11px] sm:text-xs font-bold text-primary hover:underline leading-snug">
            Kelola Faskes Terdaftar →
          </Link>
        </div>

        {/* Pendonor Terdaftar & Verifikasi */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <p className="text-[10px] sm:text-xs font-semibold text-grey-medium uppercase leading-tight">Pendonor Terdaftar</p>
            {(stats?.pending_users ?? 0) > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                {stats?.pending_users} Menunggu
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-grey-dark my-1.5 sm:my-2">
            {loading ? "..." : stats?.total_users ?? 0}
          </h2>
          <Link href="/admin/dashboard/verifikasi-user" className="text-[11px] sm:text-xs font-bold text-primary hover:underline leading-snug">
            Verifikasi Calon Pendonor →
          </Link>
        </div>

        {/* Total Pengajuan */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-4 sm:p-6 shadow-xs flex flex-col justify-between">
          <p className="text-[10px] sm:text-xs font-semibold text-grey-medium uppercase leading-tight">Total Pengajuan Donor</p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-grey-dark my-1.5 sm:my-2">
            {loading ? "..." : stats?.total_donations ?? donations.length}
          </h2>
          <p className="text-[11px] sm:text-xs text-amber-600 font-semibold leading-snug">
            {stats?.pending_donations ?? 0} Menunggu Verifikasi RS
          </p>
        </div>
      </div>

      {/* Total Stok Darah Kota Per Golongan Darah (8 Subtipe Rhesus) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h2 className="text-lg font-bold text-grey-dark">
              Total Stok Darah Se-Kota Padang (8 Subtipe Rhesus)
            </h2>
            <p className="text-xs text-grey-medium">
              Agregat ketersediaan kantong darah dari seluruh rumah sakit rekanan di Kota Padang untuk tipe Rh+ dan Rh-.
            </p>
          </div>
          <span className="text-xs font-bold text-primary bg-red-50 border border-red-200 px-3 py-1 rounded-full self-start sm:self-auto">
            Total Kota: {loading ? "..." : cityTotalStock} Kantong
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
          {[
            { type: "A+", base: "A", rhesus: "+", count: cityStockAPos, color: "text-red-600", isRare: false },
            { type: "A-", base: "A", rhesus: "-", count: cityStockANeg, color: "text-red-700", isRare: true },
            { type: "B+", base: "B", rhesus: "+", count: cityStockBPos, color: "text-blue-600", isRare: false },
            { type: "B-", base: "B", rhesus: "-", count: cityStockBNeg, color: "text-blue-700", isRare: true },
            { type: "AB+", base: "AB", rhesus: "+", count: cityStockABPos, color: "text-purple-600", isRare: false },
            { type: "AB-", base: "AB", rhesus: "-", count: cityStockABNeg, color: "text-purple-700", isRare: true },
            { type: "O+", base: "O", rhesus: "+", count: cityStockOPos, color: "text-amber-600", isRare: false },
            { type: "O-", base: "O", rhesus: "-", count: cityStockONeg, color: "text-amber-700", isRare: true },
          ].map((item) => {
            const isKosong = item.count === 0;
            const isKritis = item.count > 0 && item.count < 10;
            const isWaspada = item.count >= 10 && item.count < 20;
            const percentage = cityTotalStock > 0 ? Math.round((item.count / cityTotalStock) * 100) : 0;

            return (
              <div
                key={item.type}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
              >
                {item.isRare && (
                  <span className="absolute top-2 right-2 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    Rh- Langka
                  </span>
                )}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Golongan</span>
                    <h3 className={`text-3xl font-black ${item.color}`}>{item.type}</h3>
                    <span className="text-[10px] text-grey-medium font-medium">
                      {item.rhesus === "+" ? "Rhesus Positif" : "Rhesus Negatif"}
                    </span>
                  </div>
                  {!item.isRare && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isKosong
                          ? "bg-red-100 text-red-700"
                          : isKritis
                          ? "bg-red-100 text-red-700"
                          : isWaspada
                          ? "bg-amber-100 text-amber-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {isKosong ? "Kosong" : isKritis ? "Kritis" : isWaspada ? "Waspada" : "Aman"}
                    </span>
                  )}
                </div>

                <div className="my-3">
                  <p className="text-3xl font-black text-grey-dark">
                    {loading ? "..." : item.count}{" "}
                    <span className="text-xs font-normal text-grey-medium">Kantong</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
                  <span>Porsi Kota:</span>
                  <span className="font-bold text-grey-dark">{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Monitoring Stok Darah Per Rumah Sakit Se-Kota Padang */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-grey-dark">
              Monitoring Ketersediaan Darah Per Rumah Sakit (8 Subtipe)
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
                <th className="py-3 px-3 text-center">Gol. A (Rh+ / Rh-)</th>
                <th className="py-3 px-3 text-center">Gol. B (Rh+ / Rh-)</th>
                <th className="py-3 px-3 text-center">Gol. AB (Rh+ / Rh-)</th>
                <th className="py-3 px-3 text-center">Gol. O (Rh+ / Rh-)</th>
                <th className="py-3 px-4 text-center">Total Kantong</th>
                <th className="py-3 px-4 text-center">Status Pasokan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {hospitals.map((h) => {
                const aPos = h.stock_a_pos ?? h.stock_a ?? 0;
                const aNeg = h.stock_a_neg ?? 0;
                const bPos = h.stock_b_pos ?? h.stock_b ?? 0;
                const bNeg = h.stock_b_neg ?? 0;
                const abPos = h.stock_ab_pos ?? h.stock_ab ?? 0;
                const abNeg = h.stock_ab_neg ?? 0;
                const oPos = h.stock_o_pos ?? h.stock_o ?? 0;
                const oNeg = h.stock_o_neg ?? 0;

                const totalHosp = aPos + aNeg + bPos + bNeg + abPos + abNeg + oPos + oNeg;
                const isCritical = totalHosp < 10 || (aPos + aNeg) === 0 || (bPos + bNeg) === 0 || (abPos + abNeg) === 0 || (oPos + oNeg) === 0;

                return (
                  <tr key={h.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-grey-dark">{h.name}</p>
                      <p className="text-[11px] text-grey-medium">{h.address}</p>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-grey-dark">{aPos}</span>
                      <span className="text-[11px] text-gray-400 mx-1">/</span>
                      <span className="font-semibold text-red-600 text-xs">{aNeg}</span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-grey-dark">{bPos}</span>
                      <span className="text-[11px] text-gray-400 mx-1">/</span>
                      <span className="font-semibold text-blue-600 text-xs">{bNeg}</span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-grey-dark">{abPos}</span>
                      <span className="text-[11px] text-gray-400 mx-1">/</span>
                      <span className="font-semibold text-purple-600 text-xs">{abNeg}</span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-grey-dark">{oPos}</span>
                      <span className="text-[11px] text-gray-400 mx-1">/</span>
                      <span className="font-semibold text-amber-600 text-xs">{oNeg}</span>
                    </td>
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
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200 p-4 sm:p-6 space-y-4">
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
