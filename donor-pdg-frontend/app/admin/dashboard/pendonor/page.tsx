"use client";

import React, { useState, useEffect, useMemo } from "react";
import { donationService, DonationData } from "@/service/donationService";
import { formatIndonesianDate } from "@/utils/formatDate";
import { API_BASE_URL } from "@/service/api";

export default function PendonorPage() {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [donations, setDonations] = useState<DonationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReferralUrl, setSelectedReferralUrl] = useState<string | null>(null);

  const loadDonations = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError("");
      const data = await donationService.getAllDonations();
      setDonations(data);
    } catch (err: any) {
      if (!silent) setError(err.message || "Gagal memuat data pendonor");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadDonations(false);
    const onFocus = () => loadDonations(true);
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => loadDonations(true), 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, []);

  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      const matchStatus = filterStatus === "all" || item.status === filterStatus;
      const query = search.toLowerCase();
      const matchSearch =
        (item.user?.name || "").toLowerCase().includes(query) ||
        (item.user?.phone || "").toLowerCase().includes(query) ||
        (item.hospital?.name || "").toLowerCase().includes(query) ||
        (item.user?.blood_type || "").toLowerCase().includes(query);

      return matchStatus && matchSearch;
    });
  }, [donations, filterStatus, search]);

  const totalAll = donations.length;
  const totalApproved = donations.filter((d) => d.status === "approved").length;
  const totalPending = donations.filter((d) => d.status === "pending").length;
  const totalRejected = donations.filter((d) => d.status === "rejected").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Disetujui oleh Faskes
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Ditolak Faskes
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            Menunggu Verifikasi Faskes
          </span>
        );
    }
  };

  const getReferralFullUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const baseUrl = API_BASE_URL.replace(/\/api$/, "");
    return `${baseUrl}/${path.replace(/^\//, "")}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title & Info Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-grey-dark">MONITORING DATA </span>
            <span className="text-primary">PENDONOR DARAH</span>
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Data pemantauan partisipasi donor darah seluruh faskes Kota Padang (Verifikasi fisik dilakukan langsung oleh UTD Rumah Sakit terkait).
          </p>
        </div>

        <button
          onClick={() => loadDonations(false)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-grey-dark bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
        >
          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-xs text-grey-medium mb-1">Total Pendaftaran</p>
          <p className="text-2xl font-black text-grey-dark">{totalAll}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <p className="text-xs text-amber-700 mb-1">Menunggu Faskes</p>
          <p className="text-2xl font-black text-amber-600">{totalPending}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200 bg-green-50/20 shadow-xs">
          <p className="text-xs text-green-700 mb-1">Disetujui / Selesai</p>
          <p className="text-2xl font-black text-green-600">{totalApproved}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-200 bg-red-50/20 shadow-xs">
          <p className="text-xs text-red-700 mb-1">Dibatalkan / Ditolak</p>
          <p className="text-2xl font-black text-red-600">{totalRejected}</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              placeholder="Cari nama pendonor, no telp, atau RS tujuan..."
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

          {/* Filter Status Tabs */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "Semua" },
              { id: "pending", label: "Menunggu Faskes" },
              { id: "approved", label: "Disetujui" },
              { id: "rejected", label: "Ditolak" },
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

      {/* Error alert */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center">
          {error}
        </div>
      )}

      {/* Table Section */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
          <p className="mt-3 text-sm text-grey-dark">Memuat data monitoring pendonor...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[750px]">
              <thead className="bg-[#cc2b3e] text-white font-semibold">
                <tr>
                  <th className="px-4 py-3.5">Nama Pendonor</th>
                  <th className="px-4 py-3.5 text-center">Gol. Darah</th>
                  <th className="px-4 py-3.5">Rumah Sakit Tujuan</th>
                  <th className="px-4 py-3.5 text-center">Tgl Pendaftaran</th>
                  <th className="px-4 py-3.5 text-center">Jadwal Donor</th>
                  <th className="px-4 py-3.5 text-center">Status Faskes</th>
                  <th className="px-4 py-3.5 text-center">Surat Rujukan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDonations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-grey-medium">
                      Tidak ada data pendonor yang sesuai dengan kriteria filter.
                    </td>
                  </tr>
                ) : (
                  filteredDonations.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-grey-dark">{item.user?.name || "User #" + item.user_id}</p>
                        <p className="text-[11px] text-grey-medium">{item.user?.phone || item.user?.email || "-"}</p>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-red-100 text-primary font-black text-xs">
                          {item.user?.blood_type || "-"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-grey-dark">
                        {item.hospital?.name || "RS #" + item.hospital_id}
                      </td>
                      <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                        {formatIndonesianDate(item.created_at)}
                      </td>
                      <td className="px-4 py-3.5 text-center text-grey-dark whitespace-nowrap">
                        <p className="font-medium">{item.schedule_date || "Sesuai Jadwal"}</p>
                        {item.schedule_time && (
                          <p className="text-[11px] text-grey-medium">{item.schedule_time}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {item.referral_letter ? (
                          <button
                            onClick={() => setSelectedReferralUrl(getReferralFullUrl(item.referral_letter))}
                            className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline bg-red-50 px-2 py-1 rounded"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <span>Lihat Surat</span>
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400">Reguler</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Preview Surat Rujukan */}
      {selectedReferralUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="font-bold text-base text-grey-dark">Surat Rujukan Pendonor</h3>
              <button
                onClick={() => setSelectedReferralUrl(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-lg border border-gray-200">
              <img
                src={selectedReferralUrl}
                alt="Surat Rujukan"
                className="w-full object-contain"
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setSelectedReferralUrl(null)}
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
