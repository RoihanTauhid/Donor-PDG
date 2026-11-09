"use client";

import React, { useState, useEffect, useMemo } from "react";
import { formatIndonesianDate } from "@/utils/formatDate";

interface CityBookingItem {
  id: number;
  namaPasien: string;
  golonganDarah: string;
  tanggal: string;
  hospitalName: string;
  keterangan: string;
  status: "pending" | "ready" | "completed";
}

const initialCityBookings: CityBookingItem[] = [
  {
    id: 1,
    namaPasien: "Syahrul Gunawan Asri",
    golonganDarah: "A",
    tanggal: "2026-11-12",
    hospitalName: "RSUP Dr. M. Djamil",
    keterangan: "Operasi bedah ortopedi darurat",
    status: "pending",
  },
  {
    id: 2,
    namaPasien: "Budi Santoso",
    golonganDarah: "B",
    tanggal: "2026-11-13",
    hospitalName: "Semen Padang Hospital",
    keterangan: "Transfusi darah rutin penderita thalassemia",
    status: "ready",
  },
  {
    id: 3,
    namaPasien: "Andi Saputra",
    golonganDarah: "O",
    tanggal: "2026-11-10",
    hospitalName: "RSUD dr. Rasidin",
    keterangan: "Penanganan anemia gravis pasca melahirkan",
    status: "completed",
  },
  {
    id: 4,
    namaPasien: "Citra Kirana",
    golonganDarah: "AB",
    tanggal: "2026-11-09",
    hospitalName: "RSUP Dr. M. Djamil",
    keterangan: "Persiapan tindakan operasi caesar",
    status: "completed",
  },
];

export default function BookingDarahPage() {
  const [bookings, setBookings] = useState<CityBookingItem[]>(initialCityBookings);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<CityBookingItem | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const local = JSON.parse(localStorage.getItem("local_blood_bookings") || "[]");
        if (local && local.length > 0) {
          const formattedLocal: CityBookingItem[] = local.map((item: any, idx: number) => ({
            id: item.id || Date.now() + idx,
            namaPasien: item.namaPasien || "Pasien",
            golonganDarah: item.golonganDarah || "O",
            tanggal: item.tanggal,
            hospitalName: item.hospitalName || "RSUP Dr. M. Djamil",
            keterangan: item.keterangan || "Permintaan kantong darah pasien",
            status: "pending" as const,
          }));
          setBookings([...formattedLocal, ...initialCityBookings]);
        }
      } catch (err) {
        console.error("Gagal membaca booking lokal:", err);
      }
    }
  }, []);

  const filteredData = useMemo(() => {
    return bookings.filter((item) => {
      const matchStatus = filterStatus === "all" || item.status === filterStatus;
      const q = search.toLowerCase();
      const matchSearch =
        item.namaPasien.toLowerCase().includes(q) ||
        item.hospitalName.toLowerCase().includes(q) ||
        item.golonganDarah.toLowerCase().includes(q) ||
        item.keterangan.toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [bookings, filterStatus, search]);

  const getStatusBadge = (status: CityBookingItem["status"]) => {
    switch (status) {
      case "ready":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
            Siap Diambil di RS
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
            Selesai Diambil
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Sedang Diproses RS
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-grey-dark">MONITORING REKAPITULASI </span>
            <span className="text-primary">BOOKING DARAH</span>
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Pantau arus permohonan kantong darah dari masyarakat ke seluruh bank darah rumah sakit se-Kota Padang.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              placeholder="Cari nama pasien, RS tujuan, atau keterangan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50/50 py-2 pl-9 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary shadow-xs"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-grey-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                <path d="m21 21-4.3-4.3" strokeWidth={2} strokeLinecap="round" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "Semua Permintaan" },
              { id: "pending", label: "Sedang Diproses RS" },
              { id: "ready", label: "Siap Diambil" },
              { id: "completed", label: "Selesai" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  filterStatus === tab.id
                    ? "bg-primary text-white shadow-xs"
                    : "bg-gray-100 text-grey-dark hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[750px]">
            <thead className="bg-[#cc2b3e] text-white font-semibold">
              <tr>
                <th className="px-4 py-3.5">Nama Pasien</th>
                <th className="px-4 py-3.5 text-center">Gol. Darah</th>
                <th className="px-4 py-3.5">Rumah Sakit Tujuan</th>
                <th className="px-4 py-3.5 text-center">Tgl Kebutuhan</th>
                <th className="px-4 py-3.5">Kebutuhan Darah untuk Apa?</th>
                <th className="px-4 py-3.5 text-center">Status Faskes</th>
                <th className="px-4 py-3.5 text-right pr-6">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-grey-medium">
                    Tidak ada data booking darah ditemukan.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-grey-dark">{item.namaPasien}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-100 text-primary font-black text-xs">
                        {item.golonganDarah}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-grey-dark font-medium">{item.hospitalName}</td>
                    <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                      {formatIndonesianDate(item.tanggal)}
                    </td>
                    <td className="px-4 py-3.5 text-grey-dark max-w-xs truncate text-xs">
                      {item.keterangan}
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="px-4 py-3.5 text-right pr-6 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="text-xs font-bold text-primary hover:underline"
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

      {/* Modal Detail Booking */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="font-bold text-base text-grey-dark">Detail Permintaan Darah</h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Status Faskes:</span>
                <div>{getStatusBadge(selectedItem.status)}</div>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Nama Pasien:</span>
                <span className="font-bold text-grey-dark">{selectedItem.namaPasien}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Rumah Sakit:</span>
                <span className="font-semibold text-primary">{selectedItem.hospitalName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Golongan Darah:</span>
                <span className="font-extrabold text-primary text-base">{selectedItem.golonganDarah}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Tanggal Kebutuhan:</span>
                <span className="font-medium text-grey-dark">{formatIndonesianDate(selectedItem.tanggal)}</span>
              </div>
              <div className="py-1">
                <span className="text-grey-medium block mb-1">Kebutuhan Darah untuk Apa:</span>
                <p className="p-3 bg-gray-50 rounded-lg text-grey-dark text-xs leading-relaxed border border-gray-100">
                  {selectedItem.keterangan}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-lg"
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
