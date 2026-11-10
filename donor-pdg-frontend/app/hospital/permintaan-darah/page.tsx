"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { hospitalService, HospitalData } from "@/service/hospitalService";

interface BloodRequestItem {
  id: number;
  userId?: number;
  userEmail?: string;
  namaPasien: string;
  identityNumber?: string;
  alamat?: string;
  telepon?: string;
  golonganDarah: string;
  jumlahKantong?: number;
  hospitalId?: number;
  hospitalName: string;
  rumahSakit?: string;
  hospitalAddress?: string;
  hospitalPhone?: string;
  tanggal: string;
  pickupDate?: string;
  pickupTime?: string;
  keterangan: string;
  referralLetter?: string | null;
  status: "pending" | "ready" | "completed" | "rejected";
  createdAt?: string;
}

// Seed / Initial Requests untuk memastikan faskes memiliki data percontohan jika local storage masih kosong
const defaultHospitalRequests: BloodRequestItem[] = [
  {
    id: 101,
    namaPasien: "Syahrul Gunawan Asri",
    identityNumber: "1371012345670001",
    alamat: "Gedung Bedah Teratai Lt. 2 Ruang 204",
    telepon: "081234567891",
    golonganDarah: "A+",
    jumlahKantong: 2,
    hospitalName: "RSUP Dr. M. Djamil",
    rumahSakit: "RSUP Dr. M. Djamil",
    tanggal: "12 November 2026",
    pickupDate: "2026-11-12",
    pickupTime: "08:00 - 10:00 WIB (Sesi Pagi)",
    keterangan: "Operasi bedah ortopedi darurat fraktur femur sinistra.",
    status: "pending",
    createdAt: new Date().toISOString(),
  },
  {
    id: 102,
    namaPasien: "Budi Santoso",
    identityNumber: "1371012345670002",
    alamat: "Ruang Rawat Inap Anak Melati No. 12",
    telepon: "081398765432",
    golonganDarah: "B+",
    jumlahKantong: 1,
    hospitalName: "Semen Padang Hospital",
    rumahSakit: "Semen Padang Hospital",
    tanggal: "13 November 2026",
    pickupDate: "2026-11-13",
    pickupTime: "10:00 - 12:00 WIB (Sesi Siang)",
    keterangan: "Transfusi darah rutin penderita thalassemia mayor Hb 6.8.",
    status: "ready",
    createdAt: new Date().toISOString(),
  },
  {
    id: 103,
    namaPasien: "Citra Kirana",
    identityNumber: "1371012345670003",
    alamat: "Kamar Bersalin Kebidanan Ruang 101",
    telepon: "082187654321",
    golonganDarah: "AB+",
    jumlahKantong: 2,
    hospitalName: "Semen Padang Hospital",
    rumahSakit: "Semen Padang Hospital",
    tanggal: "09 November 2026",
    pickupDate: "2026-11-09",
    pickupTime: "15:00 - 17:00 WIB (Sesi Sore)",
    keterangan: "Persiapan tindakan operasi caesar dengan riwayat anemia gestasional.",
    status: "completed",
    createdAt: new Date().toISOString(),
  },
  {
    id: 104,
    namaPasien: "Ahmad Fauzi",
    identityNumber: "1371012345670004",
    alamat: "ICU Pusat Lt. 1",
    telepon: "085274123456",
    golonganDarah: "O+",
    jumlahKantong: 3,
    hospitalName: "RSUP Dr. M. Djamil",
    rumahSakit: "RSUP Dr. M. Djamil",
    tanggal: "11 November 2026",
    pickupDate: "2026-11-11",
    pickupTime: "19:00 - 21:00 WIB (Darurat/Malam)",
    keterangan: "Perdarahan masif pasca kecelakaan lalu lintas.",
    status: "pending",
    createdAt: new Date().toISOString(),
  },
];

