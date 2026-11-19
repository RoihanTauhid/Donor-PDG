"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatIndonesianDate } from "@/utils/formatDate";

interface OfficialPost {
  id: number;
  authorType: "admin" | "hospital";
  authorName: string;
  authorRoleTitle: string;
  category: "urgent" | "event" | "info";
  title: string;
  description: string;
  bloodTypeNeeded?: string;
  quantityNeeded?: number;
  location: string;
  date: string;
  contactName: string;
  contactPhone: string;
}

const mockOfficialPosts: OfficialPost[] = [
  {
    id: 1,
    authorType: "hospital",
    authorName: "RSUP Dr. M. Djamil Padang",
    authorRoleTitle: "Unit Transfusi Darah Faskes",
    category: "urgent",
    title: "Dibutuhkan Segera 4 Kantong Darah Golongan O Rhesus (+) untuk Pasien Operasi Darurat",
    description: "Pasien di ruang ICU Bedah Sentral memerlukan transfusi darah golongan O segera untuk penanganan pasca kecelakaan. Keluarga dan relawan pendonor diharapkan langsung menuju UTD RSUP Dr. M. Djamil.",
    bloodTypeNeeded: "O",
    quantityNeeded: 4,
    location: "Gedung UTD RSUP Dr. M. Djamil, Jl. Perintis Kemerdekaan, Padang",
    date: "2026-11-09",
    contactName: "Call Center UTD RSUP M. Djamil",
    contactPhone: "0751-32371",
  },
  {
    id: 2,
    authorType: "admin",
    authorName: "Palang Merah Indonesia (PMI) Kota Padang",
    authorRoleTitle: "Admin Resmi UDD PMI Padang",
    category: "event",
    title: "Kegiatan Donor Darah Massal & Pemeriksaan Kesehatan Gratis di Lapangan Imam Bonjol",
    description: "Dalam rangka menjaga stok darah Kota Padang menjelang akhir tahun, PMI Padang menyelenggarakan donor darah massal. Dapatkan suvenir, snack nutrisi, serta sertifikat pendonor darah.",
    location: "Pelataran Tugu Gempa / Lapangan Imam Bonjol, Padang",
    date: "2026-11-15",
    contactName: "Sekretariat PMI Kota Padang",
    contactPhone: "0751-22345",
  },
  {
    id: 3,
    authorType: "hospital",
    authorName: "Semen Padang Hospital (SPH)",
    authorRoleTitle: "Bank Darah Rumah Sakit",
    category: "urgent",
    title: "Permintaan Tambahan 3 Kantong Darah Golongan A untuk Pasien Thalassemia",
    description: "Stok darah golongan A di Bank Darah SPH sedang menipis. Kami membutuhkan pendonor sukarela dengan golongan darah A sehat jasmani untuk transfusi pasien anak penderita thalassemia.",
    bloodTypeNeeded: "A",
    quantityNeeded: 3,
    location: "Jl. By Pass KM 7, Pisang, Kec. Pauh, Kota Padang",
    date: "2026-11-08",
    contactName: "Bank Darah SPH",
    contactPhone: "0751-777888",
  },
  {
    id: 4,
    authorType: "admin",
    authorName: "Dinas Kesehatan & PMI Kota Padang",
    authorRoleTitle: "Admin Publikasi Resmi",
    category: "info",
    title: "Edukasi: Manfaat Rutin Donor Darah Tiap 3 Bulan untuk Regenerasi Sel Tubuh",
    description: "Tahukah Anda bahwa mendonorkan darah secara teratur membantu menurunkan risiko penyakit jantung, menyeimbangkan kadar zat besi, dan membakar kalori tubuh? Yuk jadi pendonor rutin!",
    location: "Seluruh Faskes & Pos Donor Darah Kota Padang",
    date: "2026-11-01",
    contactName: "Humas Dinkes Padang",
    contactPhone: "0751-34567",
  },
  {
    id: 5,
    authorType: "hospital",
    authorName: "RSUD dr. Rasidin Padang",
    authorRoleTitle: "Pelayanan Darah RSUD",
    category: "urgent",
    title: "Dibutuhkan 2 Kantong Darah Golongan B (+) untuk Pasien Ibu Melahirkan",
    description: "Dibutuhkan segera donor darah pengganti golongan B untuk pasien bersalin dengan komplikasi pendarahan di ruang kebidanan RSUD dr. Rasidin.",
    bloodTypeNeeded: "B",
    quantityNeeded: 2,
    location: "Jl. Air Dingin, Balai Gadang, Koto Tangah, Kota Padang",
    date: "2026-11-07",
    contactName: "Unit Pelayanan Darah RSUD",
    contactPhone: "0751-499158",
  },
];

