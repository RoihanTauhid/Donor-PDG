"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { hospitalService } from "@/service/hospitalService";
import { API_BASE_URL } from "@/service/api";

export default function HospitalDonationsPage() {
  const [donations, setDonations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchDonations = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await hospitalService.getHospitalDonations();
      setDonations(data);
    } catch (err: any) {
      setError(err.message || "Gagal memuat permohonan donor");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleApprove = async (id: number) => {
    setProcessingId(id);
    setFeedbackMsg(null);
    try {
      await hospitalService.approveDonation(id);
      setFeedbackMsg({
        type: "success",
        text: "Permohonan donor berhasil disetujui! Stok darah otomatis bertambah.",
      });
      fetchDonations();
    } catch (err: any) {
      setFeedbackMsg({
        type: "error",
        text: err.message || "Gagal menyetujui permohonan donor",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menolak permohonan donor ini?")) return;
    setProcessingId(id);
    setFeedbackMsg(null);
    try {
      await hospitalService.rejectDonation(id);
      setFeedbackMsg({
        type: "success",
        text: "Permohonan donor telah ditolak.",
      });
      fetchDonations();
    } catch (err: any) {
      setFeedbackMsg({
        type: "error",
        text: err.message || "Gagal menolak permohonan donor",
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getFileUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const base = API_BASE_URL.replace("/api", "");
    return `${base}/${path.replace(/^\//, "")}`;
  };

  const filtered = donations.filter((item) => {
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    const name = item.user?.name || "";
    const email = item.user?.email || "";
    const matchSearch =
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-grey-dark uppercase tracking-tight">
            Permohonan <span className="text-primary">Donor Darah Masuk</span>
          </h2>
          <p className="text-xs text-grey-medium mt-1">
            Verifikasi pendaftaran calon pendonor dan periksa kelayakan surat rujukan.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/hospital/riwayat-permohonan"
            className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-white border border-grey-medium/30 rounded-lg text-grey-dark hover:bg-grey-light/30 transition-colors"
          >
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Arsip Riwayat</span>
          </Link>

          <button
            onClick={fetchDonations}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 bg-white border border-grey-medium/30 rounded-lg text-grey-dark hover:bg-grey-light/30 transition-colors disabled:opacity-50"
          >
            <svg className={`w-4 h-4 text-primary ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center justify-between shadow-xs ${
            feedbackMsg.type === "success"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button onClick={() => setFeedbackMsg(null)} className="font-bold ml-2">✕</button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {[
            { id: "all", label: "Semua Permohonan" },
            { id: "pending", label: "Menunggu (Pending)" },
            { id: "approved", label: "Disetujui" },
            { id: "rejected", label: "Ditolak" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                filterStatus === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-gray-100 text-grey-dark hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Cari nama pendonor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs border border-gray-300 rounded-xl px-3.5 py-2 focus:ring-2 focus:ring-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Table of Donations */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-grey-medium animate-pulse">
            Memuat permohonan donor darah...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-grey-medium">
            Tidak ada data permohonan donor yang sesuai dengan filter.
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-gray-100">
              {filtered.map((item) => (
                <div key={`mob-${item.id}`} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-grey-dark truncate">{item.user?.name || "Pendonor"}</span>
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-extrabold text-[11px] shrink-0">
                          {item.user?.blood_type || "-"}
                        </span>
                      </div>
                      <p className="text-[11px] text-grey-medium truncate mt-0.5">{item.user?.email || "-"} • {item.user?.phone || "-"}</p>
                    </div>
                    <div className="shrink-0">
                      {item.status === "approved" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                          Disetujui
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                          Pending
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                          Ditolak
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs">
                    <div>
                      <span className="text-[10px] text-grey-medium block">Jadwal Donor</span>
                      <span className="font-semibold text-grey-dark">{item.schedule_date || "-"}</span>{" "}
                      <span className="text-primary font-bold">({item.schedule_time || "-"})</span>
                    </div>
                    {item.referral_letter ? (
                      <button
                        onClick={() => setPreviewImage(getFileUrl(item.referral_letter))}
                        className="inline-flex items-center gap-1 text-primary font-bold text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-red-200"
                      >
                        <span>Lihat Surat</span>
                      </button>
                    ) : (
                      <span className="text-gray-400 italic text-[11px]">Tanpa Rujukan</span>
                    )}
                  </div>

                  {item.status === "pending" && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleApprove(item.id)}
                        disabled={processingId === item.id}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-xl text-xs transition-colors shadow-2xs disabled:opacity-50"
                      >
                        {processingId === item.id ? "..." : "Setujui Donor"}
                      </button>
                      <button
                        onClick={() => handleReject(item.id)}
                        disabled={processingId === item.id}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold py-2 rounded-xl text-xs transition-colors disabled:opacity-50"
                      >
                        Tolak
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-grey-medium uppercase text-[11px] font-bold border-b border-gray-100">
                <tr>
                  <th className="py-3.5 px-4">Calon Pendonor</th>
                  <th className="py-3.5 px-4">Gol. Darah</th>
                  <th className="py-3.5 px-4">Jadwal Donor</th>
                  <th className="py-3.5 px-4">Surat Rujukan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/50">
                    <td className="py-4 px-4 font-bold text-grey-dark">
                      {item.user?.name || "Pendonor"}
                      <span className="block text-[11px] font-normal text-grey-medium">{item.user?.email || "-"}</span>
                      <span className="block text-[11px] font-normal text-grey-medium">{item.user?.phone || "-"}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded bg-red-100 text-red-700 font-extrabold text-xs">
                        {item.user?.blood_type || "-"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-grey-dark">
                      <span className="font-semibold block">{item.schedule_date || "-"}</span>
                      <span className="text-primary text-[11px] font-medium">{item.schedule_time || "-"}</span>
                    </td>
                    <td className="py-4 px-4">
                      {item.referral_letter ? (
                        <button
                          onClick={() => setPreviewImage(getFileUrl(item.referral_letter))}
                          className="inline-flex items-center gap-1.5 text-primary hover:underline font-bold text-[11px] bg-red-50 px-2.5 py-1 rounded-md border border-red-100"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Lihat Surat</span>
                        </button>
                      ) : (
                        <span className="text-gray-400 italic text-[11px]">Tanpa Rujukan</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      {item.status === "approved" && (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                          Disetujui
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                          Pending
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                          Ditolak
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {item.status === "pending" ? (
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleApprove(item.id)}
                            disabled={processingId === item.id}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors shadow-2xs disabled:opacity-50"
                          >
                            {processingId === item.id ? "..." : "Setujui"}
                          </button>
                          <button
                            onClick={() => handleReject(item.id)}
                            disabled={processingId === item.id}
                            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold px-3 py-1.5 rounded-lg text-xs transition-colors disabled:opacity-50"
                          >
                            Tolak
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-[11px]">Selesai</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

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
              <h3 className="font-bold text-base text-grey-dark">Lampiran Surat Rujukan Calon Pendonor</h3>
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
                Buka di Tab Baru ↗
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
