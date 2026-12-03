"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { articleService, ArticleData } from "@/service/articleService";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

export default function HospitalArtikelPage() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [search, setSearch] = useState("");

  // Modal Tulis Artikel
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Tips Kesehatan");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Modal Detail / Preview
  const [previewArticle, setPreviewArticle] = useState<ArticleData | null>(null);

  // Modal Hapus
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const [hosp, list] = await Promise.allSettled([
        hospitalService.getMyHospital(),
        articleService.getHospitalArticles(),
      ]);

      let hospName = "";
      if (hosp.status === "fulfilled") {
        setHospital(hosp.value);
        hospName = hosp.value.name;
      }

      if (list.status === "fulfilled") {
        setArticles(list.value);
      } else {
        // Fallback
        const fallbackList = await articleService.getHospitalArticles(hospName);
        setArticles(fallbackList);
      }
    } catch (e) {
      console.error("Gagal memuat artikel rumah sakit:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchTab = activeTab === "all" || a.status === activeTab;
      const q = search.toLowerCase();
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        (a.summary && a.summary.toLowerCase().includes(q)) ||
        (a.category && a.category.toLowerCase().includes(q));
      return matchTab && matchSearch;
    });
  }, [articles, activeTab, search]);

  const counts = useMemo(() => {
    return {
      all: articles.length,
      pending: articles.filter((a) => a.status === "pending").length,
      approved: articles.filter((a) => a.status === "approved").length,
      rejected: articles.filter((a) => a.status === "rejected").length,
    };
  }, [articles]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Mohon isi judul dan konten artikel.");
      return;
    }

    try {
      setSubmitting(true);
      const authorName = hospital?.name || "RSUP Dr. M. Djamil Padang";

      await articleService.createHospitalArticle({
        title,
        category,
        summary,
        content,
        author_name: authorName,
        image_file: selectedFile,
        image_url: previewImage || undefined,
      });

      alert(
        "Artikel berhasil dibuat dan dikirim!\n\nStatus artikel saat ini: 'Menunggu Persetujuan Admin'. Administrator akan meninjau sebelum diterbitkan di Landing Page dan Berita User."
      );

      // Reset form
      setTitle("");
      setCategory("Tips Kesehatan");
      setSummary("");
      setContent("");
      setSelectedFile(null);
      setPreviewImage(null);
      setIsFormOpen(false);

      // Refresh list
      fetchArticles();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan artikel";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (selectedArticleId !== null) {
      await articleService.deleteArticle(selectedArticleId, false);
      setArticles((prev) => prev.filter((a) => a.id !== selectedArticleId));
      setIsDeleteModalOpen(false);
      setSelectedArticleId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-[11px] font-black uppercase tracking-wider bg-blue-100 text-blue-700 rounded-full border border-blue-200">
              Publikasi Faskes
            </span>
            <span className="text-xs text-grey-medium">•</span>
            <span className="text-xs font-semibold text-grey-dark">
              {hospital?.name || "Rumah Sakit"}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-grey-dark tracking-tight mt-1">
            Artikel & Edukasi Kesehatan
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-0.5">
            Publikasikan artikel, edukasi transfusi, dan promo medis untuk masyarakat Kota Padang.
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-xs transition-all active:scale-98 cursor-pointer shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>Tulis Artikel Baru</span>
        </button>
      </div>

      {/* NOTICE BANNER: ATURAN VERIFIKASI ADMIN */}
      <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
        <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-black text-lg">
          ℹ️
        </div>
        <div className="text-xs text-amber-950 leading-relaxed">
          <p className="font-bold text-sm text-amber-900">
            Alur Persetujuan & Penerbitan Artikel Rumah Sakit
          </p>
          <p className="mt-0.5 text-amber-900/90">
            Setiap artikel yang diajukan oleh pihak Rumah Sakit akan berstatus{" "}
            <span className="font-bold text-amber-950 underline decoration-amber-400">
              &quot;Menunggu Persetujuan Admin&quot;
            </span>
            . Setelah diverifikasi dan disetujui oleh Administrator PMI/Dinkes, artikel akan otomatis diterbitkan ke{" "}
            <strong>Landing Page Utama</strong> dan <strong>Menu Berita Pengguna</strong>.
          </p>
        </div>
      </div>

      {/* STATS SUMMARY TILES */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div
          onClick={() => setActiveTab("all")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-gray-900 text-white border-gray-900 shadow-md"
              : "bg-white text-gray-800 border-gray-100 hover:border-gray-300"
          }`}
        >
          <p className="text-[11px] font-bold opacity-80 uppercase tracking-wider">Total Artikel</p>
          <p className="text-2xl font-black mt-1">{counts.all}</p>
          <p className="text-[11px] mt-0.5 opacity-75">Semua kiriman artikel</p>
        </div>

        <div
          onClick={() => setActiveTab("pending")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === "pending"
              ? "bg-amber-500 text-white border-amber-500 shadow-md"
              : "bg-white text-gray-800 border-gray-100 hover:border-amber-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Menunggu Admin</p>
            {counts.pending > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
            )}
          </div>
          <p className="text-2xl font-black text-amber-900 mt-1">{counts.pending}</p>
          <p className="text-[11px] text-amber-800 mt-0.5">Sedang diverifikasi</p>
        </div>

        <div
          onClick={() => setActiveTab("approved")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === "approved"
              ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
              : "bg-white text-gray-800 border-gray-100 hover:border-emerald-300"
          }`}
        >
          <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Telah Terbit</p>
          <p className="text-2xl font-black text-emerald-900 mt-1">{counts.approved}</p>
          <p className="text-[11px] text-emerald-800 mt-0.5">Tayang di Landing Page & User</p>
        </div>

        <div
          onClick={() => setActiveTab("rejected")}
          className={`p-4 rounded-xl border transition-all cursor-pointer ${
            activeTab === "rejected"
              ? "bg-red-600 text-white border-red-600 shadow-md"
              : "bg-white text-gray-800 border-gray-100 hover:border-red-300"
          }`}
        >
          <p className="text-[11px] font-bold text-red-700 uppercase tracking-wider">Ditolak</p>
          <p className="text-2xl font-black text-red-900 mt-1">{counts.rejected}</p>
          <p className="text-[11px] text-red-800 mt-0.5">Perlu perbaikan konten</p>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* TABS */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { key: "all", label: "Semua", count: counts.all },
              { key: "pending", label: "Menunggu Persetujuan", count: counts.pending },
              { key: "approved", label: "Disetujui / Terbit", count: counts.approved },
              { key: "rejected", label: "Ditolak", count: counts.rejected },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? "bg-primary text-white shadow-xs"
                  : "bg-gray-100 text-grey-dark hover:bg-gray-200"
              }`}
            >
              <span>{tab.label}</span>
              <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* SEARCH */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau topik..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-xs text-grey-dark focus:border-primary focus:ring-1 focus:ring-primary outline-none"
          />
          <svg
            className="w-4 h-4 text-gray-400 absolute left-3 top-2.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* ARTICLE LIST */}
      {loading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-grey-medium font-bold mt-3">Memuat artikel rumah sakit...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto text-2xl font-bold">
            📰
          </div>
          <h3 className="text-base font-bold text-grey-dark mt-4">Belum Ada Artikel</h3>
          <p className="text-xs text-grey-medium mt-1 max-w-md mx-auto">
            {search
              ? "Tidak ditemukan artikel yang sesuai dengan pencarian Anda."
              : "Rumah sakit Anda belum mengajukan artikel pada kategori ini. Klik tombol di bawah untuk membuat artikel edukasi pertama."}
          </p>
          {!search && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="mt-4 bg-primary text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-primary/90 transition shadow-xs cursor-pointer"
            >
              + Tulis Artikel Baru
            </button>
          )}
        </div>
      ) : (
        <MobileCarousel
          key={`${activeTab}-${search}-${filteredArticles.length}`}
          desktopGridClass="md:grid-cols-2 lg:grid-cols-3 md:gap-5"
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
                className={`${cardWidthClass} bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col group`}
              >
                {/* THUMBNAIL */}
                <div className="relative h-44 w-full bg-gray-100 overflow-hidden">
                  <Image
                    src={articleService.getImageUrl(article.image)}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  {/* Category Pill */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-black/60 text-white backdrop-blur-xs shadow-xs">
                    {article.category || "Kesehatan"}
                  </span>

                  {/* Status Pill */}
                  <div className="absolute top-3 right-3">
                    {isPending && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500 text-white shadow-xs flex items-center gap-1 animate-pulse">
                        <span>⏳</span>
                        <span>Menunggu Admin</span>
                      </span>
                    )}
                    {isApproved && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-xs flex items-center gap-1">
                        <span>✅</span>
                        <span>Disetujui & Terbit</span>
                      </span>
                    )}
                    {isRejected && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-600 text-white shadow-xs flex items-center gap-1">
                        <span>❌</span>
                        <span>Ditolak Admin</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* BODY */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-grey-dark leading-snug line-clamp-2 hover:text-primary transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs text-grey-medium mt-2 line-clamp-3 leading-relaxed">
                      {article.summary || article.content}
                    </p>

                    {/* Alasan Penolakan Jika Ada */}
                    {isRejected && article.rejection_reason && (
                      <div className="mt-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-900">
                        <span className="font-bold">Catatan Admin:</span> {article.rejection_reason}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-[11px] text-grey-medium">
                    <span className="truncate max-w-[140px] font-medium">
                      Oleh: {article.author_name}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPreviewArticle(article)}
                        className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-[11px] transition cursor-pointer"
                        title="Pratinjau Artikel"
                      >
                        Lihat
                      </button>
                      <button
                        onClick={() => {
                          setSelectedArticleId(article.id);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1 rounded-lg text-red-500 hover:bg-red-50 transition cursor-pointer"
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
        </MobileCarousel>
      )}

      {/* MODAL FORM TULIS ARTIKEL BARU */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                  Formulir Rumah Sakit
                </span>
                <h2 className="text-lg sm:text-xl font-black text-grey-dark mt-1">
                  Tulis Artikel / Edukasi Baru
                </h2>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              {/* PEMBERITAHUAN VERIFIKASI */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                <strong>Catatan Penting:</strong> Artikel yang Anda simpan akan dikirimkan ke antrean Administrator untuk diverifikasi. Setelah disetujui, artikel otomatis tayang di Landing Page dan Menu Berita Pengguna.
              </div>

              {/* Unggah Foto Sampul */}
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1.5">
                  Foto / Thumbnail Sampul Artikel (Opsional)
                </label>
                <div className="relative border-2 border-dashed border-gray-300 hover:border-primary rounded-2xl h-44 w-full overflow-hidden flex flex-col items-center justify-center cursor-pointer transition bg-gray-50/50">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {previewImage ? (
                    <Image
                      src={previewImage}
                      alt="Pratinjau Sampul"
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-4">
                      <svg
                        className="w-8 h-8 text-gray-400 mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs font-bold text-grey-dark">
                        Klik untuk unggah foto artikel
                      </span>
                      <span className="text-[10px] text-grey-medium mt-0.5">
                        Format PNG, JPG, JPEG (Maks. 5 MB)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Kategori & Penulis */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-grey-dark mb-1">Kategori Topik</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 py-2.5 px-3 text-xs text-grey-dark outline-none focus:border-primary"
                  >
                    <option value="Tips Kesehatan">Tips Kesehatan</option>
                    <option value="Edukasi Donor">Edukasi Donor Darah</option>
                    <option value="Kebutuhan Darah">Kebutuhan Darah Faskes</option>
                    <option value="Kegiatan & Promo Medis">Kegiatan & Promo Medis</option>
                    <option value="Mitos & Fakta">Mitos & Fakta Medis</option>
                    <option value="Informasi Layanan">Informasi Layanan RS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-grey-dark mb-1">Penulis / Faskes</label>
                  <input
                    type="text"
                    disabled
                    value={hospital?.name || "RSUP Dr. M. Djamil"}
                    className="w-full rounded-xl border border-gray-200 bg-gray-100 py-2.5 px-3 text-xs text-gray-600 cursor-not-allowed font-medium"
                  />
                </div>
              </div>

              {/* Judul Artikel */}
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Judul Artikel <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Pentingnya Menjaga Hemoglobin Sebelum Donor Darah"
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Ringkasan Singkat */}
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Ringkasan Singkat (Muncul di kartu beranda)
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ringkasan 1-2 kalimat tentang artikel ini..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Isi Konten Lengkap */}
              <div>
                <label className="block text-xs font-bold text-grey-dark mb-1">
                  Isi Konten Artikel <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={8}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tuliskan isi edukasi atau artikel kesehatan secara lengkap di sini..."
                  className="w-full rounded-xl border border-gray-200 py-3 px-3.5 text-xs text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y"
                ></textarea>
              </div>

              {/* Tombol Aksi */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-grey-dark hover:bg-gray-100 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Mengirim...</span>
                    </>
                  ) : (
                    <span>Kirim untuk Disetujui Admin →</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL / PRATINJAU ARTIKEL */}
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
                    ⏳ Menunggu Persetujuan Admin
                  </span>
                )}
                {previewArticle.status === "approved" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                    ✅ Disetujui & Terbit
                  </span>
                )}
                {previewArticle.status === "rejected" && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-100 text-red-800">
                    ❌ Ditolak Admin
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
                <span>Oleh: <strong className="text-grey-dark">{previewArticle.author_name}</strong></span>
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

              {previewArticle.rejection_reason && previewArticle.status === "rejected" && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-900">
                  <p className="font-bold">Alasan Penolakan dari Admin:</p>
                  <p className="mt-0.5">{previewArticle.rejection_reason}</p>
                </div>
              )}

              <div className="prose prose-sm max-w-none text-grey-dark text-xs sm:text-sm leading-relaxed whitespace-pre-line pt-2">
                {previewArticle.content}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setPreviewArticle(null)}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-grey-dark font-bold text-xs transition cursor-pointer"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRM HAPUS */}
      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Hapus Artikel ini?"
        subtitle="Artikel yang dihapus tidak dapat dipulihkan kembali."
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setSelectedArticleId(null);
        }}
      />
    </div>
  );
}
