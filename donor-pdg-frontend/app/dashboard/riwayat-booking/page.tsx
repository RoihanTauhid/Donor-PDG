"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { authService, UserProfile } from "@/service/authService";
import { bookingService, BloodBookingData } from "@/service/bookingService";
import { API_BASE_URL } from "@/service/api";
import { formatIndonesianDate } from "@/utils/formatDate";

interface BookingRecord {
  id: number;
  userId?: number;
  userEmail?: string;
  namaPasien: string;
  identityNumber?: string;
  alamat?: string;
  telepon?: string;
  golonganDarah: string;
  jumlahKantong?: number;
  tanggal: string;
  pickupDate?: string;
  pickupTime?: string;
  keterangan: string;
  rumahSakit?: string;
  hospitalName?: string;
  hospitalAddress?: string;
  hospitalPhone?: string;
  referralLetter?: string | null;
  status?: "pending" | "ready" | "completed" | "rejected";
  createdAt?: string;
}

export default function RiwayatBookingPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookingList, setBookingList] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedBloodType, setSelectedBloodType] = useState("all");
  const [selectedDetail, setSelectedDetail] = useState<BookingRecord | null>(null);

  const getFileUrl = (path?: string | null) => {
    if (!path) return "";
    if (path.startsWith("http") || path.startsWith("data:")) return path;
    const baseUrl = API_BASE_URL.replace(/\/api$/, "");
    return `${baseUrl}/${path.replace(/^\//, "")}`;
  };

  useEffect(() => {
    const fetchUserDataAndBookings = async () => {
      try {
        setLoading(true);
        const [profileRes, bookingsRes] = await Promise.allSettled([
          authService.getProfile(),
          bookingService.getMyBookings(),
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value) {
          setProfile(profileRes.value);
        }

        if (bookingsRes.status === "fulfilled" && bookingsRes.value) {
          const mapped: BookingRecord[] = bookingsRes.value.map((item: BloodBookingData) => ({
            id: item.id,
            userId: item.user_id,
            userEmail: item.user?.email,
            namaPasien: item.patient_name,
            identityNumber: item.identity_number,
            alamat: item.address,
            telepon: item.phone,
            golonganDarah: item.blood_type,
            jumlahKantong: item.quantity,
            tanggal: item.pickup_date || item.created_at,
            pickupDate: item.pickup_date,
            pickupTime: item.pickup_time,
            rumahSakit: item.hospital?.name || "Rumah Sakit",
            hospitalName: item.hospital?.name || "Rumah Sakit",
            hospitalAddress: item.hospital?.address || "",
            hospitalPhone: item.hospital?.phone || "",
            referralLetter: item.referral_letter || null,
            keterangan: item.medical_history || "Pemesanan kantong darah untuk kebutuhan pasien.",
            status: item.status,
            createdAt: item.created_at,
          }));
          setBookingList(mapped);
        } else {
          setBookingList([]);
        }
      } catch (err) {
        console.error("Gagal memuat riwayat booking:", err);
        setBookingList([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserDataAndBookings();
  }, []);

  const filteredBookings = bookingList.filter((item) => {
    const matchSearch =
      item.namaPasien.toLowerCase().includes(search.toLowerCase()) ||
      item.keterangan.toLowerCase().includes(search.toLowerCase()) ||
      item.golonganDarah.toLowerCase().includes(search.toLowerCase()) ||
      (item.rumahSakit && item.rumahSakit.toLowerCase().includes(search.toLowerCase()));

    const matchBlood = selectedBloodType === "all" || item.golonganDarah === selectedBloodType;
    return matchSearch && matchBlood;
  });

  const total = bookingList.length;
  const pendingCount = bookingList.filter((i) => i.status === "pending" || !i.status).length;
  const readyCount = bookingList.filter((i) => i.status === "ready").length;
  const completedCount = bookingList.filter((i) => i.status === "completed").length;

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "ready":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            Siap Diambil
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Selesai
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Sedang Diproses
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto sm:px-4">
      {/* Header */}
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-1">
            <span className="text-grey-dark">RIWAYAT </span>
            <span className="text-primary">BOOKING SAYA</span>
          </h2>
          <p className="text-xs sm:text-sm text-grey-medium">
            Pantau status verifikasi dan kesiapan kantong darah yang telah Anda pesan secara mandiri.
          </p>
        </div>

        <Link
          href="/dashboard/booking-darah"
          className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Pesan Darah Baru</span>
        </Link>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border border-grey-medium/20 shadow-xs">
          <p className="text-xs text-grey-medium mb-1">Total Booking Saya</p>
          <p className="text-2xl font-black text-grey-dark">{loading ? "..." : total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200/80 shadow-xs bg-amber-50/20">
          <p className="text-xs text-amber-700 mb-1">Sedang Diproses</p>
          <p className="text-2xl font-black text-amber-600">{loading ? "..." : pendingCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-blue-200/80 shadow-xs bg-blue-50/20">
          <p className="text-xs text-blue-700 mb-1">Siap Diambil</p>
          <p className="text-2xl font-black text-blue-600">{loading ? "..." : readyCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200/80 shadow-xs bg-green-50/20">
          <p className="text-xs text-green-700 mb-1">Selesai</p>
          <p className="text-2xl font-black text-green-600">{loading ? "..." : completedCount}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-6">
        <div className="relative w-full sm:max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-grey-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" strokeWidth={2} />
              <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Cari pasien atau rincian booking Anda..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-grey-medium/30 bg-white py-2 pl-10 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-xs"
          />
        </div>

        {/* Blood Type Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-grey-medium mr-1 hidden lg:inline">Golongan:</span>
          {["all", "A", "B", "AB", "O"].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedBloodType(type)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                selectedBloodType === type
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-grey-dark border border-grey-medium/30 hover:border-primary"
              }`}
            >
              {type === "all" ? "Semua" : `Gol. ${type}`}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Empty State */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 overflow-hidden shadow-xs">
        {loading ? (
          <div className="py-16 text-center text-grey-medium">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs sm:text-sm">Memuat data riwayat booking Anda...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="py-16 px-4 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-50 text-primary rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-grey-dark mb-1">Belum Ada Riwayat Booking</h3>
            <p className="text-xs sm:text-sm text-grey-medium leading-relaxed mb-6">
              Anda belum pernah mengajukan pemesanan kantong darah. Data riwayat pemesanan darah khusus akun Anda akan tampil di sini setelah Anda mengisi form booking.
            </p>
            <Link
              href="/dashboard/booking-darah"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Pesan Kantong Darah Sekarang</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-grey-medium/15">
              {filteredBookings.map((item) => (
                <div key={`mob-${item.id}`} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-grey-dark truncate">{item.namaPasien}</h4>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-red-50 text-primary border border-primary/20 shrink-0">
                          {item.golonganDarah}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-grey-medium truncate mt-0.5">
                        🏥 {item.rumahSakit || item.hospitalName || "Rumah Sakit"}
                      </p>
                    </div>
                    <div className="shrink-0">{getStatusBadge(item.status)}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-gray-50/80 p-2.5 rounded-xl border border-gray-100 text-xs">
                    <div>
                      <span className="text-[10px] text-grey-medium block">Jumlah</span>
                      <span className="font-bold text-grey-dark">{item.jumlahKantong || 1} Kantong</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-grey-medium block">Tgl Kebutuhan</span>
                      <span className="font-bold text-grey-dark block">{formatIndonesianDate(item.tanggal)}</span>
                      {item.pickupTime && (
                        <span className="text-[10px] text-primary font-semibold">{item.pickupTime}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <p className="text-[11px] text-grey-medium truncate flex-1">{item.keterangan}</p>
                    <button
                      onClick={() => setSelectedDetail(item)}
                      className="text-primary font-bold text-xs px-3.5 py-1.5 rounded-lg border border-primary/25 bg-red-50/40 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                    >
                      Lihat Detail →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-primary text-white">
                  <th className="py-3.5 px-4 font-semibold">Nama Pasien</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Gol. Darah</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Jumlah</th>
                  <th className="py-3.5 px-4 font-semibold">Rumah Sakit Tujuan</th>
                  <th className="py-3.5 px-4 font-semibold">Tanggal Kebutuhan</th>
                  <th className="py-3.5 px-4 font-semibold">Keterangan</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-grey-medium/10">
                {filteredBookings.map((item) => (
                  <tr key={item.id} className="hover:bg-grey-light/20 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-grey-dark whitespace-nowrap">
                      {item.namaPasien}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-50 text-primary border border-primary/20">
                        {item.golonganDarah}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap font-bold text-grey-dark text-xs">
                      {item.jumlahKantong || 1} Ktg
                    </td>
                    <td className="py-3.5 px-4 text-grey-dark whitespace-nowrap text-xs font-semibold">
                      {item.rumahSakit || item.hospitalName || "Rumah Sakit"}
                    </td>
                    <td className="py-3.5 px-4 text-grey-dark whitespace-nowrap text-xs">
                      {formatIndonesianDate(item.tanggal)}
                      {item.pickupTime && (
                        <span className="block text-[10px] text-primary">{item.pickupTime}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-grey-medium max-w-xs truncate text-xs">
                      {item.keterangan}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedDetail(item)}
                        className="text-primary hover:text-primary/80 font-semibold text-xs px-2.5 py-1 rounded-md hover:bg-red-50 transition-colors"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-grey-medium/20 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-grey-medium/20">
              <h3 className="text-lg font-bold text-grey-dark">Detail Pemesanan Darah Anda</h3>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-grey-medium hover:text-grey-dark p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Nama Pasien:</span>
                <span className="font-bold text-grey-dark">{selectedDetail.namaPasien}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Golongan Darah & Jumlah:</span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-red-50 text-primary border border-primary/20">
                    {selectedDetail.golonganDarah}
                  </span>
                  <span className="font-bold text-grey-dark">({selectedDetail.jumlahKantong || 1} Kantong)</span>
                </div>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Rumah Sakit Tujuan:</span>
                <span className="font-bold text-primary">{selectedDetail.rumahSakit || selectedDetail.hospitalName || "Rumah Sakit"}</span>
              </div>
              {selectedDetail.hospitalAddress && (
                <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                  <span className="text-grey-medium">Alamat RS:</span>
                  <span className="text-grey-dark text-right max-w-xs">{selectedDetail.hospitalAddress}</span>
                </div>
              )}
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Rencana Pengambilan:</span>
                <span className="font-semibold text-grey-dark">
                  {formatIndonesianDate(selectedDetail.tanggal)} {selectedDetail.pickupTime ? `(${selectedDetail.pickupTime})` : ""}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-grey-medium/10">
                <span className="text-grey-medium">Status Pemesanan:</span>
                <div>{getStatusBadge(selectedDetail.status)}</div>
              </div>
              <div className="pt-1">
                <p className="text-grey-medium mb-1 font-semibold">Keperluan / Keterangan Medis:</p>
                <div className="p-3 bg-grey-light/30 rounded-xl text-grey-dark leading-relaxed text-xs">
                  {selectedDetail.keterangan}
                </div>
              </div>

              {selectedDetail.referralLetter && (
                <div className="pt-2">
                  <p className="text-grey-medium mb-1 font-semibold">Lampiran Surat Rujukan Dokter:</p>
                  <a
                    href={getFileUrl(selectedDetail.referralLetter)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline bg-red-50 px-3 py-1.5 rounded-lg border border-red-100"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>Buka Pratinjau Surat Rujukan</span>
                  </a>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-grey-medium/20 flex gap-3">
              <button
                onClick={() => setSelectedDetail(null)}
                className="flex-1 py-2.5 rounded-xl border border-grey-medium/30 font-semibold text-grey-dark hover:bg-grey-light/40 transition-colors text-xs sm:text-sm"
              >
                Tutup
              </button>
              {selectedDetail.hospitalPhone && (
                selectedDetail.hospitalPhone.replace(/\D/g, "").startsWith("08") ? (
                  <a
                    href={`https://wa.me/${selectedDetail.hospitalPhone.replace(/^0/, "62").replace(/\D/g, "")}?text=Halo%20${encodeURIComponent(selectedDetail.rumahSakit || "Faskes")}%2C%20saya%20ingin%20mengonfirmasi%20pengambilan%20booking%20darah%20pasien%20${encodeURIComponent(selectedDetail.namaPasien)}%20golongan%20${encodeURIComponent(selectedDetail.golonganDarah)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs sm:text-sm"
                  >
                    <span>Chat Faskes (WA)</span>
                  </a>
                ) : (
                  <a
                    href={`tel:${selectedDetail.hospitalPhone.replace(/[^0-9+]/g, "")}`}
                    className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs sm:text-sm"
                  >
                    <span>Telepon ({selectedDetail.hospitalPhone})</span>
                  </a>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
