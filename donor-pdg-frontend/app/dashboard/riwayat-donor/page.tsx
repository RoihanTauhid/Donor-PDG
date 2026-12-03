"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { donationService, DonationData } from "@/service/donationService";
import { authService, UserProfile } from "@/service/authService";
import { API_BASE_URL } from "@/service/api";
import { formatIndonesianDate } from "@/utils/formatDate";

export default function RiwayatDonorPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [donations, setDonations] = useState<DonationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedDetail, setSelectedDetail] = useState<DonationData | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const [profileRes, donationsRes] = await Promise.allSettled([
        authService.getProfile(),
        donationService.getMyDonations(),
      ]);

      if (profileRes.status === "fulfilled" && profileRes.value) {
        setProfile(profileRes.value);
      }

      if (donationsRes.status === "fulfilled" && donationsRes.value) {
        setDonations(donationsRes.value);
      } else {
        setDonations([]);
      }
    } catch (err: any) {
      console.error("Gagal memuat riwayat donor:", err);
      setError(err.message || "Gagal memuat riwayat donor darah");
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const totalDonations = donations.length;
  const pendingDonations = donations.filter((d) => d.status === "pending" || !d.status).length;
  const approvedDonations = donations.filter((d) => d.status === "approved").length;
  const rejectedDonations = donations.filter((d) => d.status === "rejected").length;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Disetujui
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Menunggu Verifikasi
          </span>
        );
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const getFileUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    const base = API_BASE_URL.replace(/\/api$/, "");
    return `${base}/${path.replace(/^\//, "")}`;
  };

  const filteredDonations = donations.filter((item) => {
    const hospitalName = item.hospital?.name || "";
    const scheduleDate = item.schedule_date || "";
    const scheduleTime = item.schedule_time || "";
    const statusText =
      item.status === "approved"
        ? "disetujui"
        : item.status === "rejected"
        ? "ditolak"
        : "menunggu diproses pending";

    const matchSearch =
      hospitalName.toLowerCase().includes(search.toLowerCase()) ||
      scheduleDate.toLowerCase().includes(search.toLowerCase()) ||
      scheduleTime.toLowerCase().includes(search.toLowerCase()) ||
      statusText.includes(search.toLowerCase());

    const matchStatus = selectedStatus === "all" || item.status === selectedStatus;

    return matchSearch && matchStatus;
  });

  return (
    <div className="w-full max-w-6xl mx-auto sm:px-4 pb-12">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-1">
            <span className="text-grey-dark">RIWAYAT </span>
            <span className="text-primary">DONOR SAYA</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Pantau status verifikasi, jadwal donor darah, dan surat rujukan Anda di faskes mitra resmi Kota Padang.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={fetchHistory}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 bg-white border border-grey-medium/30 rounded-xl text-grey-dark hover:bg-grey-light/30 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <svg
              className={`w-4 h-4 text-primary ${loading ? "animate-spin" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>Muat Ulang</span>
          </button>

          <Link
            href="/dashboard/persyaratan"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Ajukan Donor Baru</span>
          </Link>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-grey-medium mb-1 font-medium">Total Pengajuan Donor</p>
          <p className="text-2xl font-black text-grey-dark">{loading ? "..." : totalDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-xs bg-amber-50/20">
          <p className="text-xs text-amber-700 mb-1 font-medium">Menunggu Verifikasi</p>
          <p className="text-2xl font-black text-amber-600">{loading ? "..." : pendingDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200/80 shadow-xs bg-green-50/20">
          <p className="text-xs text-green-700 mb-1 font-medium">Disetujui Faskes</p>
          <p className="text-2xl font-black text-green-600">{loading ? "..." : approvedDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-200/80 shadow-xs bg-red-50/20">
          <p className="text-xs text-red-700 mb-1 font-medium">Belum Disetujui</p>
          <p className="text-2xl font-black text-red-600">{loading ? "..." : rejectedDonations}</p>
        </div>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-center justify-between mb-6">
          <span>{error}</span>
          <button onClick={fetchHistory} className="underline text-xs ml-4 cursor-pointer">
            Coba lagi
          </button>
        </div>
      )}

      {/* Search & Status Filter Bar */}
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
            placeholder="Cari rumah sakit atau tanggal donor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-grey-medium/30 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-grey-medium mr-1 hidden lg:inline">Status:</span>
          {[
            { key: "all", label: "Semua" },
            { key: "pending", label: "Menunggu" },
            { key: "approved", label: "Disetujui" },
            { key: "rejected", label: "Ditolak" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedStatus(tab.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedStatus === tab.key
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-grey-dark border border-grey-medium/30 hover:border-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Empty State */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-grey-medium">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs sm:text-sm">Memuat data riwayat donor Anda...</p>
          </div>
        ) : filteredDonations.length === 0 ? (
          <div className="py-16 px-4 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-grey-dark mb-1">Belum Ada Riwayat Donor</h3>
            <p className="text-xs sm:text-sm text-grey-medium leading-relaxed mb-6">
              {search || selectedStatus !== "all"
                ? "Tidak ada pengajuan donor darah yang sesuai dengan filter pencarian Anda."
                : "Anda belum pernah mengajukan permohonan donor darah. Mulai selamatkan sesama dengan mendonorkan darah Anda hari ini."}
            </p>
            <Link
              href="/dashboard/persyaratan"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Daftar Donor Sekarang</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-grey-medium/15">
              {filteredDonations.map((item) => (
                <div key={`mob-${item.id}`} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-primary font-bold">🏥</span>
                        <h4 className="text-sm font-bold text-grey-dark truncate">
                          {item.hospital?.name || `Rumah Sakit #${item.hospital_id}`}
                        </h4>
                      </div>
                      <p className="text-[11px] text-grey-medium line-clamp-1 mt-0.5">
                        {item.hospital?.address || "Padang, Sumatera Barat"}
                      </p>
                    </div>
                    <div className="shrink-0">{getStatusBadge(item.status)}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100 text-xs">
                    <div>
                      <span className="text-[10px] text-grey-medium block">Jadwal Donor</span>
                      <span className="font-bold text-grey-dark block">{item.schedule_date || "-"}</span>
                      {item.schedule_time && (
                        <span className="text-[10px] text-primary font-bold">{item.schedule_time}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-[10px] text-grey-medium block">Tgl Pengajuan</span>
                      <span className="font-semibold text-grey-dark">{formatDate(item.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {item.referral_letter ? (
                      <button
                        onClick={() => setPreviewImage(getFileUrl(item.referral_letter))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-green-50 text-green-700 border border-green-200 cursor-pointer"
                      >
                        <span>✓ Surat Rujukan</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-400 italic">Tanpa Lampiran</span>
                    )}

                    <button
                      onClick={() => setSelectedDetail(item)}
                      className="text-primary font-bold text-xs px-3.5 py-1.5 rounded-lg border border-primary/25 bg-red-50/40 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Lihat Detail →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-primary text-white">
                  <th className="py-3.5 px-4 font-semibold">Rumah Sakit Tujuan</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Jadwal Donor Pilihan</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Tanggal Pengajuan</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Surat Rujukan</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-grey-medium/10">
                {filteredDonations.map((item) => (
                  <tr key={item.id} className="hover:bg-grey-light/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-grey-dark whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-primary font-bold">🏥</span>
                        <div>
                          <div className="text-sm font-bold text-grey-dark">
                            {item.hospital?.name || `Rumah Sakit #${item.hospital_id}`}
                          </div>
                          <div className="text-[11px] text-grey-medium font-normal line-clamp-1">
                            {item.hospital?.address || "Padang, Sumatera Barat"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="font-bold text-grey-dark text-xs">
                        {item.schedule_date || "-"}
                      </div>
                      {item.schedule_time && (
                        <span className="inline-block text-[10px] text-primary font-bold bg-red-50 px-2 py-0.5 rounded mt-0.5 border border-red-100">
                          {item.schedule_time}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap text-xs text-grey-medium">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {item.referral_letter ? (
                        <button
                          onClick={() => setPreviewImage(getFileUrl(item.referral_letter))}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors cursor-pointer"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>✓ Terlampir</span>
                        </button>
                      ) : (
                        <span className="text-gray-400 italic text-[11px]">Tanpa Lampiran</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedDetail(item)}
                        className="text-primary hover:text-primary/80 font-bold text-xs px-3 py-1.5 rounded-lg border border-primary/20 hover:bg-red-50 transition-colors cursor-pointer shadow-2xs"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-grey-medium/20 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-grey-medium/20">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-red-50 text-primary flex items-center justify-center font-bold">
                  🩸
                </div>
                <h3 className="text-base sm:text-lg font-bold text-grey-dark">Detail Pengajuan Donor Darah</h3>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-grey-medium hover:text-grey-dark p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Nama Pendonor:</span>
                <span className="font-bold text-grey-dark">{profile?.name || selectedDetail.user?.name || "Pendonor"}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Golongan Darah:</span>
                <span className="font-black text-xs px-2.5 py-0.5 rounded-full bg-red-50 text-primary border border-primary/20">
                  {profile?.blood_type || selectedDetail.user?.blood_type || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Rumah Sakit Tujuan:</span>
                <span className="font-bold text-primary text-right max-w-xs">
                  {selectedDetail.hospital?.name || `Rumah Sakit #${selectedDetail.hospital_id}`}
                </span>
              </div>
              {selectedDetail.hospital?.address && (
                <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                  <span className="text-grey-medium">Alamat RS:</span>
                  <span className="text-grey-dark text-right max-w-xs">{selectedDetail.hospital.address}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Jadwal Donor Pilihan:</span>
                <span className="font-bold text-grey-dark text-right">
                  {selectedDetail.schedule_date || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Sesi Jam Pelayanan:</span>
                <span className="font-bold text-primary">
                  {selectedDetail.schedule_time || selectedDetail.hospital?.operational_hours || "08:00 - 20:00 WIB"}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Tanggal Pengajuan:</span>
                <span className="font-semibold text-grey-dark">{formatDate(selectedDetail.created_at)}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Status Pengajuan:</span>
                <div>{getStatusBadge(selectedDetail.status)}</div>
              </div>

              {/* Status Note / Instruksi Kehadiran */}
              <div className="pt-2">
                <p className="text-grey-medium mb-1 font-semibold">Petunjuk Kehadiran & Status:</p>
                {selectedDetail.status === "approved" && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-xs leading-relaxed space-y-1">
                    <p className="font-bold">🎉 Pengajuan Donor Disetujui!</p>
                    <p>
                      Silakan datang ke Unit Transfusi Darah (UTD) <strong>{selectedDetail.hospital?.name}</strong> pada jadwal{" "}
                      <strong>{selectedDetail.schedule_date}</strong> jam <strong>{selectedDetail.schedule_time}</strong>.
                    </p>
                    <p className="text-[11px] text-green-700">
                      ⚠️ Harap membawa identitas resmi (KTP/SIM), tidur cukup minimal 5 jam, dan pastikan sudah sarapan/makan sebelum donor.
                    </p>
                  </div>
                )}
                {selectedDetail.status === "pending" && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs leading-relaxed space-y-1">
                    <p className="font-bold">⏳ Sedang Dalam Peninjauan Faskes</p>
                    <p>
                      Jadwal dan formulir pendaftaran Anda sedang diverifikasi oleh petugas UTD faskes. Silakan pantau status permohonan secara berkala di halaman ini.
                    </p>
                  </div>
                )}
                {selectedDetail.status === "rejected" && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs leading-relaxed space-y-1">
                    <p className="font-bold">❌ Pengajuan Belum Dapat Disetujui</p>
                    <p>
                      Mohon maaf, kuota atau kondisi donor di faskes untuk tanggal tersebut belum dapat dipenuhi saat ini. Anda dapat mendaftar kembali di jadwal lain.
                    </p>
                  </div>
                )}
              </div>

              {/* Lampiran Surat Rujukan */}
              {selectedDetail.referral_letter && (
                <div className="pt-2">
                  <p className="text-grey-medium mb-1 font-semibold">Lampiran Surat Rujukan:</p>
                  <button
                    onClick={() => setPreviewImage(getFileUrl(selectedDetail.referral_letter))}
                    className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline bg-red-50 px-3 py-2 rounded-xl border border-red-100 cursor-pointer"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>Buka Pratinjau Surat Rujukan ↗</span>
                  </button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-grey-medium/20 flex gap-3">
              <button
                onClick={() => setSelectedDetail(null)}
                className="flex-1 py-2.5 rounded-xl border border-grey-medium/30 font-semibold text-grey-dark hover:bg-grey-light/40 transition-colors text-xs sm:text-sm cursor-pointer"
              >
                Tutup
              </button>
              {selectedDetail.hospital?.phone && (
                selectedDetail.hospital.phone.replace(/\D/g, "").startsWith("08") ? (
                  <a
                    href={`https://wa.me/${selectedDetail.hospital.phone.replace(/^0/, "62").replace(/\D/g, "")}?text=Halo%20${encodeURIComponent(selectedDetail.hospital?.name || "Faskes")}%2C%20saya%20ingin%20mengonfirmasi%20jadwal%20donor%20darah%20saya%20pada%20tanggal%20${encodeURIComponent(selectedDetail.schedule_date || "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs sm:text-sm shadow-xs"
                  >
                    <span>Chat UTD (WA)</span>
                  </a>
                ) : (
                  <a
                    href={`tel:${selectedDetail.hospital.phone.replace(/[^0-9+]/g, "")}`}
                    className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs sm:text-sm shadow-xs"
                  >
                    <span>Hubungi Faskes ({selectedDetail.hospital.phone})</span>
                  </a>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Referral Letter Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="font-bold text-base text-grey-dark">Lampiran Surat Rujukan Donor</h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="my-4 max-h-[70vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-xl p-2">
              {previewImage.endsWith(".pdf") ? (
                <iframe src={previewImage} className="w-full h-[60vh] rounded-lg" title="PDF Preview" />
              ) : (
                <img
                  src={previewImage}
                  alt="Surat Rujukan"
                  className="max-h-[60vh] w-auto object-contain rounded-lg shadow-sm"
                />
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href={previewImage}
                target="_blank"
                rel="noreferrer"
                download
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              >
                Buka / Download Dokumen di Tab Baru ↗
              </a>
              <button
                onClick={() => setPreviewImage(null)}
                className="bg-grey-dark text-white text-xs px-4 py-2 rounded-lg hover:bg-black font-medium cursor-pointer"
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
