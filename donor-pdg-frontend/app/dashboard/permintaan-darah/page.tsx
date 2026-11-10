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
  rumahSakit?: string;
  status?: "pending" | "ready" | "completed";
}

const mockBloodRequests: BloodBookingHistory[] = [
  {
    id: 101,
    namaPasien: "Keluarga Roihan",
    golonganDarah: "O",
    tanggal: "2026-11-10",
    rumahSakit: "RSUP Dr. M. Djamil",
    keterangan: "Operasi caesar darurat di RSUP Dr. M. Djamil",
    status: "ready",
  },
  {
    id: 102,
    namaPasien: "Ahmad Fauzan",
    golonganDarah: "A",
    tanggal: "2026-11-05",
    rumahSakit: "RS Semen Padang",
    keterangan: "Transfusi rutin anemia kronis di RS Semen Padang",
    status: "completed",
  },
  {
    id: 103,
    namaPasien: "Siti Rahmawati",
    golonganDarah: "B",
    tanggal: "2026-11-13",
    rumahSakit: "RSUP Dr. M. Djamil",
    keterangan: "Tindakan bedah ortopedi fraktur tulang panggul",
    status: "pending",
  },
  {
    id: 104,
    namaPasien: "Budi Pratama",
    golonganDarah: "AB",
    tanggal: "2026-11-14",
    rumahSakit: "RSUD dr. Rasidin",
    keterangan: "Transfusi trombosit dan PRC darurat",
    status: "pending",
  },
];

export default function PermintaanDarahPage() {
  const [requestList, setRequestList] = useState<BloodBookingHistory[]>([]);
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
          rumahSakit: item.hospitalName || item.rumahSakit || "Rumah Sakit",
          keterangan: item.keterangan || "Permintaan kantong darah transfusi",
          status: (item.status || "pending") as any,
        }));

        setRequestList([...formattedLocal, ...mockBloodRequests]);
      } catch (err) {
        console.error("Gagal membaca daftar permintaan darah:", err);
        setRequestList(mockBloodRequests);
      }
    }
  }, []);

  const filteredRequests = requestList.filter((item) => {
    const matchSearch =
      item.namaPasien.toLowerCase().includes(search.toLowerCase()) ||
      item.keterangan.toLowerCase().includes(search.toLowerCase()) ||
      item.golonganDarah.toLowerCase().includes(search.toLowerCase()) ||
      (item.rumahSakit && item.rumahSakit.toLowerCase().includes(search.toLowerCase()));

    const matchBlood =
      selectedBloodType === "all" ||
      item.golonganDarah === selectedBloodType ||
      (selectedBloodType.length <= 2 && item.golonganDarah.startsWith(selectedBloodType));
    return matchSearch && matchBlood;
  });

  const total = requestList.length;
  const pendingCount = requestList.filter((i) => i.status === "pending" || !i.status).length;
  const readyCount = requestList.filter((i) => i.status === "ready").length;
  const completedCount = requestList.filter((i) => i.status === "completed").length;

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
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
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
            <span className="text-grey-dark">PERMINTAAN </span>
            <span className="text-primary">DARAH</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Daftar permohonan dan kebutuhan kantong darah pasien di rumah sakit se-Kota Padang.
          </p>
        </div>

        <Link
          href="/dashboard/booking-darah"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Ajukan Permintaan Darah</span>
        </Link>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-grey-medium mb-1">Total Permintaan</p>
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
            placeholder="Cari nama pasien, rumah sakit, kebutuhan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-grey-medium/30 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        {/* Blood Type Filter Tabs (8 Subtypes) */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-grey-medium mr-1 hidden lg:inline">Filter:</span>
          {["all", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedBloodType(type)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedBloodType === type
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-grey-dark border border-grey-medium/30 hover:border-primary"
              }`}
            >
              {type === "all" ? "Semua Golongan" : type}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Card List */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-primary text-white">
                <th className="py-3.5 px-4 font-semibold">Nama Pasien</th>
                <th className="py-3.5 px-4 font-semibold text-center">Golongan Darah</th>
                <th className="py-3.5 px-4 font-semibold">Rumah Sakit</th>
                <th className="py-3.5 px-4 font-semibold">Tanggal Kebutuhan</th>
                <th className="py-3.5 px-4 font-semibold">Keterangan</th>
                <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                <th className="py-3.5 px-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-grey-medium/10">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-grey-medium">
                    <p className="font-semibold">Belum ada data permintaan darah yang cocok.</p>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((item) => (
                  <tr key={item.id} className="hover:bg-grey-light/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-grey-dark whitespace-nowrap">
                      {item.namaPasien}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-50 text-primary border border-primary/20">
                        {item.golonganDarah}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-grey-dark whitespace-nowrap text-xs">
                      {item.rumahSakit || "RSUP Dr. M. Djamil"}
                    </td>
                    <td className="py-3.5 px-4 text-grey-dark whitespace-nowrap">
                      {formatIndonesianDate(item.tanggal)}
                    </td>
                    <td className="py-3.5 px-4 text-grey-medium max-w-xs truncate">
                      {item.keterangan}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedDetail(item)}
                        className="text-primary hover:text-primary/80 font-semibold text-xs px-2.5 py-1 rounded-md hover:bg-red-50 transition-colors"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-grey-medium/20 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-grey-medium/20">
              <h3 className="text-lg font-bold text-grey-dark">Detail Permintaan Darah</h3>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-grey-medium hover:text-grey-dark p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Nama Pasien:</span>
                <span className="font-bold text-grey-dark">{selectedDetail.namaPasien}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Golongan Darah:</span>
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-red-50 text-primary border border-primary/20">
                  {selectedDetail.golonganDarah}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Rumah Sakit:</span>
                <span className="font-semibold text-grey-dark">{selectedDetail.rumahSakit || "RSUP Dr. M. Djamil"}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Tanggal Kebutuhan:</span>
                <span className="font-semibold text-grey-dark">{formatIndonesianDate(selectedDetail.tanggal)}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Status Permintaan:</span>
                <div>{getStatusBadge(selectedDetail.status)}</div>
              </div>
              <div className="pt-2">
                <p className="text-grey-medium mb-1 font-semibold">Keperluan / Keterangan Medis:</p>
                <div className="p-3 bg-grey-light/30 rounded-xl text-grey-dark leading-relaxed">
                  {selectedDetail.keterangan}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-grey-medium/20 flex gap-3">
              <button
                onClick={() => setSelectedDetail(null)}
                className="flex-1 py-2.5 rounded-xl border border-grey-medium/30 font-semibold text-grey-dark hover:bg-grey-light/40 transition-colors text-xs sm:text-sm"
              >
                Tutup
              </button>
              <a
                href={`https://wa.me/6281234567890?text=Halo%20saya%20ingin%20menanyakan%20perkembangan%20permintaan%20darah%20untuk%20pasien%20${encodeURIComponent(selectedDetail.namaPasien)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs sm:text-sm"
              >
                <span>Hubungi Faskes</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

