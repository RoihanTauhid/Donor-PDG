"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { articleService, ArticleData } from "@/service/articleService";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

export default function PermintaanPostinganPage() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [search, setSearch] = useState("");

  // Modal Review / Detail
  const [previewArticle, setPreviewArticle] = useState<ArticleData | null>(null);

  // Modal Tolak
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Modal Hapus
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const list = await articleService.getAllAdminArticles();
      setArticles(list);
    } catch (e) {
      console.error("Gagal memuat permintaan postingan:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  // Filter khusus untuk artikel yang diajukan oleh Rumah Sakit
  const hospitalArticles = useMemo(() => {
    return articles.filter((a) => a.author_role === "hospital");
  }, [articles]);

  const counts = useMemo(() => {
    return {
      pending: hospitalArticles.filter((a) => a.status === "pending").length,
      approved: hospitalArticles.filter((a) => a.status === "approved").length,
      rejected: hospitalArticles.filter((a) => a.status === "rejected").length,
    };
  }, [hospitalArticles]);

  const filteredArticles = useMemo(() => {
    return hospitalArticles.filter((a) => {
      const matchTab = a.status === activeTab;
      const q = search.toLowerCase();
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q) ||
        (a.category && a.category.toLowerCase().includes(q));
      return matchTab && matchSearch;
    });
  }, [hospitalArticles, activeTab, search]);

  const handleApprove = async (id: number) => {
    try {
      await articleService.approveArticle(id);
      setArticles((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: "approved", approved_at: new Date().toISOString() } : a
        )
      );
      if (previewArticle && previewArticle.id === id) {
        setPreviewArticle(null);
      }
      alert(
        "✅ Permintaan Postingan Berhasil Disetujui!\n\nArtikel ini sekarang telah masuk ke menu 'Artikel' dan otomatis terbit di Landing Page serta Berita User."
      );
    } catch (e) {
      console.error("Gagal menyetujui artikel:", e);
      alert("Gagal menyetujui postingan.");
    }
  };

  const handleOpenReject = (id: number) => {
    setRejectingId(id);
    setRejectReason("");
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (rejectingId !== null) {
      try {
        await articleService.rejectArticle(rejectingId, rejectReason);
        setArticles((prev) =>
          prev.map((a) =>
            a.id === rejectingId
              ? { ...a, status: "rejected", rejection_reason: rejectReason }
              : a
          )
        );
        if (previewArticle && previewArticle.id === rejectingId) {
          setPreviewArticle(null);
        }
        setIsRejectModalOpen(false);
        setRejectingId(null);
        alert("Pengajuan artikel berhasil ditolak dengan catatan untuk pihak Rumah Sakit.");
      } catch (e) {
        console.error("Gagal menolak artikel:", e);
        alert("Gagal menolak artikel.");
      }
    }
  };

  const handleDelete = (id: number) => {
    setSelectedId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedId !== null) {
      await articleService.deleteArticle(selectedId, true);
      setArticles((prev) => prev.filter((a) => a.id !== selectedId));
      setIsDeleteModalOpen(false);
      setSelectedId(null);
    }
  };

  return (
    <>
      <TableCard
        titlePrimary="VERIFIKASI PERMINTAAN"
        titleSecondary="POSTINGAN RUMAH SAKIT"
        onSearch={(val) => setSearch(val)}
        searchPlaceholder="Cari judul artikel atau nama RS..."
        actionButton={
          <Link
            href="/admin/dashboard/artikel"
            className="flex items-center space-x-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl font-bold text-xs transition-colors shadow-xs"
          >
            <span>Buka Menu Artikel Aktif</span>
            <span>→</span>
          </Link>
        }
      >
        {/* PENJELASAN ALUR KERJA */}
        <div className="mb-6 p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-950 flex items-start gap-3 shadow-2xs">
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-base shrink-0">
            ℹ️
          </div>
          <div className="leading-relaxed">
            <p className="font-bold text-sm text-blue-900">
              Pusat Moderasi & Persetujuan Artikel Faskes
            </p>
            <p className="mt-0.5 text-blue-900/90">
              Semua artikel yang diajukan oleh pihak Rumah Sakit akan masuk ke menu ini dengan status{" "}
              <strong>Menunggu Persetujuan</strong>. Setelah Anda menyetujui pengajuan di sini, artikel akan{" "}
              <strong>otomatis berpindah ke menu Artikel</strong>, serta langsung tampil di{" "}
              <strong>Landing Page</strong> dan <strong>Menu Berita Pengguna</strong>.
            </p>
          </div>
        </div>

        {/* TAB FILTER STATUS */}
        <div className="flex flex-wrap items-center gap-2 mb-6 border-b border-gray-100 pb-3">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "pending"
                ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                : "bg-gray-100 text-grey-dark hover:bg-gray-200"
            }`}
          >
            <span>⏳ Menunggu Persetujuan</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                activeTab === "pending" ? "bg-white text-amber-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {counts.pending}
            </span>
            {counts.pending > 0 && activeTab !== "pending" && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("approved")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "approved"
                ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                : "bg-gray-100 text-grey-dark hover:bg-gray-200"
            }`}
          >
            <span>✅ Riwayat Disetujui</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                activeTab === "approved" ? "bg-white text-emerald-700" : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {counts.approved}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("rejected")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "rejected"
                ? "bg-red-600 text-white shadow-sm shadow-red-600/30"
                : "bg-gray-100 text-grey-dark hover:bg-gray-200"
            }`}
          >
            <span>❌ Riwayat Ditolak</span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                activeTab === "rejected" ? "bg-white text-red-700" : "bg-red-100 text-red-800"
              }`}
            >
              {counts.rejected}
            </span>
          </button>
        </div>

        {/* DAFTAR PERMINTAAN POSTINGAN */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-grey-medium font-bold mt-3">Memuat permohonan postingan...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-gray-50/50 rounded-2xl border border-gray-100 p-6">
            <div className="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto text-2xl font-bold">
              {activeTab === "pending" ? "🎉" : "📋"}
            </div>
            <h3 className="text-sm font-bold text-grey-dark mt-3">
              {activeTab === "pending"
                ? "Tidak Ada Permintaan Postingan Baru"
                : "Tidak Ada Data pada Kategori Ini"}
            </h3>
            <p className="text-xs text-grey-medium mt-1 max-w-md mx-auto">
              {activeTab === "pending"
                ? "Semua artikel dari Rumah Sakit telah ditinjau dan disetujui. Anda dapat melihat artikel aktif di menu Artikel."
                : "Belum ada riwayat postingan pada filter ini."}
            </p>
          </div>
        ) : (
          <MobileCarousel
            key={`${activeTab}-${search}-${filteredArticles.length}`}
            desktopGridClass="md:grid-cols-2 lg:grid-cols-3 md:gap-6"
            itemCount={filteredArticles.length}
          >
            {filteredArticles.map((article) => {
              const isPending = article.status === "pending";
              const isApproved = article.status === "approved";
              const isRejected = article.status === "rejected";
              const cardWidthClass =
                filteredArticles.length > 1
                  ? "shrink-0 w-[86%] sm:w-[70%] md:w-auto snap-center"
                  : "w-full md:w-auto";

              return (
                <div
                  key={article.id}
                  className={`${cardWidthClass} border rounded-2xl overflow-hidden hover:shadow-lg transition-all relative group flex flex-col bg-white ${
                    isPending
                      ? "border-amber-300 ring-2 ring-amber-100 shadow-xs"
                      : "border-gray-200"
                  }`}
                >
                  {/* GAMBAR & BADGE */}
                  <div className="h-44 bg-gray-100 relative overflow-hidden">
                    <Image
                      src={articleService.getImageUrl(article.image)}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* BADGE RS */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white shadow-xs">
                        🏥 {article.author_name}
                      </span>
                    </div>

                    {/* STATUS PILL */}
                    <div className="absolute top-3 right-3">
                      {isPending && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-xs flex items-center gap-1 animate-pulse">
                          <span>⏳</span>
                          <span>Menunggu Persetujuan</span>
                        </span>
                      )}
                      {isApproved && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                          <span>✅</span>
                          <span>Disetujui</span>
                        </span>
                      )}
                      {isRejected && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-600 text-white shadow-xs flex items-center gap-1">
                          <span>❌</span>
                          <span>Ditolak</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* KONTEN */}
                  <div className="p-4 sm:p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-primary uppercase tracking-wider mb-1">
                        <span>{article.category}</span>
                        <span className="text-gray-400 font-medium normal-case">
                          {article.created_at
                            ? new Date(article.created_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : ""}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-grey-dark leading-snug line-clamp-2">
                        {article.title}
                      </h3>

                      <p className="text-xs text-grey-medium mt-1.5 line-clamp-3 leading-relaxed">
                        {article.summary || article.content}
                      </p>

                      {isRejected && article.rejection_reason && (
                        <div className="mt-2.5 p-2 rounded-lg bg-red-50 border border-red-200 text-[10px] text-red-900">
                          <strong>Catatan Penolakan:</strong> {article.rejection_reason}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      {/* ACTION BUTTONS */}
                      {isPending ? (
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => setPreviewArticle(article)}
                            className="w-full bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>👁️</span>
                            <span>Tinjau Konten Lengkap</span>
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleApprove(article.id)}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>✓</span>
                              <span>Setujui Postingan</span>
                            </button>
                            <button
                              onClick={() => handleOpenReject(article.id)}
                              className="px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <span>✕</span>
                              <span>Tolak</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <button
                            onClick={() => setPreviewArticle(article)}
                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            Lihat Detail
                          </button>
                          <button
                            onClick={() => handleDelete(article.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                            title="Hapus"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </MobileCarousel>
        )}
      </TableCard>

      {/* MODAL TINJAU ARTIKEL */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-700">
                  {previewArticle.category}
                </span>
                {previewArticle.status === "pending" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                    ⏳ Menunggu Persetujuan
                  </span>
                )}
                {previewArticle.status === "approved" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                    ✅ Disetujui
                  </span>
                )}
              </div>
              <button
                onClick={() => setPreviewArticle(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-grey-dark leading-tight">
                {previewArticle.title}
              </h2>

              <div className="flex items-center gap-2 text-xs text-grey-medium">
                <span>
                  Diajukan oleh: <strong className="text-grey-dark">{previewArticle.author_name}</strong>
                </span>
                <span>•</span>
                <span>
                  {previewArticle.created_at
                    ? new Date(previewArticle.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Baru saja"}
                </span>
              </div>

              {previewArticle.image && (
                <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-gray-100 my-4 shadow-xs">
                  <Image
                    src={articleService.getImageUrl(previewArticle.image)}
                    alt={previewArticle.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 672px"
                  />
                </div>
              )}

              <div className="prose prose-sm max-w-none text-grey-dark text-xs sm:text-sm leading-relaxed whitespace-pre-line pt-2">
                {previewArticle.content}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
              {previewArticle.status === "pending" ? (
                <div className="flex items-center gap-2.5 w-full">
                  <button
                    onClick={() => handleApprove(previewArticle.id)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                  >
                    ✓ Setujui Postingan Ini (Tampilkan di Menu Artikel)
                  </button>
                  <button
                    onClick={() => {
                      const id = previewArticle.id;
                      setPreviewArticle(null);
                      handleOpenReject(id);
                    }}
                    className="px-5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl transition shadow-xs cursor-pointer"
                  >
                    Tolak
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setPreviewArticle(null)}
                  className="ml-auto px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs transition cursor-pointer"
                >
                  Tutup
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL TOLAK ARTIKEL DENGAN ALASAN */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-base font-bold text-grey-dark">Tolak Postingan Rumah Sakit</h3>
            <p className="text-xs text-grey-medium mt-1">
              Berikan catatan perbaikan kepada pihak Rumah Sakit mengapa artikel ini ditolak.
            </p>

            <textarea
              rows={4}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Harap lengkapi sumber informasi medis atau sesuaikan judul postingan..."
              className="w-full mt-3 rounded-xl border border-gray-200 p-3 text-xs text-grey-dark outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
            ></textarea>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                onClick={() => {
                  setIsRejectModalOpen(false);
                  setRejectingId(null);
                }}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-grey-dark hover:bg-gray-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Konfirmasi Penolakan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRM DELETE */}
      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Hapus Permintaan Postingan ini?"
        subtitle="Data yang dihapus tidak dapat dipulihkan kembali."
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
