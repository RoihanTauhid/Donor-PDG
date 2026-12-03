"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { notificationService, AppNotification } from "@/service/notificationService";

export default function NotificationBell() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadNotifications = async () => {
    try {
      const data = await notificationService.getAll();
      setNotifications(data);
    } catch (err) {
      console.error("Gagal memuat notifikasi:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Dengar event jika notifikasi diperbarui dari tab atau aksi lain
    const handleUpdate = () => loadNotifications();
    window.addEventListener("notifications_changed", handleUpdate);
    return () => window.removeEventListener("notifications_changed", handleUpdate);
  }, []);

  // Tutup dropdown jika klik di luar
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleItemClick = (item: AppNotification) => {
    notificationService.markAsRead(item.id);
    setOpen(false);
    router.push(item.targetUrl);
  };

  const handleMarkAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    notificationService.markAllAsRead(allIds);
  };

  const formatRelativeTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return "Baru saja";
      if (diffMins < 60) return `${diffMins} mnt lalu`;
      if (diffHours < 24) return `${diffHours} jam lalu`;
      if (diffDays < 7) return `${diffDays} hari lalu`;

      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Tombol Icon Lonceng */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl text-grey-dark hover:bg-gray-100 transition-colors focus:outline-none cursor-pointer flex items-center justify-center"
        aria-label="Pemberitahuan"
        title="Lihat Pemberitahuan"
      >
        <svg
          className="w-5 h-5 md:w-6 md:h-6 text-grey-dark hover:text-primary transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {/* Badge Merah jika ada notifikasi belum dibaca */}
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-4.5 h-4.5 px-1 bg-red-600 text-white text-[10px] font-black rounded-full shadow-xs ring-2 ring-white animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu Notifikasi */}
      {open && (
        <div className="fixed inset-x-3 top-16 sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* Header Dropdown */}
          <div className="flex items-center justify-between px-4 pb-2.5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-grey-dark">Pemberitahuan</h3>
              {unreadCount > 0 && (
                <span className="bg-red-50 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-200">
                  {unreadCount} baru
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
              >
                Tandai semua dibaca
              </button>
            )}
          </div>

          {/* List Notifikasi */}
          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
            {loading ? (
              <div className="py-8 text-center text-grey-medium text-xs">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Memuat notifikasi...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <div className="w-12 h-12 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center mx-auto mb-2.5 border border-gray-100">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                </div>
                <p className="text-xs font-bold text-grey-dark">Belum Ada Pemberitahuan</p>
                <p className="text-[11px] text-grey-medium mt-0.5 max-w-xs mx-auto">
                  Status permohonan donor atau booking darah Anda akan langsung muncul di sini.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`p-3.5 hover:bg-gray-50 transition-colors cursor-pointer flex gap-3 items-start relative ${
                    !item.isRead ? "bg-red-50/40" : ""
                  }`}
                >
                  {/* Icon Tipe Notifikasi */}
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold shadow-2xs ${
                      item.type === "ready"
                        ? "bg-blue-100 text-blue-700"
                        : item.type === "completed"
                        ? "bg-green-100 text-green-700"
                        : item.type === "approved"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.type === "ready" && "📦"}
                    {item.type === "completed" && "✅"}
                    {item.type === "approved" && "🩸"}
                    {item.type === "rejected" && "❌"}
                  </div>

                  {/* Isi Pesan Notifikasi */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4
                        className={`text-xs truncate ${
                          !item.isRead ? "font-black text-grey-dark" : "font-bold text-grey-dark"
                        }`}
                      >
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-grey-medium shrink-0">
                        {formatRelativeTime(item.timestamp)}
                      </span>
                    </div>

                    <p className="text-[11px] text-grey-medium mt-1 leading-relaxed line-clamp-2">
                      {item.message}
                    </p>

                    <div className="mt-1.5 flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-primary truncate max-w-[200px]">
                        🏥 {item.hospitalName}
                      </span>
                      <span className="text-primary font-bold hover:underline">
                        Lihat →
                      </span>
                    </div>
                  </div>

                  {/* Titik Penanda Belum Dibaca */}
                  {!item.isRead && (
                    <span className="w-2 h-2 rounded-full bg-red-600 shrink-0 self-center"></span>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer Dropdown */}
          <div className="px-4 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[11px]">
            <button
              onClick={() => {
                setOpen(false);
                router.push("/dashboard/riwayat-booking");
              }}
              className="text-grey-medium hover:text-primary font-semibold transition-colors cursor-pointer"
            >
              Riwayat Booking →
            </button>
            <button
              onClick={() => {
                setOpen(false);
                router.push("/dashboard/riwayat-donor");
              }}
              className="text-grey-medium hover:text-primary font-semibold transition-colors cursor-pointer"
            >
              Riwayat Donor →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