export default function PostinganPage() {
  const [posts, setPosts] = useState<OfficialPost[]>(mockOfficialPosts);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBlood, setSelectedBlood] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [activeDetailPost, setActiveDetailPost] = useState<OfficialPost | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const local = JSON.parse(localStorage.getItem("local_official_posts") || "[]");
        if (local && local.length > 0) {
          setPosts([...local, ...mockOfficialPosts]);
        }
      } catch (e) {
        console.warn("Gagal memuat postingan darurat lokal:", e);
      }
    }
  }, []);

  const filteredPosts = posts.filter((post) => {
    const matchCategory = selectedCategory === "all" || post.category === selectedCategory;
    const matchBlood =
      selectedBlood === "all" ||
      !post.bloodTypeNeeded ||
      post.bloodTypeNeeded.toUpperCase() === selectedBlood.toUpperCase() ||
      post.bloodTypeNeeded.toUpperCase().startsWith(selectedBlood.replace(/[+-]/g, "").toUpperCase());

    const query = search.toLowerCase();
    const matchSearch =
      post.title.toLowerCase().includes(query) ||
      post.authorName.toLowerCase().includes(query) ||
      post.description.toLowerCase().includes(query) ||
      post.location.toLowerCase().includes(query);

    return matchCategory && matchBlood && matchSearch;
  });

  const getCategoryBadge = (cat: OfficialPost["category"]) => {
    switch (cat) {
      case "urgent":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
            Mendesak / Urgent
          </span>
        );
      case "event":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            Jadwal / Kegiatan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
            <span className="w-2 h-2 rounded-full bg-gray-500"></span>
            Informasi & Edukasi
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-4">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-1">
            <span className="text-grey-dark">POSTINGAN & </span>
            <span className="text-primary">PENGUMUMAN RESMI</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Daftar pengumuman kebutuhan darah darurat dan kegiatan donor resmi yang dipublikasikan oleh Rumah Sakit dan Admin PMI Kota Padang.
          </p>
        </div>
        <Link
          href="/dashboard/berita"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 text-primary border border-red-200 text-xs font-bold hover:bg-red-100 transition shrink-0 self-start sm:self-auto shadow-xs"
        >
          <span>📰 Buka Berita & Artikel Edukasi</span>
          <span>→</span>
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-grey-medium/20 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          {/* Search Bar */}
          <div className="relative w-full md:max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-grey-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth={2} strokeLinecap="round" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Cari pengumuman, nama faskes, atau lokasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-grey-medium/30 bg-gray-50/50 py-2.5 pl-10 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary shadow-xs"
            />
          </div>

          {/* Blood Type Filter (8 Subtypes) */}
          <div className="flex items-center gap-1.5 self-start md:self-auto overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-grey-medium whitespace-nowrap mr-1">Golongan:</span>
            {["all", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedBlood(type)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedBlood === type
                    ? "bg-primary text-white shadow-xs"
                    : "bg-gray-100 text-grey-dark hover:bg-gray-200 border border-gray-200"
                }`}
              >
                {type === "all" ? "Semua" : type}
              </button>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-gray-100 pb-1">
          {[
            { id: "all", label: "Semua Postingan" },
            { id: "urgent", label: "🚨 Kebutuhan Mendesak" },
            { id: "event", label: "📅 Jadwal Kegiatan" },
            { id: "info", label: "💡 Edukasi & Info" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === tab.id
                  ? "bg-red-50 text-primary border border-red-200 font-bold"
                  : "text-grey-dark hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Post Cards Grid */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-12 text-center my-6">
          <div className="w-16 h-16 mx-auto mb-4 text-grey-medium/40">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
          </div>
          <h3 className="font-bold text-grey-dark text-base mb-1">Tidak Ada Postingan yang Cocok</h3>
          <p className="text-xs text-grey-medium">Silakan ubah kata kunci pencarian atau filter yang Anda pilih.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl border border-grey-medium/20 p-5 sm:p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* Author Info & Category */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0 border border-red-200">
                      {post.authorType === "hospital" ? (
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs sm:text-sm text-grey-dark leading-tight">{post.authorName}</h4>
                        <span className="text-[10px] bg-red-50 text-primary font-bold px-1.5 py-0.5 rounded border border-red-200">
                          {post.authorType === "hospital" ? "Rumah Sakit" : "Admin PMI"}
                        </span>
                      </div>
                      <p className="text-[11px] text-grey-medium">{post.authorRoleTitle}</p>
                    </div>
                  </div>

                  <div>{getCategoryBadge(post.category)}</div>
                </div>

                {/* Title */}
                <h3 className="font-extrabold text-grey-dark text-sm sm:text-base mb-2.5 leading-snug">
                  {post.title}
                </h3>

                {/* Blood Type Badge if urgent */}
                {post.bloodTypeNeeded && (
                  <div className="mb-3 inline-flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1 rounded-lg">
                    <span className="text-xs font-semibold text-grey-dark">Dibutuhkan:</span>
                    <span className="bg-primary text-white font-extrabold text-xs px-2 py-0.5 rounded">
                      Golongan {post.bloodTypeNeeded}
                    </span>
                    {post.quantityNeeded && (
                      <span className="text-xs font-bold text-primary">{post.quantityNeeded} Kantong</span>
                    )}
                  </div>
                )}

                {/* Description */}
                <p className="text-xs text-grey-dark leading-relaxed mb-4 line-clamp-3">
                  {post.description}
                </p>

                {/* Location & Date Meta */}
                <div className="space-y-1.5 text-[11px] text-grey-medium mb-5 bg-gray-50/80 p-3 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{post.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-3.5 h-3.5 shrink-0 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Dipublikasikan: {formatIndonesianDate(post.date)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => setActiveDetailPost(post)}
                  className="text-xs font-bold text-primary hover:text-primary/80 transition-colors"
                >
                  Lihat Selengkapnya →
                </button>

                {post.contactPhone.replace(/\D/g, "").startsWith("08") ? (
                  <a
                    href={`https://wa.me/${post.contactPhone.replace(/^0/, "62").replace(/\D/g, "")}?text=${encodeURIComponent(
                      `Halo ${post.authorName}, saya ingin menanyakan perihal pengumuman donor darah: "${post.title}"`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-xs"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981z" />
                    </svg>
                    <span>Chat WhatsApp</span>
                  </a>
                ) : (
                  <a
                    href={`tel:${post.contactPhone.replace(/[^0-9+]/g, "")}`}
                    className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-xs"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Telepon ({post.contactPhone})</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail Postingan */}
      {activeDetailPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in duration-200">
            <div className="flex items-start justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-grey-dark">{activeDetailPost.authorName}</span>
                  <span className="text-[10px] bg-red-50 text-primary font-bold px-1.5 py-0.5 rounded border border-red-200">
                    {activeDetailPost.authorType === "hospital" ? "Rumah Sakit" : "Admin PMI"}
                  </span>
                </div>
                <p className="text-[11px] text-grey-medium">{activeDetailPost.authorRoleTitle}</p>
              </div>
              <button
                onClick={() => setActiveDetailPost(null)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                {getCategoryBadge(activeDetailPost.category)}
                <h3 className="font-extrabold text-grey-dark text-base mt-2 leading-snug">
                  {activeDetailPost.title}
                </h3>
              </div>

              {activeDetailPost.bloodTypeNeeded && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-xl flex items-center justify-between">
                  <span className="font-bold text-grey-dark">Kebutuhan Golongan Darah:</span>
                  <span className="bg-primary text-white font-black text-sm px-3 py-1 rounded-md">
                    {activeDetailPost.bloodTypeNeeded} ({activeDetailPost.quantityNeeded || 1} Kantong)
                  </span>
                </div>
              )}

              <div>
                <span className="text-grey-medium font-semibold block mb-1">Keterangan Lengkap:</span>
                <p className="text-grey-dark leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-100 text-xs">
                  {activeDetailPost.description}
                </p>
              </div>

              <div className="space-y-2 bg-gray-50/70 p-3.5 rounded-xl border border-gray-100 text-xs">
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-grey-medium w-24 shrink-0">Lokasi:</span>
                  <span className="text-grey-dark">{activeDetailPost.location}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-grey-medium w-24 shrink-0">Tanggal:</span>
                  <span className="text-grey-dark">{formatIndonesianDate(activeDetailPost.date)}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-grey-medium w-24 shrink-0">Narahubung:</span>
                  <span className="font-bold text-grey-dark">
                    {activeDetailPost.contactName} ({activeDetailPost.contactPhone})
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                onClick={() => setActiveDetailPost(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-lg transition-colors"
              >
                Tutup
              </button>

              {activeDetailPost.contactPhone.replace(/\D/g, "").startsWith("08") ? (
                <a
                  href={`https://wa.me/${activeDetailPost.contactPhone.replace(/^0/, "62").replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Halo ${activeDetailPost.authorName}, saya ingin menanyakan perihal pengumuman donor darah: "${activeDetailPost.title}"`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs"
                >
                  <span>Chat via WhatsApp</span>
                </a>
              ) : (
                <a
                  href={`tel:${activeDetailPost.contactPhone.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs"
                >
                  <span>Telepon ({activeDetailPost.contactPhone})</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
