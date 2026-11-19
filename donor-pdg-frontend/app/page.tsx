"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCookie } from "@/service/api";
import { articleService, ArticleData } from "@/service/articleService";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [readingArticle, setReadingArticle] = useState<ArticleData | null>(null);

  useEffect(() => {
    const token = getCookie("token");
    const role = getCookie("role");
    if (token) {
      setIsLoggedIn(true);
      setUserRole(role);
    }

    // Ambil artikel yang sudah disetujui admin untuk landing page
    articleService.getPublicArticles().then((data) => {
      if (data && data.length > 0) {
        setArticles(data);
      }
    });
  }, []);

  const dashboardUrl =
    userRole === "admin"
      ? "/admin/dashboard"
      : userRole === "hospital"
      ? "/hospital/dashboard"
      : "/dashboard/stok-darah";

  return (
    <div className="min-h-screen bg-white text-gray-800 flex flex-col font-sans">
      {/* ===================== 1. NAVIGATION BAR ===================== */}
      <header className="bg-[#c92b3c] text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white hover:opacity-95 transition">
            Donor<span className="text-white/90">.Pdg</span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8 text-sm font-medium">
            <Link href="/dashboard/jadwal-donor" className="text-white/90 hover:text-white transition">
              Jadwal Donor
            </Link>
            <Link href="/dashboard/booking-darah" className="text-white/90 hover:text-white transition">
              Booking Darah
            </Link>
            <Link href="/dashboard/stok-darah" className="text-white/90 hover:text-white transition">
              Stok Darah
            </Link>
            <a href="#artikel" className="text-white/90 hover:text-white transition">
              Informasi
            </a>
            <a href="#bantuan" className="text-white/90 hover:text-white transition">
              Kontak
            </a>
            {isLoggedIn ? (
              <Link
                href={dashboardUrl}
                className="bg-[#e8505b] hover:bg-[#d43f4a] text-white px-5 py-2 rounded-md font-semibold text-sm transition shadow-xs flex items-center gap-1.5"
              >
                <span>Dashboard</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ) : (
              <Link
                href="/login"
                className="bg-[#e8505b] hover:bg-[#d43f4a] text-white px-5 py-2 rounded-md font-semibold text-sm transition shadow-xs"
              >
                Login
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white hover:bg-white/10 rounded-lg transition"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#b92434] px-4 pt-2 pb-5 space-y-3 border-t border-white/10 text-sm">
            <Link
              href="/dashboard/jadwal-donor"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-white/90 hover:text-white py-1.5"
            >
              Jadwal Donor
            </Link>
            <Link
              href="/dashboard/booking-darah"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-white/90 hover:text-white py-1.5"
            >
              Booking Darah
            </Link>
            <Link
              href="/dashboard/stok-darah"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-white/90 hover:text-white py-1.5"
            >
              Stok Darah
            </Link>
            <a
              href="#artikel"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-white/90 hover:text-white py-1.5"
            >
              Informasi
            </a>
            <a
              href="#bantuan"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-white/90 hover:text-white py-1.5"
            >
              Kontak
            </a>
            <div className="pt-2">
              <Link
                href={isLoggedIn ? dashboardUrl : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center block bg-[#e8505b] hover:bg-[#d43f4a] text-white py-2.5 rounded-md font-semibold"
              >
                {isLoggedIn ? "Dashboard" : "Login"}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ===================== 2. HERO SECTION ===================== */}
      <section className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: 3D Clinic Illustration */}
          <div className="lg:col-span-6 flex justify-center order-2 lg:order-1">
            <div className="relative w-full max-w-lg aspect-4/3 rounded-2xl overflow-hidden shadow-lg border border-red-50 bg-white">
              <Image
                src="/images/hero-clinic.jpg"
                alt="Dokter dan Pasien di Ruang Konsultasi Klinik Donor PDG"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          </div>

          {/* Right Column: Hero Headline & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-center order-1 lg:order-2 text-center lg:text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#c92b3c] leading-tight">
              Donor Darah: Tindakan Kecil, Dampak Besar
            </h1>
            <p className="mt-4 text-base sm:text-lg text-gray-700 font-medium">
              Ayo donor darah dan hidup sehat sekarang dengan aplikasi Ayo Donor
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a
                href="#download"
                className="inline-flex items-center justify-center gap-2.5 bg-[#c92b3c] hover:bg-[#b02231] text-white font-semibold px-6 py-3 rounded-lg shadow-sm transition active:scale-95"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Unduh Sekarang</span>
              </a>

              <Link
                href={isLoggedIn ? dashboardUrl : "/login"}
                className="inline-flex items-center justify-center bg-[#fca5a5]/35 hover:bg-[#fca5a5]/55 text-[#c92b3c] border border-[#fca5a5] font-semibold px-6 py-3 rounded-lg transition active:scale-95"
              >
                {isLoggedIn ? "Dashboard" : "Login dengan Web"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 3. KENAPA DONOR DARAH ===================== */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Kenapa donor darah dengan aplikasi Donor.Pdg?
          </h2>
          <p className="mt-2 text-sm sm:text-base font-semibold text-[#c92b3c]">
            Untuk memberikan platform yang efektif bagi pendonor darah dan penerima darah untuk terhubung dan berinteraksi
          </p>
        </div>

        {/* 3 Benefit Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Card 1 */}
          <div className="bg-[#ffccd3]/75 hover:bg-[#ffccd3] transition rounded-2xl p-6 flex flex-col items-center text-center border border-[#ffb3be]/40 shadow-xs">
            <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-xs bg-white">
              <Image
                src="/images/blood-donation-arm.jpg"
                alt="Proses Donor Darah"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <p className="mt-6 text-sm sm:text-base text-gray-800 font-medium leading-relaxed">
              Ayo, bersama-sama kita jadi bagian dari solusi. Mari donorkan darah untuk membantu mereka yang membutuhkan
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#ffccd3]/75 hover:bg-[#ffccd3] transition rounded-2xl p-6 flex flex-col items-center text-center border border-[#ffb3be]/40 shadow-xs">
            <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-xs bg-white">
              <Image
                src="/images/blood-bags.jpg"
                alt="Stok Kantong Darah Siap Pakai"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <p className="mt-6 text-sm sm:text-base text-gray-800 font-medium leading-relaxed">
              Ketahui data donor darah beserta informasi seputar donor darah dan kesehatan terkini
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#ffccd3]/75 hover:bg-[#ffccd3] transition rounded-2xl p-6 flex flex-col items-center text-center border border-[#ffb3be]/40 shadow-xs">
            <div className="relative w-full h-48 rounded-xl overflow-hidden shadow-xs bg-white flex items-center justify-center p-2">
              <Image
                src="/images/nurse-clipboard.jpg"
                alt="Jadwal Donor Tenaga Medis"
                fill
                className="object-contain p-2"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            <p className="mt-6 text-sm sm:text-base text-gray-800 font-medium leading-relaxed">
              Temukan jadwal donor darah terdekat di Unit Transfusi Darah atau mobil unit PMI
            </p>
          </div>
        </div>
      </section>

      {/* ===================== 4. ARTIKEL TERBARU ===================== */}
      <section id="artikel" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <span className="text-xs font-bold text-[#c92b3c] uppercase tracking-wider">
              Edukasi & Informasi Medis Terverifikasi
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-0.5">
              Artikel & Berita Kesehatan Terbaru
            </h2>
          </div>
          <Link
            href="/dashboard/berita"
            className="text-[#c92b3c] font-semibold text-xs sm:text-sm hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Buka Semua</span>
            <span>→</span>
          </Link>
        </div>

        {/* Top Featured Articles (2 Big Cards) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {(articles.length > 0 ? articles.slice(0, 2) : [
            {
              id: 1,
              title: "Manfaat Donor Darah Secara Rutin untuk Kesehatan Jantung dan Regenerasi Sel",
              category: "Tips Kesehatan",
              summary: "Mendonorkan darah secara teratur membantu menurunkan kekentalan darah dan merangsang produksi sel darah merah baru.",
              content: "Mendonorkan darah bukan hanya perbuatan mulia tetapi menjaga kesehatan kardiovaskular secara optimal.",
              image: "/images/mitos-fakta.jpg",
              author_name: "RSUP Dr. M. Djamil Padang",
              author_role: "hospital" as const,
              status: "approved" as const,
              created_at: "2026-11-15T09:00:00Z"
            },
            {
              id: 2,
              title: "Hal Penting yang Wajib Dilakukan Sebelum dan Setelah Mendonorkan Darah",
              category: "Edukasi Donor",
              summary: "Pastikan tidur cukup minimal 5 jam, konsumsi air putih lebih banyak, dan istirahat pasca donor.",
              content: "Persiapan yang baik menjamin proses donor darah berjalan lancar dan bebas dari rasa pusing.",
              image: "/images/blood-donation-arm.jpg",
              author_name: "Semen Padang Hospital (SPH)",
              author_role: "hospital" as const,
              status: "approved" as const,
              created_at: "2026-11-12T14:30:00Z"
            }
          ]).map((art) => (
            <div
              key={art.id}
              onClick={() => setReadingArticle(art as ArticleData)}
              className="rounded-2xl overflow-hidden border border-[#ffb3be]/40 shadow-xs flex flex-col bg-[#ffccd3]/75 hover:bg-[#ffccd3] transition cursor-pointer group"
            >
              <div className="relative w-full h-56 sm:h-64 bg-gray-100 overflow-hidden">
                <Image
                  src={articleService.getImageUrl(art.image)}
                  alt={art.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-black/60 text-white backdrop-blur-xs">
                  {art.category || "Kesehatan"}
                </span>
                {art.author_name && (
                  <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-[#c92b3c] shadow-xs">
                    🏥 {art.author_name}
                  </span>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between relative">
                <div>
                  <span className="text-xs font-semibold text-[#c92b3c]">
                    {art.created_at
                      ? new Date(art.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                      : "Terverifikasi Resmi"}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mt-1.5 leading-snug line-clamp-2">
                    {art.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-700 leading-relaxed line-clamp-2">
                    {art.summary || art.content}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#c92b3c] group-hover:underline">
                    Baca Selengkapnya
                  </span>
                  <div className="w-10 h-10 rounded-full border-2 border-[#c92b3c] text-[#c92b3c] flex items-center justify-center group-hover:bg-[#c92b3c] group-hover:text-white transition shadow-xs">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4 Horizontal Article Cards (2x2 Grid) */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(articles.length > 2 ? articles.slice(2, 6) : [
            {
              id: 3,
              title: "Mitos vs Fakta Seputar Donor Darah: Tidak Bikin Gemuk dan Aman untuk Tubuh",
              category: "Mitos & Fakta",
              summary: "Banyak masyarakat khawatir donor darah menyebabkan kegemukan. Ini adalah mitos, berikut penjelasan dokter.",
              content: "Donor darah membakar sekitar 650 kalori dan seluruh jarum faskes dijamin steril.",
              image: "/images/medical-checkup.jpg",
              author_name: "Palang Merah Indonesia Kota Padang",
              created_at: "2026-11-10T11:00:00Z"
            },
            {
              id: 4,
              title: "Pemeriksaan Hemoglobin dan Skrining Kesehatan Gratis Khusus Pejuang Donor",
              category: "Kegiatan Faskes",
              summary: "Kesehatan tulang, ginjal, dan kadar Hb diperiksa secara komprehensif saat mendonor.",
              content: "Pemeriksaan medis gratis ini adalah bentuk apresiasi faskes terhadap pejuang donor.",
              image: "/images/pemeriksaan-ginjal.jpg",
              author_name: "RSUD dr. Rasidin Padang",
              created_at: "2026-11-08T08:15:00Z"
            },
            {
              id: 5,
              title: "Syarat Lengkap Menjadi Pendonor Darah Sukarela yang Sehat dan Bugar",
              category: "Edukasi Donor",
              summary: "Apa saja syarat untuk mendonorkan darah? Usia 17-60 tahun, berat badan minimal 45 kg, dan kadar Hb normal.",
              content: "Pastikan Anda memenuhi syarat kelayakan fisik sebelum mengunjungi unit transfusi darah.",
              image: "/images/syarat-donor.jpg",
              author_name: "UTD RSUP Dr. M. Djamil",
              created_at: "2026-11-05T10:00:00Z"
            },
            {
              id: 6,
              title: "Cek Gula Darah, Kolesterol, dan Asam Urat Bersama Layanan Unit Transfusi",
              category: "Tips Kesehatan",
              summary: "Pantau kesehatan tubuh Anda melalui pemeriksaan darah berkala di pos faskes terdekat.",
              content: "Pemeriksaan metabolik berkala membantu pencegahan dini penyakit kardiovaskular.",
              image: "/images/cek-gula.jpg",
              author_name: "Semen Padang Hospital",
              created_at: "2026-11-02T13:45:00Z"
            }
          ]).map((art) => (
            <div
              key={art.id}
              onClick={() => setReadingArticle(art as ArticleData)}
              className="bg-[#ffccd3]/75 hover:bg-[#ffccd3] transition rounded-2xl p-5 flex items-center justify-between gap-4 border border-[#ffb3be]/40 shadow-xs cursor-pointer group"
            >
              <div className="flex-1 pr-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#c92b3c]">
                    {art.created_at
                      ? new Date(art.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "Terverifikasi"}
                  </span>
                  {art.author_name && (
                    <span className="text-[10px] text-gray-600 font-medium truncate max-w-[150px]">
                      • {art.author_name}
                    </span>
                  )}
                </div>
                <h4 className="text-sm sm:text-base font-bold text-gray-900 mt-1 line-clamp-2 group-hover:text-[#c92b3c] transition-colors">
                  {art.title}
                </h4>
                <p className="text-xs text-gray-700 mt-1.5 line-clamp-2 leading-relaxed">
                  {art.summary || art.content}
                </p>
              </div>
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 shadow-xs bg-white">
                <Image
                  src={articleService.getImageUrl(art.image)}
                  alt={art.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="112px"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===================== 5. BANTUAN & KONTAK RUMAH SAKIT ===================== */}
      <section id="bantuan" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Apakah kamu sedang membutuhkan bantuan terkait donor darah?
          </h2>
          <p className="mt-2 text-sm sm:text-base font-semibold text-[#c92b3c]">
            Kami ada di sini untuk Anda. Jika Anda membutuhkan bantuan medis atau konsultasi dengan dokter, jangan ragu untuk menghubungi nomor telepon dan email ini.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Phone Illustration with Chat Bubbles */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-64 h-80 sm:w-72 sm:h-96 flex items-center justify-center">
              {/* Smartphone Frame SVG */}
              <svg viewBox="0 0 240 340" className="w-full h-full drop-shadow-md">
                {/* Phone Body */}
                <rect x="25" y="20" width="190" height="300" rx="30" fill="#2d3748" stroke="#1a202c" strokeWidth="6" />
                {/* Screen */}
                <rect x="35" y="45" width="170" height="250" rx="16" fill="#e2e8f0" />
                {/* Home Indicator */}
                <circle cx="120" cy="308" r="7" fill="#4a5568" />
                {/* Speaker top */}
                <rect x="95" y="32" width="50" height="4" rx="2" fill="#4a5568" />
                
                {/* Screen background details */}
                <line x1="45" y1="130" x2="195" y2="130" stroke="#cbd5e0" strokeWidth="2" strokeDasharray="4 4" />
                <line x1="45" y1="210" x2="195" y2="210" stroke="#cbd5e0" strokeWidth="2" strokeDasharray="4 4" />

                {/* Yellow Chat Bubble (Top Left) */}
                <g className="filter drop-shadow-sm">
                  <rect x="10" y="65" width="120" height="60" rx="12" fill="#ecc94b" stroke="#d69e2e" strokeWidth="3" />
                  <polygon points="35,125 45,125 30,138" fill="#ecc94b" stroke="#d69e2e" strokeWidth="3" strokeLinejoin="round" />
                  {/* Fake Text Lines */}
                  <line x1="25" y1="85" x2="105" y2="85" stroke="#744210" strokeWidth="4" strokeLinecap="round" />
                  <line x1="25" y1="98" x2="85" y2="98" stroke="#744210" strokeWidth="4" strokeLinecap="round" />
                </g>

                {/* Orange/Red Chat Bubble (Middle Right) */}
                <g className="filter drop-shadow-sm">
                  <rect x="110" y="145" width="120" height="60" rx="12" fill="#ed8936" stroke="#c05621" strokeWidth="3" />
                  <polygon points="195,205 205,205 215,218" fill="#ed8936" stroke="#c05621" strokeWidth="3" strokeLinejoin="round" />
                  {/* Fake Text Lines */}
                  <line x1="125" y1="165" x2="205" y2="165" stroke="#7b341e" strokeWidth="4" strokeLinecap="round" />
                  <line x1="125" y1="178" x2="185" y2="178" stroke="#7b341e" strokeWidth="4" strokeLinecap="round" />
                </g>
              </svg>
            </div>
          </div>

          {/* Right: Hospital Contact 2x2 Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10">
            {/* Hospital 1 */}
            <div className="flex flex-col">
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">RSUP Dr. M. Djamil Padang</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Jl. Perintis Kemerdekaan No. 1, Sawahan Timur, Kota Padang
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Telepon: (0751) 32371
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Layanan: Unit Transfusi Darah (UTD) 24 Jam
              </p>
              <div className="mt-3">
                <a
                  href="tel:075132371"
                  className="inline-flex items-center gap-1.5 bg-[#c92b3c] hover:bg-[#b02231] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition shadow-xs active:scale-95"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Hubungi</span>
                </a>
              </div>
            </div>

            {/* Hospital 2 */}
            <div className="flex flex-col">
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">Semen Padang Hospital</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Jl. By Pass KM 7, Pisang, Kec. Pauh, Kota Padang
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Telepon: (0751) 777888
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Layanan: Bank Darah Rumah Sakit
              </p>
              <div className="mt-3">
                <a
                  href="tel:0751777888"
                  className="inline-flex items-center gap-1.5 bg-[#c92b3c] hover:bg-[#b02231] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition shadow-xs active:scale-95"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Hubungi</span>
                </a>
              </div>
            </div>

            {/* Hospital 3 */}
            <div className="flex flex-col">
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">RSUD dr. Rasidin Padang</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Jl. Air Dingin, Balai Gadang, Kec. Koto Tangah, Kota Padang
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Telepon: (0751) 499158
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Layanan: Unit Pelayanan Darah RSUD
              </p>
              <div className="mt-3">
                <a
                  href="tel:0751499158"
                  className="inline-flex items-center gap-1.5 bg-[#c92b3c] hover:bg-[#b02231] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition shadow-xs active:scale-95"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Hubungi</span>
                </a>
              </div>
            </div>

            {/* Hospital 4 */}
            <div className="flex flex-col">
              <h3 className="font-bold text-gray-900 text-base sm:text-lg">UDD PMI Kota Padang</h3>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Jl. Ujung Gurun No. 2, Padang Pasir, Kec. Padang Barat, Kota Padang
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Telepon: (0751) 22345
              </p>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                Layanan: Unit Donor Darah Pusat Kota Padang
              </p>
              <div className="mt-3">
                <a
                  href="tel:075122345"
                  className="inline-flex items-center gap-1.5 bg-[#c92b3c] hover:bg-[#b02231] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition shadow-xs active:scale-95"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Hubungi</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 6. FOOTER ===================== */}
      <footer id="download" className="bg-[#c92b3c] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            {/* Column 1: Brand & App Badges */}
            <div className="lg:col-span-2">
              <Link href="/" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white block">
                Donor<span className="text-white/90">.Pdg</span>
              </Link>
              <p className="mt-5 text-xs text-white/90 font-medium">Download Aplikasi di:</p>

              {/* Store Buttons */}
              <div className="mt-3 flex flex-col sm:flex-row gap-3">
                {/* Google Play */}
                <a
                  href="#playstore"
                  className="inline-flex items-center gap-3 bg-black/90 hover:bg-black text-white px-4 py-2 rounded-lg border border-white/20 transition shadow-sm w-fit"
                >
                  <svg className="w-6 h-6 fill-current text-white" viewBox="0 0 24 24">
                    <path d="M3 20.5V3.5C3 2.91 3.34 2.39 3.84 2.15L13.69 12L3.84 21.85C3.34 21.6 3 21.09 3 20.5ZM16.81 15.12L15.11 13.42L5.27 23.27C5.5 23.41 5.75 23.5 6.03 23.5C6.41 23.5 6.78 23.36 7.07 23.07L16.81 15.12ZM18.23 10.88L20.89 12.42C21.63 12.84 21.63 13.91 20.89 14.33L18.23 15.87L16.53 14.17L18.23 10.88ZM5.27 0.73L15.11 10.58L16.81 8.88L7.07 0.93C6.78 0.64 6.41 0.5 6.03 0.5C5.75 0.5 5.5 0.59 5.27 0.73Z" />
                  </svg>
                  <div className="text-left leading-none">
                    <div className="text-[10px] uppercase tracking-wider text-white/70">GET IT ON</div>
                    <div className="text-sm font-semibold text-white">Google Play</div>
                  </div>
                </a>

                {/* App Store */}
                <a
                  href="#appstore"
                  className="inline-flex items-center gap-3 bg-black/90 hover:bg-black text-white px-4 py-2 rounded-lg border border-white/20 transition shadow-sm w-fit"
                >
                  <svg className="w-6 h-6 fill-current text-white" viewBox="0 0 24 24">
                    <path d="M18.71 19.5C17.88 20.74 17 21.95 15.66 21.97C14.32 22 13.89 21.18 12.37 21.18C10.84 21.18 10.37 21.95 9.09 22C7.79 22.05 6.8 20.68 5.96 19.47C4.25 17 2.94 12.45 4.7 9.39C5.57 7.87 7.13 6.91 8.82 6.88C10.1 6.86 11.32 7.75 12.11 7.75C12.89 7.75 14.37 6.68 15.92 6.84C16.57 6.87 18.39 7.1 19.56 8.82C19.47 8.88 17.39 10.1 17.41 12.63C17.44 15.65 20.06 16.66 20.12 16.68C20.07 16.84 19.68 18.23 18.71 19.5ZM15.97 4.54C16.54 3.84 16.94 2.87 16.83 1.88C16 1.92 14.98 2.44 14.4 3.12C13.89 3.71 13.44 4.7 13.57 5.66C14.49 5.73 15.42 5.22 15.97 4.54Z" />
                  </svg>
                  <div className="text-left leading-none">
                    <div className="text-[10px] text-white/70">Download on the</div>
                    <div className="text-sm font-semibold text-white">App Store</div>
                  </div>
                </a>
              </div>
            </div>

            {/* Column 2: Informasi */}
            <div>
              <h4 className="font-bold text-white text-sm tracking-wide">Informasi</h4>
              <ul className="mt-4 space-y-2.5 text-xs text-white/85">
                <li><a href="#" className="hover:text-white transition">Tentang Kami</a></li>
                <li><a href="#" className="hover:text-white transition">Publikasi</a></li>
                <li><a href="#" className="hover:text-white transition">Informasi Publik</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Perlindungan</a></li>
                <li><a href="#" className="hover:text-white transition">Hubungan Investor</a></li>
              </ul>
            </div>

            {/* Column 3: Telusuri */}
            <div>
              <h4 className="font-bold text-white text-sm tracking-wide">Telusuri</h4>
              <ul className="mt-4 space-y-2.5 text-xs text-white/85">
                <li><a href="#" className="hover:text-white transition">UDD Darah</a></li>
                <li><a href="#" className="hover:text-white transition">Lokasi</a></li>
                <li><a href="#" className="hover:text-white transition">Kontak</a></li>
                <li><a href="#" className="hover:text-white transition">Rumah Sakit</a></li>
                <li><a href="#" className="hover:text-white transition">Jadwal Cari Darah</a></li>
              </ul>
            </div>

            {/* Column 4: Follow Kami */}
            <div>
              <h4 className="font-bold text-white text-sm tracking-wide">Follow Kami di:</h4>
              <ul className="mt-4 space-y-2.5 text-xs text-white/85">
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-white transition">
                    <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Twitter</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-white transition">
                    <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                      <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.595 0 9 1.582 9 4.615V8z" />
                    </svg>
                    <span>Facebook</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-white transition">
                    <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <span>Instagram</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-white transition">
                    <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    <span>Youtube</span>
                  </a>
                </li>
                <li>
                  <a href="#" className="flex items-center gap-2 hover:text-white transition">
                    <svg className="w-4 h-4 fill-currentColor" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.86 4.46V13a8.16 8.16 0 0 0 5.73 2.27V11.8a4.8 4.8 0 0 1-2.92-1.04 4.86 4.86 0 0 1-1.08-1.57z" />
                    </svg>
                    <span>Tiktok</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="mt-12 pt-6 border-t border-white/20 text-center text-xs text-white/80">
            <p>© {new Date().getFullYear()} Donor.Pdg. Hak Cipta Dilindungi Undang-Undang.</p>
          </div>
        </div>
      </footer>

      {/* ===================== MODAL BACA ARTIKEL LENGKAP ===================== */}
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
