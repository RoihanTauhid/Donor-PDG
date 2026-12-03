"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { articleService, ArticleData } from "@/service/articleService";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

export default function AdminArtikelPage() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"list" | "form">("list");
  const [search, setSearch] = useState("");

  // Modal Detail / Preview
  const [previewArticle, setPreviewArticle] = useState<ArticleData | null>(null);

  // Modal Hapus Artikel
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Form states untuk Admin Tambah Artikel Baru
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Tips Kesehatan");
  const [newAuthor, setNewAuthor] = useState("Admin PMI Kota Padang");
  const [newSummary, setNewSummary] = useState("");
  const [newContent, setNewContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const list = await articleService.getAllAdminArticles();
      // Menu artikel fokus menampilkan artikel yang SUDAH DISETUJUI / AKTIF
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

  // Filter hanya artikel yang sudah approved (aktif terbit)
  const approvedArticles = useMemo(() => {
    return articles.filter((a) => a.status === "approved");
  }, [articles]);

  // Jumlah artikel yang menunggu verifikasi di menu Permintaan Postingan
  const pendingCount = useMemo(() => {
    return articles.filter((a) => a.status === "pending" && a.author_role === "hospital").length;
  }, [articles]);

  // Artikel yang saat ini dijadikan prioritas untuk 2 kartu besar di Landing Page
  const priorityArticles = useMemo(() => {
    return approvedArticles.filter((a) => a.is_priority);
  }, [approvedArticles]);

  const filteredArticles = useMemo(() => {
    return approvedArticles
      .filter((a) => {
        const q = search.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.author_name.toLowerCase().includes(q) ||
          (a.category && a.category.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (b.is_priority ? 1 : 0) - (a.is_priority ? 1 : 0));
  }, [approvedArticles, search]);

  const handleTogglePriority = async (id: number) => {
    const target = approvedArticles.find((a) => a.id === id);
    if (!target) return;

    // Jika ingin mengaktifkan tapi sudah ada 2 prioritas
    if (!target.is_priority && priorityArticles.length >= 2) {
      const confirmSwap = confirm(
        "Maksimal 2 artikel prioritas di Landing Page.\n\nApakah Anda ingin mengganti artikel prioritas sebelumnya dengan artikel ini?"
      );
      if (!confirmSwap) return;

      // Lepas prioritas dari artikel prioritas tertua
      const oldestPriority = priorityArticles[priorityArticles.length - 1];
      await articleService.togglePriority(oldestPriority.id);
    }

    try {
      const updated = await articleService.togglePriority(id);
      setArticles((prev) =>
        prev.map((a) => (a.id === id ? { ...a, is_priority: updated.is_priority } : a))
      );
    } catch (e) {
      console.error("Gagal mengubah status prioritas:", e);
      alert("Gagal mengubah status prioritas artikel.");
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
      await articleService.createAdminArticle({
        title: newTitle,
        category: newCategory,
        author_name: newAuthor || "Admin PMI Kota Padang",
        summary: newSummary || newContent.slice(0, 150) + "...",
        content: newContent,
        image_file: selectedFile,
        image_url: imagePreview || undefined,
      });

      // Muat ulang daftar artikel langsung dari server / storage
      await fetchArticles();

      // Reset form
      setNewTitle("");
      setNewCategory("Tips Kesehatan");
      setNewAuthor("Admin PMI Kota Padang");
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
                Input Artikel & Edukasi Baru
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
        titlePrimary="MANAJEMEN & ARTIKEL PRIORITAS"
        titleSecondary="PUBLIKASI TERBIT"
        onSearch={(val) => setSearch(val)}
        searchPlaceholder="Cari judul, kategori, atau penulis..."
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
            <span>Tambah Artikel Admin</span>
          </button>
        }
      >
        {/* BANNER NOTIFIKASI JIKA ADA PERMINTAAN DARI RUMAH SAKIT */}
        {pendingCount > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center font-bold text-base shrink-0 animate-bounce">
                ⏳
              </span>
              <div>
                <p className="text-xs font-bold text-amber-950">
                  Ada {pendingCount} pengajuan artikel Rumah Sakit di menu Permintaan Postingan!
                </p>
                <p className="text-[11px] text-amber-900/80">
                  Artikel yang diajukan oleh RS perlu disetujui di menu Permintaan Postingan terlebih dahulu agar tampil di sini dan terbit ke publik.
                </p>
              </div>
            </div>
            <Link
              href="/admin/dashboard/butuh-darah"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shrink-0 cursor-pointer shadow-xs transition"
            >
              Buka Permintaan Postingan →
            </Link>
          </div>
        )}

        {/* KOTAK PENGATURAN ARTIKEL PRIORITAS LANDING PAGE */}
        <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-xs">
                  ⭐ Pengaturan Landing Page
                </span>
                <span className="text-xs font-bold text-amber-950">
                  Slot Prioritas: {priorityArticles.length} / 2 Terisi
                </span>
              </div>
              <h3 className="text-sm font-bold text-grey-dark mt-1">
                Atur 2 Artikel Prioritas (Kartu Besar di Beranda)
              </h3>
              <p className="text-xs text-grey-medium mt-0.5 leading-relaxed">
                Dua artikel yang Anda beri tanda bintang <strong className="text-amber-800">⭐ Prioritas</strong> akan otomatis tampil pada 2 kartu besar utama di Landing Page. Klik tombol bintang di setiap kartu artikel untuk mengatur prioritas.
              </p>
            </div>

            <div className="flex items-center gap-1.5 self-start sm:self-center">
              {priorityArticles.map((art, idx) => (
                <div
                  key={art.id}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-[11px] text-amber-950 font-bold truncate max-w-[160px]"
                  title={art.title}
                >
                  Slot {idx + 1}: {art.title}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ARTIKEL GRID */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-grey-medium font-bold mt-3">Memuat artikel aktif...</p>
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="col-span-full text-center py-16 text-grey-medium text-xs">
            Tidak ada artikel aktif ditemukan.
          </div>
        ) : (
          <MobileCarousel
            key={`${search}-${filteredArticles.length}`}
            desktopGridClass="md:grid-cols-2 lg:grid-cols-3 md:gap-6"
            itemCount={filteredArticles.length}
          >
            {filteredArticles.map((article) => {
              const isPriority = !!article.is_priority;
              const cardWidthClass =
                filteredArticles.length > 1
                  ? "shrink-0 w-[86%] sm:w-[70%] md:w-auto snap-center"
                  : "w-full md:w-auto";

              return (
                <div
                  key={article.id}
                  className={`${cardWidthClass} border rounded-2xl overflow-hidden hover:shadow-lg transition-all relative group flex flex-col bg-white ${
                    isPriority
                      ? "border-amber-400 ring-2 ring-amber-300/60 shadow-md"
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

                    {/* BADGE ASAL */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1 items-start">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs ${
                          article.author_role === "hospital"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-900 text-white"
                        }`}
                      >
                        {article.author_role === "hospital" ? "🏥 RS Faskes" : "🛡️ Admin PMI"}
                      </span>
                    </div>

                    {/* BADGE PRIORITAS DI SUDUT KANAN ATAS */}
                    <div className="absolute top-3 right-3">
                      {isPriority ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500 text-white shadow-xs flex items-center gap-1 animate-pulse">
                          <span>⭐</span>
                          <span>Prioritas Landing Page</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                          <span>✅</span>
                          <span>Terbit / Aktif</span>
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
                              })
                            : ""}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-grey-dark leading-snug line-clamp-2">
                        {article.title}
                      </h3>

                      <p className="text-xs text-grey-medium mt-1.5 line-clamp-2 leading-relaxed">
                        {article.summary || article.content}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <div className="flex justify-between items-center text-[11px] text-grey-medium mb-3">
                        <span className="font-semibold text-grey-dark truncate max-w-[150px]">
                          {article.author_name}
                        </span>
                      </div>

                      {/* TOMBOL PENGATUR PRIORITAS & AKSI */}
                      <div className="space-y-2">
                        <button
                          onClick={() => handleTogglePriority(article.id)}
                          className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                            isPriority
                              ? "bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20"
                              : "bg-gray-100 hover:bg-amber-50 hover:text-amber-700 text-grey-dark border border-gray-200"
                          }`}
                        >
                          <span>{isPriority ? "⭐ Lepas Prioritas" : "☆ Jadikan Prioritas Landing Page"}</span>
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setPreviewArticle(article)}
                            className="flex-1 bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs py-2 rounded-xl transition cursor-pointer text-center"
                          >
                            Baca Detail
                          </button>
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
                </div>
              );
            })}
          </MobileCarousel>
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
                {previewArticle.is_priority && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                    ⭐ Prioritas Landing Page
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  ✅ Terbit
                </span>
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
                  ({previewArticle.author_role === "hospital" ? "Rumah Sakit" : "Admin PMI"})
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

            <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={() => {
                  handleTogglePriority(previewArticle.id);
                  setPreviewArticle(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  previewArticle.is_priority
                    ? "bg-amber-500 text-white"
                    : "bg-gray-100 text-grey-dark hover:bg-amber-100"
                }`}
              >
                {previewArticle.is_priority ? "⭐ Lepas Prioritas" : "☆ Jadikan Prioritas"}
              </button>
              <button
                onClick={() => setPreviewArticle(null)}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRM DELETE */}
      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Anda yakin ingin menghapus artikel ini?"
        subtitle="Artikel yang dihapus akan ditarik dari Landing Page dan Berita User."
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
