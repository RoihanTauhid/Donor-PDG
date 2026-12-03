"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authService, UserProfile } from "@/service/authService";
import { hospitalService, HospitalData } from "@/service/hospitalService";
import { bookingService, BloodBookingData } from "@/service/bookingService";
import { notificationService, AppNotification } from "@/service/notificationService";
import { API_BASE_URL, getAuthHeaders } from "@/service/api";
import { formatIndonesianDate } from "@/utils/formatDate";

export default function UserDashboardOverviewPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [donations, setDonations] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissedAlert, setDismissedAlert] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // 1. Ambil Profil User
        let currentUser: UserProfile | null = null;
        try {
          currentUser = await authService.getProfile();
          setProfile(currentUser);
        } catch (e) {
          console.warn("Gagal memuat profil user:", e);
        }

        // 2. Ambil Riwayat Donasi User
        try {
          const res = await fetch(`${API_BASE_URL}/my-donations`, {
            headers: getAuthHeaders(),
          });
          const json = await res.json();
          if (res.ok && json.data) {
            setDonations(json.data);
          }
        } catch (e) {
          console.warn("Gagal memuat riwayat donasi:", e);
        }

        // 3. Ambil Riwayat Booking Darah User dari Backend PostgreSQL
        try {
          const bkData: BloodBookingData[] = await bookingService.getMyBookings();
          setBookings(
            bkData.map((b) => ({
              id: b.id,
              golonganDarah: b.blood_type,
              hospitalName: b.hospital?.name || "Rumah Sakit",
              namaPasien: b.patient_name,
              jumlahKantong: b.quantity,
              status: b.status,
            }))
          );
        } catch (e) {
          console.warn("Gagal memuat riwayat booking:", e);
        }

        // 4. Ambil Data Rumah Sakit
        try {
          const hospList = await hospitalService.getAll();
          setHospitals(hospList);
        } catch (e) {
          console.warn("Gagal memuat rumah sakit:", e);
        }

        // 5. Ambil Notifikasi Realtime User
        try {
          const notifs = await notificationService.getAll();
          setNotifications(notifs);
        } catch (e) {
          console.warn("Gagal memuat notifikasi dashboard:", e);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    // Dengar perubahan notifikasi (misal dibaca di header)
    const handleNotifUpdate = () => {
      notificationService.getAll().then(setNotifications).catch(() => {});
    };
    window.addEventListener("notifications_changed", handleNotifUpdate);
    return () => window.removeEventListener("notifications_changed", handleNotifUpdate);
  }, []);

  // Hitung Metrik & Rekapitulasi
  const totalDonorSelesai = donations.filter((d) => d.status === "approved").length;
  const totalDonorPending = donations.filter((d) => d.status === "pending").length;
  const totalBooking = bookings.length;
  const totalBookingReady = bookings.filter((b) => b.status === "ready").length;

  // Cek Kelayakan Donor (Interval 60 hari dari donor terakhir)
  const getEligibility = () => {
    if (!profile?.last_donation) {
      return { eligible: true, text: "Siap Donor Sekarang", daysLeft: 0 };
    }
    const last = new Date(profile.last_donation);
    const diffDays = Math.floor((Date.now() - last.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays >= 60) {
      return { eligible: true, text: "Siap Donor Sekarang", daysLeft: 0 };
    } else {
      return {
        eligible: false,
        text: `Masa Pemulihan (${60 - diffDays} hari lagi)`,
        daysLeft: 60 - diffDays,
      };
    }
  };

  const eligibility = getEligibility();

  return (
    <div className="w-full max-w-6xl pb-16 space-y-6">
      {/* WELCOME HERO BANNER */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-r from-red-600 via-rose-600 to-primary text-white p-5 sm:p-8 shadow-md">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-end pr-8">
          <svg className="w-64 h-64 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 backdrop-blur-xs border border-white/30 text-white">
                👋 Selamat Datang Kembali
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white text-primary shadow-xs">
                Golongan {profile?.blood_type || "O+"}
              </span>
              {/* Badge Cepat Jika Ada Permintaan Booking yang Siap Diambil */}
              {notifications.some((n) => n.type === "ready") && (
                <Link
                  href="/dashboard/riwayat-booking"
                  className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-amber-950 shadow-xs flex items-center gap-1.5 hover:bg-amber-300 transition-colors animate-pulse cursor-pointer"
                  title="Klik untuk membuka riwayat booking"
                >
                  <span>📦 {notifications.filter((n) => n.type === "ready").length} Darah Siap Diambil</span>
                  <span>→</span>
                </Link>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {profile?.name || "Pendonor Hebat"}
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-xl leading-relaxed">
              Pantau riwayat donor darah, pemesanan kantong darah pasien, dan ketersediaan stok darah di Kota Padang secara mudah dan terintegrasi.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Link
              href="/dashboard/profil"
              className="bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white border border-white/30 px-2.5 sm:px-4 py-2.5 rounded-xl font-bold text-[11px] sm:text-xs transition-all flex items-center justify-center text-center gap-1.5 sm:gap-2"
            >
              <span>🪪 Kartu Anggota Digital</span>
            </Link>
            <Link
              href="/dashboard/persyaratan"
              className="bg-white hover:bg-gray-100 text-primary px-2.5 sm:px-5 py-2.5 rounded-xl font-extrabold text-[11px] sm:text-xs shadow-md transition-all flex items-center justify-center text-center gap-1 sm:gap-1.5"
            >
              <span>🩸 Mulai Donor Darah →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* STRIP PEMBERITAHUAN RAMPING & MINIMALIS (Hanya 1 baris ramping & bisa ditutup) */}
      {!dismissedAlert && (notifications.find((n) => n.type === "ready") || notifications.find((n) => n.type === "approved")) && (() => {
        const activeNotif = notifications.find((n) => n.type === "ready") || notifications.find((n) => n.type === "approved")!;
        const isReady = activeNotif.type === "ready";

        return (
          <div
            className={`flex items-center justify-between gap-3 px-3.5 py-2 sm:py-2.5 rounded-xl border text-xs shadow-2xs transition-all animate-in fade-in slide-in-from-top-1 duration-150 ${
              isReady
                ? "bg-blue-50/90 border-blue-200 text-blue-950"
                : "bg-red-50/90 border-red-200 text-red-950"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isReady ? "bg-blue-600 animate-pulse" : "bg-primary animate-pulse"
                }`}
              ></span>
              <div className="truncate">
                <span className="font-extrabold">
                  {isReady ? "📦 Darah Siap Diambil:" : "🩸 Jadwal Donor Disetujui:"}
                </span>{" "}
                <span className="text-grey-dark/85 text-[11px] sm:text-xs">
                  {activeNotif.message}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href={activeNotif.targetUrl}
                onClick={() => notificationService.markAsRead(activeNotif.id)}
                className={`text-xs font-bold hover:underline flex items-center gap-0.5 whitespace-nowrap ${
                  isReady ? "text-blue-700 hover:text-blue-900" : "text-primary hover:text-primary/80"
                }`}
              >
                <span>Lihat Detail</span>
                <span>→</span>
              </Link>
              <button
                onClick={() => setDismissedAlert(true)}
                className="text-gray-400 hover:text-gray-600 p-0.5 rounded cursor-pointer transition-colors"
                title="Tutup pemberitahuan ini"
              >
                ✕
              </button>
            </div>
          </div>
        );
      })()}

      {/* STATS REKAPITULASI AKTIVITAS USER */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Donor Selesai */}
        <div className="bg-white p-5 rounded-2xl border border-grey-medium/20 shadow-xs hover:border-primary/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Total Donor Darah</span>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-primary flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-grey-dark mt-2">
            {loading ? "..." : totalDonorSelesai}
            <span className="text-xs font-normal text-grey-medium ml-1">Kali</span>
          </div>
          <p className="text-[11px] text-green-600 font-semibold mt-1">✓ Berhasil disetujui RS</p>
        </div>

        {/* Total Booking Darah */}
        <div className="bg-white p-5 rounded-2xl border border-grey-medium/20 shadow-xs hover:border-blue-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Pemesanan Darah</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-grey-dark mt-2">
            {loading ? "..." : totalBooking}
            <span className="text-xs font-normal text-grey-medium ml-1">Pesanan</span>
          </div>
          <p className="text-[11px] text-blue-600 font-semibold mt-1">
            {totalBookingReady > 0 ? `${totalBookingReady} Siap Diambil di RS` : "Kebutuhan pasien"}
          </p>
        </div>

        {/* Permohonan Sedang Diproses */}
        <div className="bg-white p-5 rounded-2xl border border-grey-medium/20 shadow-xs hover:border-amber-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Sedang Diproses</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600 mt-2">
            {loading ? "..." : totalDonorPending + (bookings.filter((b) => b.status === "pending").length)}
            <span className="text-xs font-normal text-grey-medium ml-1">Proses</span>
          </div>
          <p className="text-[11px] text-amber-700 font-semibold mt-1">Menunggu verifikasi RS</p>
        </div>

        {/* Status Kelayakan Donor */}
        <div className="bg-white p-5 rounded-2xl border border-grey-medium/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Kelayakan Donor</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${eligibility.eligible ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-sm font-black text-grey-dark mt-2 leading-tight">
            {eligibility.text}
          </div>
          <p className="text-[11px] text-grey-medium mt-1">Interval minimal 60 hari antar donor</p>
        </div>
      </div>

      {/* QUICK ACCESS ACTION CARDS */}
      <div>
        <h3 className="text-sm font-bold text-grey-dark uppercase tracking-wider mb-3">
          Akses Cepat Layanan Darah
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <Link
            href="/dashboard/persyaratan"
            className="p-4 bg-white rounded-2xl border border-grey-medium/20 hover:border-primary shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-red-50 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div className="mt-4">
              <span className="font-bold text-xs text-grey-dark block group-hover:text-primary transition-colors">
                Donor Darah
              </span>
              <span className="text-[10px] text-grey-medium">Daftar donor ke RS</span>
            </div>
          </Link>

          <Link
            href="/dashboard/booking-darah"
            className="p-4 bg-white rounded-2xl border border-grey-medium/20 hover:border-blue-500 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="mt-4">
              <span className="font-bold text-xs text-grey-dark block group-hover:text-blue-600 transition-colors">
                Pesan Darah
              </span>
              <span className="text-[10px] text-grey-medium">Pesan kantong darah</span>
            </div>
          </Link>

          <Link
            href="/dashboard/stok-darah"
            className="p-4 bg-white rounded-2xl border border-grey-medium/20 hover:border-green-500 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <div className="mt-4">
              <span className="font-bold text-xs text-grey-dark block group-hover:text-green-600 transition-colors">
                Stok Darah RS
              </span>
              <span className="text-[10px] text-grey-medium">Pantau stok se-Kota Padang</span>
            </div>
          </Link>

          <Link
            href="/dashboard/butuh-darah"
            className="p-4 bg-white rounded-2xl border border-grey-medium/20 hover:border-purple-500 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
              </svg>
            </div>
            <div className="mt-4">
              <span className="font-bold text-xs text-grey-dark block group-hover:text-purple-600 transition-colors">
                Butuh Darah
              </span>
              <span className="text-[10px] text-grey-medium">Siarkan permohonan darah</span>
            </div>
          </Link>

          <Link
            href="/dashboard/profil"
            className="p-4 bg-white rounded-2xl border border-grey-medium/20 hover:border-amber-500 shadow-2xs hover:shadow-md transition-all group flex flex-col justify-between"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="mt-4">
              <span className="font-bold text-xs text-grey-dark block group-hover:text-amber-600 transition-colors">
                Profil Saya
              </span>
              <span className="text-[10px] text-grey-medium">Kartu & NIK Kependudukan</span>
            </div>
          </Link>
        </div>
      </div>

      {/* DUA KOLOM: RIWAYAT TERAKHIR & JADWAL OPERASIONAL RS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom 1: Aktivitas & Riwayat Terkini User (2 Kolom) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <h3 className="text-sm font-bold text-grey-dark uppercase tracking-wider">
              Aktivitas Terkini Anda
            </h3>
            <div className="flex items-center gap-2">
              <Link href="/dashboard/riwayat-donor" className="text-xs font-semibold text-primary hover:underline">
                Riwayat Donor →
              </Link>
              <span className="text-gray-300">•</span>
              <Link href="/dashboard/riwayat-booking" className="text-xs font-semibold text-primary hover:underline">
                Riwayat Booking →
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-grey-medium/20 shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-xs text-grey-medium animate-pulse">
                Memuat aktivitas terkini...
              </div>
            ) : donations.length === 0 && bookings.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h4 className="text-sm font-bold text-grey-dark">Belum Ada Riwayat Aktivitas</h4>
                <p className="text-xs text-grey-medium mt-1 max-w-sm mx-auto">
                  Anda belum pernah mengajukan donor darah atau memesan kantong darah. Data riwayat akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {/* Gabungkan 2 donasi terakhir dan 2 booking terakhir */}
                {donations.slice(0, 3).map((item) => (
                  <div key={`don-${item.id}`} className="p-3.5 sm:p-4 hover:bg-gray-50/50 transition-colors flex items-start sm:items-center justify-between gap-2.5 sm:gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-red-50 text-primary flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="text-[10px] font-bold text-primary bg-red-50 px-2 py-0.5 rounded shrink-0">
                            Donor Darah
                          </span>
                          <span className="text-xs font-bold text-grey-dark truncate">
                            {item.hospital?.name || "Rumah Sakit"}
                          </span>
                        </div>
                        <p className="text-[11px] text-grey-medium mt-0.5 truncate">
                          Jadwal: {item.schedule_date || "-"} ({item.schedule_time || "-"})
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {item.status === "approved" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                          Disetujui
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                          Menunggu
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                          Ditolak
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {bookings.slice(0, 3).map((item) => (
                  <div key={`bk-${item.id}`} className="p-3.5 sm:p-4 hover:bg-gray-50/50 transition-colors flex items-start sm:items-center justify-between gap-2.5 sm:gap-4">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded shrink-0">
                            Pesan Darah ({item.golonganDarah || "O"})
                          </span>
                          <span className="text-xs font-bold text-grey-dark truncate">
                            {item.hospitalName || item.rumahSakit || "Rumah Sakit"}
                          </span>
                        </div>
                        <p className="text-[11px] text-grey-medium mt-0.5 truncate">
                          Pasien: {item.namaPasien} • {item.jumlahKantong || 1} Kantong
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {item.status === "ready" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700">
                          Siap Diambil
                        </span>
                      )}
                      {item.status === "completed" && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                          Selesai
                        </span>
                      )}
                      {(!item.status || item.status === "pending") && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                          Diproses
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Kolom 2: Info UTD & Rumah Sakit Padang (1 Kolom) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-grey-dark uppercase tracking-wider">
              Rumah Sakit Penyedia Darah
            </h3>
            <Link href="/dashboard/stok-darah" className="text-xs font-semibold text-primary hover:underline">
              Semua RS →
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-grey-medium/20 shadow-xs p-4 space-y-3.5">
            {hospitals.slice(0, 3).map((hosp) => (
              <div key={hosp.id} className="p-3 bg-gray-50/70 rounded-xl border border-gray-100 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-grey-dark">{hosp.name}</h4>
                  <span className="text-[10px] text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded">Buka</span>
                </div>
                <p className="text-[11px] text-grey-medium line-clamp-1">{hosp.address}</p>
                <div className="flex items-center justify-between pt-1 border-t border-gray-200/50 text-[10px] text-grey-medium">
                  <span>Jam: {hosp.operational_hours || "08:00 - 20:00"}</span>
                  <span className="font-semibold text-primary">Telp: {hosp.phone || "-"}</span>
                </div>
              </div>
            ))}

            <Link
              href="/dashboard/stok-darah"
              className="w-full py-2.5 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-colors"
            >
              <span>Lihat Detail Ketersediaan Stok Lengkap</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

