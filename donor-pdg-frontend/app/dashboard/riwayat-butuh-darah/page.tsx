"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatIndonesianDate } from "@/utils/formatDate";

interface BloodBookingHistory {
  id: number;
  namaPasien: string;
  golonganDarah: string;
  tanggal: string;
  keterangan: string;
  status?: "pending" | "ready" | "completed";
}

const mockUserRequests: BloodBookingHistory[] = [
  {
    id: 101,
    namaPasien: "Keluarga Roihan",
    golonganDarah: "O",
    tanggal: "2026-11-10",
    keterangan: "Operasi caesar darurat di RSUP Dr. M. Djamil",
    status: "ready",
  },
  {
    id: 102,
    namaPasien: "Ahmad Fauzan",
    golonganDarah: "A",
    tanggal: "2026-11-05",
    keterangan: "Transfusi rutin anemia kronis di RS Semen Padang",
    status: "completed",
  },
];

export default function RiwayatButuhDarahPage() {
  const [historyList, setHistoryList] = useState<BloodBookingHistory[]>([]);
  const [search, setSearch] = useState("");
  const [selectedBloodType, setSelectedBloodType] = useState("all");
  const [selectedDetail, setSelectedDetail] = useState<BloodBookingHistory | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const local = JSON.parse(localStorage.getItem("local_blood_bookings") || "[]");
        const formattedLocal: BloodBookingHistory[] = local.map((item: any, idx: number) => ({
          id: item.id || Date.now() + idx,
          namaPasien: item.namaPasien || "Nama Pasien",
          golonganDarah: item.golonganDarah || "O",
          tanggal: item.tanggal,
          keterangan: item.keterangan || "Permintaan kantong darah transfusi",
          status: "pending" as const,
        }));

        setHistoryList([...formattedLocal, ...mockUserRequests]);
      } catch (err) {
        console.error("Gagal membaca riwayat booking darah:", err);
        setHistoryList(mockUserRequests);
      }
    }
  }, []);

  const filteredHistory = historyList.filter((item) => {
    const matchSearch =
      item.namaPasien.toLowerCase().includes(search.toLowerCase()) ||
      item.keterangan.toLowerCase().includes(search.toLowerCase()) ||
      item.golonganDarah.toLowerCase().includes(search.toLowerCase());

    const matchBlood = selectedBloodType === "all" || item.golonganDarah === selectedBloodType;
    return matchSearch && matchBlood;
  });

  const total = historyList.length;
  const pendingCount = historyList.filter((i) => i.status === "pending" || !i.status).length;
  const readyCount = historyList.filter((i) => i.status === "ready").length;
  const completedCount = historyList.filter((i) => i.status === "completed").length;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "ready":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Siap Diambil
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Selesai
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            Sedang Diproses
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-1">
            <span className="text-grey-dark">RIWAYAT </span>
            <span className="text-primary">BUTUH & BOOKING DARAH</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Daftar permohonan dan booking kantong darah yang pernah Anda ajukan ke rumah sakit.
          </p>
        </div>

        <Link
          href="/dashboard/booking-darah"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Buat Booking Baru</span>
        </Link>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-grey-medium mb-1">Total Permohonan</p>
          <p className="text-2xl font-black text-grey-dark">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-xs bg-amber-50/20">
          <p className="text-xs text-amber-700 mb-1">Sedang Diproses</p>
          <p className="text-2xl font-black text-amber-600">{pendingCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-xs bg-blue-50/20">
          <p className="text-xs text-blue-700 mb-1">Siap Diambil</p>
          <p className="text-2xl font-black text-blue-600">{readyCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200/80 shadow-xs bg-green-50/20">
          <p className="text-xs text-green-700 mb-1">Selesai</p>
          <p className="text-2xl font-black text-green-600">{completedCount}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-6">
        <div className="relative w-full sm:max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-grey-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" strokeWidth={2} />
              <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Cari nama pasien, kebutuhan, dll..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-grey-medium/30 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs font-semibold text-grey-medium whitespace-nowrap mr-1">Gol. Darah:</span>
          {["all", "A", "B", "AB", "O"].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedBloodType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                selectedBloodType === type
                  ? "bg-primary text-white"
                  : "bg-white border border-gray-200 text-grey-dark hover:border-gray-300"
              }`}
            >
              {type === "all" ? "Semua" : type}
            </button>
          ))}
        </div>
      </div>

      {/* Table / List View */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white rounded-xl border border-grey-medium/20 p-12 text-center my-6">
          <div className="w-16 h-16 mx-auto mb-4 text-grey-medium/40">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="font-bold text-grey-dark text-base mb-1">Belum Ada Riwayat Butuh Darah</h3>
          <p className="text-xs text-grey-medium mb-4">
            Anda belum pernah mengajukan kebutuhan atau booking kantong darah.
          </p>
          <Link
            href="/dashboard/booking-darah"
            className="inline-flex items-center gap-2 bg-primary text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Formulir Booking Darah
          </Link>
        </div>
      ) : (
        <div className="w-full overflow-hidden rounded-xl shadow-xs border border-grey-medium/20 bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#cc2b3e] text-white">
                <th className="py-3.5 px-4 sm:px-6 font-semibold">Nama Pasien</th>
                <th className="py-3.5 px-4 font-semibold text-center">Gol. Darah</th>
                <th className="py-3.5 px-4 sm:px-6 font-semibold">Tanggal Kebutuhan</th>
                <th className="py-3.5 px-4 sm:px-6 font-semibold hidden md:table-cell">Kebutuhan Darah untuk Apa?</th>
                <th className="py-3.5 px-4 sm:px-6 font-semibold text-center">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right pr-4 sm:pr-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-grey-medium/10">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="py-4 px-4 sm:px-6 font-bold text-grey-dark whitespace-nowrap">
                    {item.namaPasien}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-primary font-black text-xs">
                      {item.golonganDarah}
                    </span>
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-grey-dark whitespace-nowrap font-medium">
                    {formatIndonesianDate(item.tanggal)}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-grey-dark hidden md:table-cell max-w-xs truncate text-xs">
                    {item.keterangan}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-center whitespace-nowrap">
                    {getStatusBadge(item.status)}
                  </td>
                  <td className="py-4 px-4 text-right pr-4 sm:pr-6 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedDetail(item)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Lihat Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detail Booking */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h3 className="font-bold text-base text-grey-dark">Detail Booking Darah</h3>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="text-grey-medium">Status:</span>
                <div>{getStatusBadge(selectedDetail.status)}</div>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="text-grey-medium">Nama Pasien:</span>
                <span className="font-semibold text-grey-dark">{selectedDetail.namaPasien}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="text-grey-medium">Golongan Darah:</span>
                <span className="font-bold text-primary text-base">{selectedDetail.golonganDarah}</span>
              </div>

              <div className="flex justify-between items-center py-1 border-b border-gray-50">
                <span className="text-grey-medium">Tanggal Kebutuhan / Penjemputan:</span>
                <span className="font-medium text-grey-dark">{formatIndonesianDate(selectedDetail.tanggal)}</span>
              </div>

              <div className="py-1">
                <span className="text-grey-medium block mb-1">Kebutuhan Darah untuk Apa?</span>
                <p className="p-3 bg-gray-50 rounded-lg text-grey-dark text-xs leading-relaxed border border-gray-100">
                  {selectedDetail.keterangan}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedDetail(null)}
                className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-lg transition-colors"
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

