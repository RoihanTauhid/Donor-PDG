"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { articleService, ArticleData } from "@/service/articleService";
import { MobileCarousel } from "@/components/ui/MobileCarousel";

export default function UserBeritaPage() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [readingArticle, setReadingArticle] = useState<ArticleData | null>(null);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        const data = await articleService.getPublicArticles();
        setArticles(data);
      } catch (e) {
        console.error("Gagal memuat berita:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    articles.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return ["all", ...Array.from(set)];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchCat = selectedCategory === "all" || a.category === selectedCategory;
      const q = search.toLowerCase();
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        a.author_name.toLowerCase().includes(q) ||
        (a.summary && a.summary.toLowerCase().includes(q)) ||
        (a.content && a.content.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [articles, selectedCategory, search]);

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#c92b3c]/10 text-primary">
              Informasi Terpercaya
            </span>
            <span className="text-xs text-grey-medium">•</span>
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <span>✓</span> Diverifikasi Administrator PMI
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-grey-dark tracking-tight mt-1">
            Berita & Artikel Kesehatan
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-0.5 max-w-2xl">
            Kumpulan artikel edukasi transfusi, tips menjaga hemoglobin, dan informasi resmi dari rumah sakit di Kota Padang.
          </p>
        </div>

        <Link
          href="/dashboard/postingan"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-primary/20 text-primary hover:bg-primary/5 text-xs font-bold transition-all shrink-0 self-start sm:self-auto"
        >
          <span>Papan Pengumuman Faskes</span>
          <span>→</span>
        </Link>
      </div>

      {/* SEARCH & CATEGORY FILTER */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-100 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <svg
              className="w-4 h-4 text-gray-400 absolute left-3.5 top-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari topik kesehatan atau nama rumah sakit..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 text-xs text-grey-dark focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>

          <div className="text-xs text-grey-medium font-medium self-end sm:self-auto">
            Menampilkan <strong className="text-grey-dark">{filteredArticles.length}</strong> artikel terverifikasi
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-gray-100 pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-primary text-white shadow-xs"
                  : "bg-gray-100 text-grey-dark hover:bg-gray-200"
              }`}
            >
              {cat === "all" ? "Semua Topik" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* ARTICLE LIST GRID */}
      {loading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-grey-medium font-bold mt-3">Memuat artikel kesehatan...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto text-2xl font-bold">
            📰
          </div>
          <h3 className="text-base font-bold text-grey-dark mt-4">Tidak Ada Artikel</h3>
          <p className="text-xs text-grey-medium mt-1 max-w-md mx-auto">
            {search
              ? "Tidak ditemukan artikel yang cocok dengan kata kunci pencarian Anda."
              : "Belum ada artikel yang dipublikasikan pada kategori ini."}
          </p>
        </div>
      ) : (
        <MobileCarousel
          key={`${selectedCategory}-${search}-${filteredArticles.length}`}
          desktopGridClass="md:grid-cols-2 lg:grid-cols-3 md:gap-6"
          itemCount={filteredArticles.length}
        >
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              onClick={() => setReadingArticle(article)}
              className="shrink-0 w-[86%] sm:w-[70%] md:w-auto snap-center bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col group cursor-pointer"
            >
              {/* THUMBNAIL */}
              <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                <Image
                  src={articleService.getImageUrl(article.image)}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-black/60 text-white backdrop-blur-xs shadow-xs">
                  {article.category || "Kesehatan"}
                </span>
                <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-primary shadow-xs">
                  {article.author_role === "hospital" ? "🏥 " : "🛡️ "}
                  {article.author_name}
                </span>
              </div>

              {/* BODY */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] text-grey-medium mb-1.5">
                    <span className="text-emerald-700 font-bold flex items-center gap-0.5">
                      <span>✓</span> Terverifikasi
                    </span>
                    <span>•</span>
                    <span>
                      {article.created_at
                        ? new Date(article.created_at).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "Resmi"}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-grey-dark leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>

                  <p className="text-xs text-grey-medium mt-2 line-clamp-3 leading-relaxed">
                    {article.summary || article.content}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-primary group-hover:underline flex items-center gap-1">
                    <span>Baca Selengkapnya</span>
                    <span>→</span>
                  </span>
                  <span className="text-[10px] text-gray-400">3 mnt baca</span>
                </div>
              </div>
            </div>
          ))}
        </MobileCarousel>
      )}

      {/* READING MODAL */}
      {readingArticle && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#c92b3c]/10 text-[#c92b3c]">
                  {readingArticle.category || "Kesehatan"}
                </span>
                <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-bold text-[10px] flex items-center gap-1">
                  <span>✓</span> Terverifikasi Resmi
                </span>
              </div>
              <button
                onClick={() => setReadingArticle(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg cursor-pointer transition-colors"
                title="Tutup"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
                {readingArticle.title}
              </h2>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>
                  Oleh: <strong className="text-gray-800">{readingArticle.author_name}</strong>
                </span>
                <span>•</span>
                <span>
                  {readingArticle.created_at
                    ? new Date(readingArticle.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Baru saja"}
                </span>
              </div>

              {readingArticle.image && (
                <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden bg-gray-100 my-4 shadow-xs">
                  <Image
                    src={articleService.getImageUrl(readingArticle.image)}
                    alt={readingArticle.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 672px"
                  />
                </div>
              )}

              <div className="prose prose-sm max-w-none text-gray-800 text-xs sm:text-sm leading-relaxed whitespace-pre-line pt-2">
                {readingArticle.content}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] text-gray-400">
                Donor.Pdg • Portal Transfusi Darah Kota Padang
              </span>
              <button
                onClick={() => setReadingArticle(null)}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs transition cursor-pointer"
              >
                Tutup Bacaan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
