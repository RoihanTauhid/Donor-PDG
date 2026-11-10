"use client";

import React, { useState, useEffect, useMemo } from "react";
import { bookingService, BloodBookingData } from "@/service/bookingService";
import { API_BASE_URL } from "@/service/api";
import { formatIndonesianDate } from "@/utils/formatDate";

interface CityBookingItem {
  id: number;
  namaPasien: string;
  golonganDarah: string;
  jumlahKantong?: number;
  tanggal: string;
  pickupTime?: string;
  hospitalName: string;
  hospitalAddress?: string;
  keterangan: string;
  status: "pending" | "ready" | "completed" | "rejected";
  referralLetter?: string | null;
  telepon?: string;
}

export default function BookingDarahPage() {
  const [bookings, setBookings] = useState<CityBookingItem[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<CityBookingItem | null>(null);

  const getFileUrl = (path?: string | null) => {
    if (!path) return null;
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    const baseUrl = API_BASE_URL.replace(/\/api$/, "");
    return `${baseUrl}/${path.replace(/^\//, "")}`;
  };

  const loadBookings = async () => {
    try {
      const data: BloodBookingData[] = await bookingService.getAllBookings();
      const mapped: CityBookingItem[] = data.map((item) => ({
        id: item.id,
        namaPasien: item.patient_name,
        golonganDarah: item.blood_type,
        jumlahKantong: item.quantity,
        tanggal: item.pickup_date || item.created_at,
        pickupTime: item.pickup_time || "",
        hospitalName: item.hospital?.name || "Rumah Sakit",
        hospitalAddress: item.hospital?.address || "",
        keterangan: item.medical_history || "Permintaan kantong darah pasien",
        status: item.status,
        referralLetter: getFileUrl(item.referral_letter),
        telepon: item.phone || "",
      }));
      setBookings(mapped);
    } catch (err) {
      console.error("Gagal memuat pemesanan darah admin:", err);
    }
  };

  useEffect(() => {
    loadBookings();
    const onFocus = () => loadBookings();
    window.addEventListener("focus", onFocus);
    const interval = setInterval(loadBookings, 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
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
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            Ditolak RS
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

        <button
          onClick={loadBookings}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-grey-dark bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
        >
          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh Data</span>
        </button>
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
                <th className="px-4 py-3.5 text-center">Jumlah</th>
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
                  <td colSpan={8} className="py-10 text-center text-sm text-grey-medium">
                    Tidak ada data booking darah ditemukan.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-grey-dark">
                      {item.namaPasien}
                      {item.telepon && (
                        <span className="block text-[11px] font-normal text-grey-medium">{item.telepon}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-red-100 text-primary font-black text-xs">
                        {item.golonganDarah}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-grey-dark">
                      {item.jumlahKantong || 1} Ktg
                    </td>
                    <td className="px-4 py-3.5 text-grey-dark font-medium">{item.hospitalName}</td>
                    <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                      {formatIndonesianDate(item.tanggal)}
                      {item.pickupTime && (
                        <span className="block text-[10px] text-primary">{item.pickupTime}</span>
                      )}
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
              {selectedItem.telepon && (
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-grey-medium">Kontak Pemohon:</span>
                  <span className="font-medium text-grey-dark">{selectedItem.telepon}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Rumah Sakit Tujuan:</span>
                <span className="font-semibold text-primary">{selectedItem.hospitalName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Golongan Darah & Jumlah:</span>
                <span className="font-extrabold text-primary text-base">
                  {selectedItem.golonganDarah} ({selectedItem.jumlahKantong || 1} Kantong)
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-grey-medium">Tanggal & Waktu:</span>
                <span className="font-medium text-grey-dark">
                  {formatIndonesianDate(selectedItem.tanggal)} {selectedItem.pickupTime ? `(${selectedItem.pickupTime})` : ""}
                </span>
              </div>
              <div className="py-1">
                <span className="text-grey-medium block mb-1">Kebutuhan Darah untuk Apa:</span>
                <p className="p-3 bg-gray-50 rounded-lg text-grey-dark text-xs leading-relaxed border border-gray-100">
                  {selectedItem.keterangan}
                </p>
              </div>

              {selectedItem.referralLetter && (
                <div className="pt-2">
                  <span className="text-grey-medium block mb-1">Dokumen Surat Rujukan:</span>
                  <a
                    href={selectedItem.referralLetter}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline bg-red-50 px-3 py-1.5 rounded-lg border border-red-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>Buka Pratinjau Surat Rujukan Dokter</span>
                  </a>
                </div>
              )}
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