export default function HospitalPermintaanDarahPage() {
  const [hospital, setHospital] = useState<HospitalData | null>(null);
  const [requests, setRequests] = useState<BloodRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterBlood, setFilterBlood] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<BloodRequestItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Ambil profil RS dan data permohonan booking darah
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      let myHosp: HospitalData | null = null;
      try {
        myHosp = await hospitalService.getMyHospital();
        setHospital(myHosp);
      } catch (err) {
        console.warn("Gagal memuat profil RS login:", err);
      }

      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("local_blood_bookings");
        const localList: BloodRequestItem[] = raw ? JSON.parse(raw) : [];

        // Gabungkan data lokal dengan default mock
        const combined = [...localList];
        defaultHospitalRequests.forEach((seed) => {
          if (!combined.some((item) => item.id === seed.id)) {
            combined.push(seed);
          }
        });

        // Filter data khusus untuk rumah sakit yang sedang login
        const myHospName = (myHosp?.name || "").toLowerCase().trim();
        const myHospId = myHosp?.id;

        const filteredForThisHospital = combined.filter((item) => {
          if (!myHospName) return true; // Tampilkan semua jika data profil belum terhubung

          const itemName = (item.hospitalName || item.rumahSakit || "").toLowerCase().trim();
          if (item.hospitalId && myHospId && item.hospitalId === myHospId) return true;
          if (itemName.includes(myHospName) || myHospName.includes(itemName)) return true;

          // Pencocokan alias umum (misal M. Djamil / Djamil)
          if (myHospName.includes("djamil") && itemName.includes("djamil")) return true;
          if (myHospName.includes("semen padang") && itemName.includes("semen padang")) return true;
          if (myHospName.includes("rasidin") && itemName.includes("rasidin")) return true;

          return false;
        });

        setRequests(filteredForThisHospital);
      }
    } catch (err: any) {
      setError(err.message || "Gagal memuat data permohonan permintaan darah");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update Status Permohonan (Ready / Completed / Rejected)
  const handleUpdateStatus = (id: number, newStatus: "ready" | "completed" | "rejected") => {
    setActionLoadingId(id);
    setFeedback(null);

    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("local_blood_bookings");
        let localList: BloodRequestItem[] = raw ? JSON.parse(raw) : [];

        // Jika item belum ada di local_blood_bookings (berasal dari default seed), tambahkan ke local
        const existsInLocal = localList.some((item) => item.id === id);
        if (!existsInLocal) {
          const seedItem = defaultHospitalRequests.find((s) => s.id === id);
          if (seedItem) {
            localList.push({ ...seedItem, status: newStatus });
          }
        } else {
          localList = localList.map((item) => {
            if (item.id === id) {
              return { ...item, status: newStatus };
            }
            return item;
          });
        }

        localStorage.setItem("local_blood_bookings", JSON.stringify(localList));

        // Update state lokal
        setRequests((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
        );

        if (selectedItem && selectedItem.id === id) {
          setSelectedItem((prev) => (prev ? { ...prev, status: newStatus } : null));
        }

        const statusLabels: Record<string, string> = {
          ready: "Darah telah disiapkan dan SIAP DIAMBIL oleh keluarga pasien",
          completed: "Permintaan kantong darah telah SELESAI diserahkan",
          rejected: "Permintaan kantong darah telah DITOLAK",
        };

        setFeedback({
          type: "success",
          text: `Status berhasil diperbarui: ${statusLabels[newStatus]}!`,
        });
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err.message || "Gagal memperbarui status permintaan",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // Metrics
  const stats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === "pending").length;
    const ready = requests.filter((r) => r.status === "ready").length;
    const completed = requests.filter((r) => r.status === "completed").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    return { total, pending, ready, completed, rejected };
  }, [requests]);

  // Data terfilter
  const filteredRequests = useMemo(() => {
    return requests.filter((item) => {
      const matchStatus = filterStatus === "all" || item.status === filterStatus;
      const matchBlood =
        filterBlood === "all" ||
        item.golonganDarah === filterBlood ||
        item.golonganDarah.startsWith(filterBlood);

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (item.namaPasien || "").toLowerCase().includes(q) ||
        (item.telepon || "").toLowerCase().includes(q) ||
        (item.identityNumber || "").toLowerCase().includes(q) ||
        (item.golonganDarah || "").toLowerCase().includes(q) ||
        (item.keterangan || "").toLowerCase().includes(q);

      return matchStatus && matchBlood && matchSearch;
    });
  }, [requests, filterStatus, filterBlood, searchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
              Pelayanan Faskes
            </span>
            {hospital?.name && (
              <span className="text-xs font-semibold text-grey-dark flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                {hospital.name}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-extrabold text-grey-dark uppercase tracking-tight mt-1">
            Permohonan <span className="text-primary">Permintaan Darah Masuk</span>
          </h2>
          <p className="text-xs text-grey-medium mt-0.5">
            Kelola pesanan kantong darah dari pasien dan keluarga untuk persiapan transfusi darah di rumah sakit Anda.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/hospital/dashboard"
            className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-white border border-grey-medium/30 rounded-lg text-grey-dark hover:bg-grey-light/30 transition-colors"
          >
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
            </svg>
            <span>Cek Stok Darah RS</span>
          </Link>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-white border border-grey-medium/30 rounded-lg text-grey-dark hover:bg-grey-light/30 transition-colors disabled:opacity-50"
          >
            <svg className={`w-4 h-4 text-primary ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between shadow-xs ${
            feedback.type === "success"
              ? "bg-green-50 border border-green-200 text-green-700"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="font-bold ml-2">✕</button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-grey-medium uppercase tracking-wider">Total Pesanan</span>
            <div className="w-7 h-7 rounded-lg bg-gray-100 text-grey-dark flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black text-grey-dark mt-2">{stats.total}</div>
          <p className="text-[10px] text-grey-medium mt-0.5">Semua permohonan</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-xs bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Menunggu</span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{stats.pending}</div>
          <p className="text-[10px] text-amber-700 mt-0.5">Perlu konfirmasi faskes</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-xs bg-blue-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Siap Diambil</span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black text-blue-600 mt-2">{stats.ready}</div>
          <p className="text-[10px] text-blue-700 mt-0.5">Darah siap di lab RS</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-green-200/80 shadow-xs bg-green-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-green-700 uppercase tracking-wider">Selesai</span>
            <div className="w-7 h-7 rounded-lg bg-green-100 text-green-700 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black text-green-600 mt-2">{stats.completed}</div>
          <p className="text-[10px] text-green-700 mt-0.5">Darah telah diserahkan</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-red-200/80 shadow-xs bg-red-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider">Ditolak</span>
            <div className="w-7 h-7 rounded-lg bg-red-100 text-red-700 flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">{stats.rejected}</div>
          <p className="text-[10px] text-red-700 mt-0.5">Stok kosong / tdk sesuai</p>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-grey-medium/20 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {[
            { id: "all", label: `Semua (${stats.total})` },
            { id: "pending", label: `Menunggu (${stats.pending})` },
            { id: "ready", label: `Siap Diambil (${stats.ready})` },
            { id: "completed", label: `Selesai (${stats.completed})` },
            { id: "rejected", label: `Ditolak (${stats.rejected})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all ${
                filterStatus === tab.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-gray-100 text-grey-dark hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full md:w-80 relative flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Cari pasien, telp, NIK..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs border border-gray-300 rounded-xl pl-8 pr-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none"
            />
            <svg className="w-4 h-4 text-gray-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <select
            value={filterBlood}
            onChange={(e) => setFilterBlood(e.target.value)}
            className="text-xs border border-gray-300 rounded-xl px-2.5 py-2 font-bold focus:ring-2 focus:ring-primary focus:outline-none bg-white"
          >
            <option value="all">Semua Gol</option>
            <option value="A">Gol. A</option>
            <option value="B">Gol. B</option>
            <option value="AB">Gol. AB</option>
            <option value="O">Gol. O</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-grey-medium/20 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-grey-medium animate-pulse">
            Memuat daftar permohonan permintaan darah...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-12 text-center text-xs text-grey-medium">
            Tidak ada data permohonan permintaan darah yang sesuai dengan filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-grey-medium uppercase text-[11px] font-bold border-b border-gray-100">
                <tr>
                  <th className="py-3.5 px-4">Pasien & Pemohon</th>
                  <th className="py-3.5 px-4 text-center">Gol. Darah</th>
                  <th className="py-3.5 px-4 text-center">Jumlah</th>
                  <th className="py-3.5 px-4">Rencana Pengambilan</th>
                  <th className="py-3.5 px-4">Keperluan Medis</th>
                  <th className="py-3.5 px-4">Surat Rujukan</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Aksi Faskes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRequests.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-4 px-4 font-bold text-grey-dark">
                      <div className="text-sm font-bold text-grey-dark">{item.namaPasien}</div>
                      {item.identityNumber && (
                        <div className="text-[10px] font-mono text-gray-500 font-normal">NIK: {item.identityNumber}</div>
                      )}
                      <div className="text-[11px] font-normal text-grey-medium flex items-center gap-1 mt-0.5">
                        <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span>{item.telepon || "-"}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-red-50 text-red-700 font-extrabold text-xs border border-red-100">
                        {item.golonganDarah}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center font-black text-sm text-grey-dark">
                      {item.jumlahKantong || 1} <span className="text-[10px] font-normal text-grey-medium">Ktg</span>
                    </td>

                    <td className="py-4 px-4 text-grey-dark">
                      <span className="font-semibold block">{item.tanggal}</span>
                      <span className="text-primary text-[11px] font-medium block">{item.pickupTime || "-"}</span>
                    </td>

                    <td className="py-4 px-4 text-grey-medium max-w-xs">
                      <p className="line-clamp-2 leading-relaxed text-xs text-grey-dark">{item.keterangan}</p>
                    </td>

                    <td className="py-4 px-4">
                      {item.referralLetter ? (
                        <button
                          onClick={() => setPreviewImage(item.referralLetter!)}
                          className="inline-flex items-center gap-1.5 text-primary hover:underline font-bold text-[11px] bg-red-50 px-2.5 py-1 rounded-md border border-red-100"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span>Lihat Resep/RS</span>
                        </button>
                      ) : (
                        <span className="text-gray-400 italic text-[11px]">Tanpa Lampiran</span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-center">
                      {item.status === "ready" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                          Siap Diambil
                        </span>
                      )}
                      {item.status === "pending" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                          Menunggu
                        </span>
                      )}
                      {item.status === "completed" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                          <svg className="w-3 h-3 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Selesai
                        </span>
                      )}
                      {item.status === "rejected" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                          Ditolak
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        {item.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(item.id, "ready")}
                              disabled={actionLoadingId === item.id}
                              className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors shadow-2xs"
                              title="Setujui dan siapkan kantong darah di lab"
                            >
                              Siapkan Darah
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Tolak permintaan darah untuk ${item.namaPasien}?`)) {
                                  handleUpdateStatus(item.id, "rejected");
                                }
                              }}
                              disabled={actionLoadingId === item.id}
                              className="px-2 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-bold rounded-lg text-xs transition-colors"
                              title="Tolak permintaan darah"
                            >
                              Tolak
                            </button>
                          </>
                        )}

                        {item.status === "ready" && (
                          <button
                            onClick={() => {
                              if (confirm(`Tandai kantong darah untuk ${item.namaPasien} telah selesai diserahkan ke keluarga pasien?`)) {
                                handleUpdateStatus(item.id, "completed");
                              }
                            }}
                            disabled={actionLoadingId === item.id}
                            className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-xs transition-colors shadow-2xs"
                          >
                            Tandai Diserahkan
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedItem(item)}
                          className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-grey-dark hover:bg-gray-100 font-semibold text-xs transition-colors"
                        >
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-grey-dark">
                Detail Permohonan Permintaan #{selectedItem.id}
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 my-4 text-xs">
              <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                <div className="flex justify-between items-center">
                  <span className="text-grey-medium">Status Permohonan</span>
                  <div>
                    {selectedItem.status === "ready" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200">
                        Siap Diambil di Lab RS
                      </span>
                    )}
                    {selectedItem.status === "pending" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                        Menunggu Persetujuan Petugas
                      </span>
                    )}
                    {selectedItem.status === "completed" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                        Selesai Diserahkan
                      </span>
                    )}
                    {selectedItem.status === "rejected" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                        Ditolak
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between">
                  <span className="text-grey-medium">Rumah Sakit Tujuan</span>
                  <span className="font-bold text-primary">{selectedItem.hospitalName || hospital?.name}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-grey-medium">Waktu Pengambilan</span>
                  <span className="font-semibold text-grey-dark">
                    {selectedItem.tanggal} {selectedItem.pickupTime ? `(${selectedItem.pickupTime})` : ""}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-3">
                <h4 className="font-bold text-grey-dark text-xs uppercase tracking-wide">Data Pasien & Kebutuhan Darah</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-gray-50 rounded-lg">
                    <span className="block text-[10px] text-grey-medium">Nama Pasien</span>
                    <span className="font-bold text-grey-dark">{selectedItem.namaPasien}</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-lg">
                    <span className="block text-[10px] text-grey-medium">Golongan Darah</span>
                    <span className="font-black text-red-600 text-sm">{selectedItem.golonganDarah}</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-lg">
                    <span className="block text-[10px] text-grey-medium">Jumlah Dipesan</span>
                    <span className="font-bold text-grey-dark">{selectedItem.jumlahKantong || 1} Kantong</span>
                  </div>
                  <div className="p-2.5 bg-gray-50 rounded-lg">
                    <span className="block text-[10px] text-grey-medium">No. Telepon Pemohon</span>
                    <span className="font-semibold text-grey-dark">{selectedItem.telepon || "-"}</span>
                  </div>
                </div>

                {selectedItem.alamat && (
                  <div className="p-2.5 bg-gray-50 rounded-lg">
                    <span className="block text-[10px] text-grey-medium">Alamat / Ruangan Pasien</span>
                    <span className="font-medium text-grey-dark">{selectedItem.alamat}</span>
                  </div>
                )}

                <div className="p-2.5 bg-gray-50 rounded-lg">
                  <span className="block text-[10px] text-grey-medium">Diagnosa Medis / Keperluan</span>
                  <span className="font-medium text-grey-dark leading-relaxed">{selectedItem.keterangan}</span>
                </div>
              </div>

              {selectedItem.referralLetter && (
                <div className="border-t border-gray-100 pt-3">
                  <h4 className="font-bold text-grey-dark text-xs uppercase tracking-wide mb-1.5">Lampiran Dokumen</h4>
                  <button
                    onClick={() => {
                      const file = selectedItem.referralLetter!;
                      setSelectedItem(null);
                      setPreviewImage(file);
                    }}
                    className="w-full py-2 px-3 bg-primary/10 text-primary border border-primary/20 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span>Buka Pratinjau Surat Rujukan Dokter</span>
                  </button>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
              {selectedItem.telepon && (
                <a
                  href={`https://wa.me/${selectedItem.telepon.replace(/^0/, "62").replace(/\D/g, "")}?text=Halo%20Bapak%2FIbu%2C%20kami%20dari%20Bank%20Darah%20${encodeURIComponent(hospital?.name || "Rumah Sakit")}%20mengonfirmasi%20pemesanan%20darah%20pasien%20${encodeURIComponent(selectedItem.namaPasien)}.`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Chat WhatsApp</span>
                </a>
              )}

              <div className="flex items-center gap-2 ml-auto">
                {selectedItem.status === "pending" && (
                  <button
                    onClick={() => handleUpdateStatus(selectedItem.id, "ready")}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
                  >
                    Siapkan Darah
                  </button>
                )}

                {selectedItem.status === "ready" && (
                  <button
                    onClick={() => handleUpdateStatus(selectedItem.id, "completed")}
                    className="px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-xs"
                  >
                    Tandai Selesai
                  </button>
                )}

                <button
                  onClick={() => setSelectedItem(null)}
                  className="bg-grey-dark text-white text-xs px-4 py-2 rounded-xl hover:bg-black font-semibold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REFERRAL LETTER PREVIEW MODAL */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-bold text-base text-grey-dark">Lampiran Dokumen Surat Rujukan Dokter</h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                ✕
              </button>
            </div>

            <div className="my-4 max-h-[70vh] overflow-auto flex items-center justify-center bg-gray-50 rounded-xl p-2">
              {previewImage.startsWith("data:application/pdf") ? (
                <iframe src={previewImage} className="w-full h-[60vh] rounded-lg" title="PDF Preview" />
              ) : (
                <img
                  src={previewImage}
                  alt="Surat Rujukan"
                  className="max-h-[60vh] w-auto object-contain rounded-lg shadow-sm"
                />
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href={previewImage}
                target="_blank"
                rel="noreferrer"
                download="surat_rujukan.jpg"
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              >
                Buka di Tab Baru ↗
              </a>
              <button
                onClick={() => setPreviewImage(null)}
                className="bg-grey-dark text-white text-xs px-4 py-2 rounded-lg hover:bg-black font-medium"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

