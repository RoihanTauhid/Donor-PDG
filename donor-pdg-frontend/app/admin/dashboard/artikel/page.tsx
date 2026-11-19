"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { articleService, ArticleData } from "@/service/articleService";

export default function AdminArtikelPage() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [view, setView] = useState<"list" | "form">("list");
  const [search, setSearch] = useState("");

  // Modal Detail / Preview
  const [previewArticle, setPreviewArticle] = useState<ArticleData | null>(null);

  // Modal Tolak Artikel
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Modal Hapus Artikel
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Form states untuk Admin Tambah Artikel Baru
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Edukasi Donor");
  const [newAuthor, setNewAuthor] = useState("Admin PMI / Dinkes");
  const [newSummary, setNewSummary] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const list = await articleService.getAllAdminArticles();
      setArticles(list);
    } catch (e) {
      console.error("Gagal memuat artikel admin:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const counts = useMemo(() => {
    return {
      all: articles.length,
      pending: articles.filter((a) => a.status === "pending").length,
      approved: articles.filter((a) => a.status === "approved").length,
      rejected: articles.filter((a) => a.status === "rejected").length,
    };
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchTab = activeTab === "all" || a.status === activeTab;
      const q = search.toLowerCase();
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q) ||
        (a.category && a.category.toLowerCase().includes(q));
      return matchTab && matchSearch;
    });
  }, [articles, activeTab, search]);

  const handleApprove = async (id: number) => {
    try {
      await articleService.approveArticle(id);
      setArticles((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, status: "approved", approved_at: new Date().toISOString() } : a
        )
      );
      if (previewArticle && previewArticle.id === id) {
        setPreviewArticle((prev) => (prev ? { ...prev, status: "approved" } : null));
      }
      alert("✅ Artikel berhasil disetujui! Artikel kini otomatis terbit di Landing Page dan Menu Berita Pengguna.");
    } catch (e) {
      console.error("Gagal menyetujui artikel:", e);
      alert("Gagal menyetujui artikel.");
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
          setPreviewArticle((prev) =>
            prev ? { ...prev, status: "rejected", rejection_reason: rejectReason } : null
          );
        }
        setIsRejectModalOpen(false);
        setRejectingId(null);
        alert("Artikel berhasil ditolak dengan catatan untuk pihak rumah sakit.");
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      alert("Judul dan isi artikel wajib diisi.");
      return;
    }

    try {
      setSubmitting(true);
      // Admin create: auto approved
      const newArt: ArticleData = {
        id: Date.now(),
        title: newTitle,
        slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: newCategory,
        summary: newSummary || newContent.slice(0, 150) + "...",
        content: newContent,
        image: imagePreview || "/images/medical-checkup.jpg",
        author_name: newAuthor || "Admin Publikasi Resmi",
        author_role: "admin",
        status: "approved",
        created_at: new Date().toISOString(),
        approved_at: new Date().toISOString(),
      };

      setArticles([newArt, ...articles]);
      // Also update stored
      const current = await articleService.getAllAdminArticles();
      localStorage.setItem("local_donor_articles_v1", JSON.stringify([newArt, ...current]));

      // Reset form
      setNewTitle("");
      setNewCategory("Edukasi Donor");
      setNewAuthor("Admin PMI / Dinkes");
      setNewSummary("");
      setNewContent("");
      setSelectedFile(null);
      setImagePreview(null);
      setView("list");

      alert("Artikel resmi berhasil diterbitkan langsung dan sudah tayang di Landing Page!");
    } catch (e) {
      console.error(e);
      alert("Gagal menyimpan artikel.");
    } finally {
      setSubmitting(false);
    }
  };

  if (view === "form") {
    return (
      <div className="max-w-4xl mx-auto pb-10">
        <div className="bg-white rounded-2xl shadow-sm border border-grey-light p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-primary/10 text-primary">
                Publikasi Admin
              </span>
              <h2 className="text-xl font-bold tracking-tight text-grey-dark mt-1">
                Input Artikel & Berita Kesehatan
              </h2>
            </div>
            <button
              onClick={() => setView("list")}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg cursor-pointer"
            >
              ✕
            </button>
          </div>

          <form className="space-y-5" onSubmit={handleSave}>
            {/* Upload Area */}
            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1.5">
                Foto Sampul Artikel
              </label>
              <div className="relative border-2 border-dashed border-grey-medium/50 rounded-xl h-44 w-full sm:w-80 overflow-hidden group cursor-pointer hover:bg-grey-light/20 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                {imagePreview ? (
                  <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full p-4 text-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-grey-medium mb-1.5 group-hover:text-primary transition-colors"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                    <span className="text-xs font-bold text-grey-dark group-hover:text-primary transition-colors">
                      Unggah Foto Sampul
                    </span>
                    <span className="text-[10px] text-grey-medium mt-0.5">
                      PNG, JPG maks 5MB
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">Penulis</label>
                <input
                  type="text"
                  placeholder="Nama Penulis / Instansi"
                  required
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  className="w-full rounded-xl border border-grey-medium/50 py-2.5 px-4 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">Kategori Topik</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-grey-medium/50 py-2.5 px-3 text-xs text-grey-dark outline-none focus:border-primary"
                >
                  <option value="Tips Kesehatan">Tips Kesehatan</option>
                  <option value="Edukasi Donor">Edukasi Donor Darah</option>
                  <option value="Mitos & Fakta">Mitos & Fakta Medis</option>
                  <option value="Kegiatan & Pengumuman">Kegiatan & Pengumuman PMI</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1">Judul Artikel</label>
              <input
                type="text"
                placeholder="Judul Artikel"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full rounded-xl border border-grey-medium/50 py-2.5 px-4 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1">Ringkasan Singkat</label>
              <input
                type="text"
                placeholder="Ringkasan 1 kalimat untuk kartu depan..."
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                className="w-full rounded-xl border border-grey-medium/50 py-2.5 px-4 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-grey-dark mb-1">Isi Konten Lengkap</label>
              <textarea
                placeholder="Tulis isi artikel secara lengkap di sini..."
                required
                rows={9}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                className="w-full rounded-xl border border-grey-medium/50 py-3 px-4 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y"
              ></textarea>
            </div>

            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setView("list")}
                className="rounded-xl border border-gray-200 px-6 py-2.5 text-xs font-bold text-grey-dark transition-colors hover:bg-gray-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-primary px-8 py-2.5 text-xs font-bold text-white transition-colors hover:bg-primary/90 shadow-xs cursor-pointer"
              >
                {submitting ? "Menerbitkan..." : "Terbitkan Artikel Langsung"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <TableCard
        titlePrimary="MANAJEMEN & VERIFIKASI"
        titleSecondary="ARTIKEL KESEHATAN"
        onSearch={(val) => setSearch(val)}
        searchPlaceholder="Cari judul, kategori, atau nama RS..."
        actionButton={
          <button
            onClick={() => setView("form")}
            className="flex items-center space-x-2 bg-[#00E500] hover:bg-[#00CC00] text-white px-4 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer shadow-xs"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Tambah Artikel</span>
          </button>
        }
      >
        {/* TAB FILTER STATUS & VERIFIKASI */}
        <div className="flex flex-wrap items-center gap-2 mt-2 mb-6 border-b border-gray-100 pb-3">
          {(
            [
              { key: "all", label: "Semua", count: counts.all, color: "bg-gray-100 text-gray-700" },
              {
                key: "pending",
                label: "Menunggu Persetujuan",
                count: counts.pending,
                color: "bg-amber-100 text-amber-800",
                pulse: counts.pending > 0,
              },
              {
                key: "approved",
                label: "Disetujui / Terbit",
                count: counts.approved,
                color: "bg-emerald-100 text-emerald-800",
              },
              {
                key: "rejected",
                label: "Ditolak",
                count: counts.rejected,
                color: "bg-red-100 text-red-800",
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === tab.key
                  ? "bg-primary text-white shadow-xs"
                  : "bg-gray-100 text-grey-dark hover:bg-gray-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  activeTab === tab.key ? "bg-white text-primary" : tab.color
                }`}
              >
                {tab.count}
              </span>
              {"pulse" in tab && tab.pulse && activeTab !== tab.key && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
              )}
            </button>
          ))}
        </div>

        {/* NOTICE JIKA ADA ARTIKEL MENUNGGU PERSETUJUAN */}
        {counts.pending > 0 && activeTab !== "approved" && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center font-bold text-base shrink-0">
                ⏳
              </span>
              <div>
                <p className="text-xs font-bold text-amber-950">
                  Ada {counts.pending} artikel dari Rumah Sakit yang sedang menunggu persetujuan Anda!
                </p>
                <p className="text-[11px] text-amber-900/80">
                  Tinjau konten artikel rumah sakit sebelum diterbitkan ke Landing Page dan Menu Berita Pengguna.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("pending")}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer shadow-xs transition"
            >
              Tinjau Sekarang →
            </button>
          </div>
        )}

        {/* ARTIKEL GRID */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-grey-medium font-bold mt-3">Memuat artikel...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="col-span-full text-center py-14 text-grey-medium text-xs">
            Tidak ada artikel ditemukan pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => {
              const isPending = article.status === "pending";
              const isApproved = article.status === "approved";
              const isRejected = article.status === "rejected";

              return (
                <div
                  key={article.id}
                  className={`border rounded-2xl overflow-hidden hover:shadow-lg transition-all relative group flex flex-col bg-white ${
                    isPending
                      ? "border-amber-300 ring-2 ring-amber-100"
                      : "border-gray-200"
                  }`}
                >
                  {/* GAMBAR */}
                  <div className="h-44 bg-gray-100 relative overflow-hidden">
                    <Image
                      src={articleService.getImageUrl(article.image)}
                      alt={article.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    {/* BADGE ASAL (RS VS ADMIN) */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs ${
                          article.author_role === "hospital"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-900 text-white"
                        }`}
                      >
                        {article.author_role === "hospital" ? "🏥 RS Faskes" : "🛡️ Admin"}
                      </span>
                    </div>

                    {/* STATUS BADGE */}
                    <div className="absolute top-3 right-3">
                      {isPending && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-xs flex items-center gap-1 animate-pulse">
                          <span>⏳</span>
                          <span>Menunggu Disetujui</span>
                        </span>
                      )}
                      {isApproved && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                          <span>✅</span>
                          <span>Tayang / Terbit</span>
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
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">
                        {article.category}
                      </span>
                      <h3 className="font-bold text-sm text-grey-dark mt-1 line-clamp-2 leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-xs text-grey-medium mt-1.5 line-clamp-2 leading-relaxed">
                        {article.summary || article.content}
                      </p>

                      {isRejected && article.rejection_reason && (
                        <div className="mt-2.5 p-2 rounded-lg bg-red-50 border border-red-200 text-[10px] text-red-900">
                          <strong>Alasan Ditolak:</strong> {article.rejection_reason}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex justify-between items-center text-[11px] text-grey-medium mb-3">
                        <span className="font-semibold text-grey-dark truncate max-w-[150px]">
                          {article.author_name}
                        </span>
                        <span>
                          {article.created_at
                            ? new Date(article.created_at).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                              })
                            : ""}
                        </span>
                      </div>

                      {/* TOMBOL AKSI UTAMA */}
                      <div className="flex items-center gap-1.5">
                        {/* Jika Pending: Berikan Tombol Setujui & Tolak */}
                        {isPending ? (
                          <>
                            <button
                              onClick={() => handleApprove(article.id)}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-xl transition shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <span>✓</span>
                              <span>Setujui</span>
                            </button>
                            <button
                              onClick={() => handleOpenReject(article.id)}
                              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-xl transition shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <span>✕</span>
                              <span>Tolak</span>
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setPreviewArticle(article)}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs py-2 rounded-xl transition cursor-pointer"
                          >
                            Baca Detail
                          </button>
                        )}

                        {/* Tombol Lihat/Pratinjau jika pending */}
                        {isPending && (
                          <button
                            onClick={() => setPreviewArticle(article)}
                            className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs rounded-xl transition cursor-pointer"
                            title="Tinjau Konten Lengkap"
                          >
                            👁️
                          </button>
                        )}

                        {/* Tombol Hapus */}
                        <button
                          onClick={() => handleDelete(article.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition cursor-pointer"
                          title="Hapus Artikel"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </TableCard>

      {/* MODAL PRATINJAU / DETAIL ARTIKEL */}
      {previewArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-primary/10 text-primary">
                  {previewArticle.category}
                </span>
                {previewArticle.status === "pending" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                    ⏳ Menunggu Persetujuan
                  </span>
                )}
                {previewArticle.status === "approved" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                    ✅ Disetujui & Terbit
                  </span>
                )}
                {previewArticle.status === "rejected" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800">
                    ❌ Ditolak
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
                  Oleh: <strong className="text-grey-dark">{previewArticle.author_name}</strong>{" "}
                  ({previewArticle.author_role === "hospital" ? "Rumah Sakit" : "Admin"})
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
                <div className="flex items-center gap-2 w-full">
                  <button
                    onClick={() => handleApprove(previewArticle.id)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer"
                  >
                    ✓ Setujui & Terbitkan Artikel Ini
                  </button>
                  <button
                    onClick={() => {
                      setPreviewArticle(null);
                      handleOpenReject(previewArticle.id);
                    }}
                    className="px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2.5 rounded-xl transition cursor-pointer"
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
            <h3 className="text-base font-bold text-grey-dark">Tolak Artikel Rumah Sakit</h3>
            <p className="text-xs text-grey-medium mt-1">
              Berikan alasan atau catatan perbaikan kepada pihak rumah sakit mengapa artikel ini ditolak.
            </p>

            <textarea
              rows={4}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Harap sertakan sumber rujukan ilmiah atau ganti gambar thumbnail dengan resolusi lebih tajam..."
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
        title="Anda yakin ingin menghapus?"
        subtitle="Artikel yang dihapus akan hilang selamanya!"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
