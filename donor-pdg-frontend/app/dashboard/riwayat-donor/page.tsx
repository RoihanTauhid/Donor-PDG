"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { donationService, DonationData } from "@/service/donationService";
import { API_BASE_URL } from "@/service/api";

export default function RiwayatDonorPage() {
  const [donations, setDonations] = useState<DonationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await donationService.getMyDonations();
      setDonations(data);
    } catch (err: any) {
      setError(err.message || "Gagal memuat riwayat donor");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const totalDonations = donations.length;
  const approvedDonations = donations.filter((d) => d.status === "approved").length;
  const pendingDonations = donations.filter((d) => d.status === "pending").length;
  const rejectedDonations = donations.filter((d) => d.status === "rejected").length;

  const getStatusBadge = (status: string) => {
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
    if (path.startsWith("http")) return path;
    const base = API_BASE_URL.replace("/api", "");
    return `${base}/${path.replace(/^\//, "")}`;
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight uppercase">
            <span className="text-grey-dark">Riwayat </span>
            <span className="text-primary">Pengajuan Donor</span>
          </h2>
          <p className="text-xs text-grey-medium mt-1">
            Pantau status verifikasi dan jadwal donor darah Anda di seluruh rumah sakit mitra.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchHistory}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 bg-white border border-grey-medium/30 rounded-lg text-grey-dark hover:bg-grey-light/30 transition-colors disabled:opacity-50"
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
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Ajukan Donor Baru</span>
          </Link>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-grey-medium font-medium">Total Pengajuan</p>
          <p className="text-2xl font-bold text-grey-dark mt-1">{totalDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-amber-600 font-medium">Menunggu Verifikasi</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{pendingDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-green-600 font-medium">Disetujui</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{approvedDonations}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-red-600 font-medium">Ditolak</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{rejectedDonations}</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchHistory} className="underline text-xs ml-4">
            Coba lagi
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white p-6 rounded-xl border border-grey-medium/20 animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="h-3 bg-gray-100 rounded w-1/2"></div>
              <div className="h-3 bg-gray-100 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && donations.length === 0 && (
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-12 text-center max-w-xl mx-auto shadow-xs space-y-5">
          <div className="w-20 h-20 bg-red-50 text-primary rounded-full flex items-center justify-center mx-auto">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-grey-dark">Belum Ada Riwayat Donor</h3>
            <p className="text-xs text-grey-medium mt-1 leading-relaxed max-w-md mx-auto">
              Anda belum pernah mengajukan permohonan donor darah. Mulai selamatkan sesama dengan mendonorkan darah Anda hari ini.
            </p>
          </div>
          <Link
            href="/dashboard/persyaratan"
            className="inline-flex items-center gap-2 bg-primary text-white text-xs font-semibold px-6 py-2.5 rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
          >
            <span>Daftar Donor Sekarang</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      )}

      {/* List Riwayat */}
      {!loading && donations.length > 0 && (
        <div className="space-y-4">
          {donations.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-grey-medium/20 shadow-xs hover:border-grey-medium/40 transition-all p-5 md:p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-grey-medium/10">
                <div className="flex items-start space-x-3.5">
                  <div className="w-11 h-11 rounded-lg bg-red-50 text-primary flex items-center justify-center flex-shrink-0">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-grey-dark">
                      {item.hospital?.name || `Rumah Sakit ID #${item.hospital_id}`}
                    </h3>
                    <p className="text-xs text-grey-medium mt-0.5">
                      {item.hospital?.address || "Kota Padang, Sumatera Barat"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(item.status)}
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4 text-xs">
                <div>
                  <p className="text-grey-medium font-medium">Jadwal Donor Pilihan</p>
                  <p className="font-semibold text-grey-dark mt-0.5 flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>
                      {item.schedule_date || "-"}
                      {item.schedule_time ? ` (${item.schedule_time})` : ""}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-grey-medium font-medium">Tanggal Pengajuan</p>
                  <p className="font-semibold text-grey-dark mt-0.5">
                    {formatDate(item.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-grey-medium font-medium">Surat Rujukan</p>
                  {item.referral_letter ? (
                    <button
                      onClick={() => setPreviewImage(getFileUrl(item.referral_letter))}
                      className="mt-0.5 inline-flex items-center gap-1.5 text-primary hover:underline font-semibold"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      <span>Lihat Dokumen</span>
                    </button>
                  ) : (
                    <p className="text-grey-medium italic mt-0.5">Tidak melampirkan</p>
                  )}
                </div>
              </div>

              {/* Status Note */}
              <div className="mt-4 pt-3 border-t border-grey-medium/10 text-[11px] text-grey-medium">
                {item.status === "approved" && (
                  <p className="text-green-700 bg-green-50 p-2.5 rounded-lg border border-green-200">
                    🎉 <strong>Pengajuan Disetujui!</strong> Silakan hadir ke {item.hospital?.name || "Rumah Sakit"} pada jadwal <strong>{item.schedule_date}</strong> jam <strong>{item.schedule_time}</strong>. Bawa identitas diri (KTP/SIM).
                  </p>
                )}
                {item.status === "pending" && (
                  <p className="text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                    ⏳ <strong>Sedang Diverifikasi:</strong> Permohonan Anda sedang dalam peninjauan oleh petugas Rumah Sakit / PMI terkait. Mohon cek berkala.
                  </p>
                )}
                {item.status === "rejected" && (
                  <p className="text-red-700 bg-red-50 p-2.5 rounded-lg border border-red-200">
                    ❌ <strong>Pengajuan Belum Disetujui:</strong> Mohon maaf, kuota donor atau kondisi persyaratan belum terpenuhi saat ini. Anda dapat mencoba mengajukan jadwal lain.
                  </p>
                )}
              </div>
            </div>
          ))}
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
              <h3 className="font-bold text-base text-grey-dark">Lampiran Surat Rujukan</h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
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
                Buka / Download di Tab Baru ↗
              </a>
              <button
                onClick={() => setPreviewImage(null)}
                className="bg-grey-dark text-white text-xs px-4 py-2 rounded-lg hover:bg-black font-medium"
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
