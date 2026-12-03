"use client";

import React, { useState, useEffect, useMemo } from "react";
import { adminUserService } from "@/service/adminUserService";
import { UserProfile } from "@/service/authService";
import { formatIndonesianDate } from "@/utils/formatDate";
import { API_BASE_URL } from "@/service/api";

export default function VerifikasiUserPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Modal states
  const [selectedKtpUser, setSelectedKtpUser] = useState<UserProfile | null>(null);
  const [rejectingUser, setRejectingUser] = useState<UserProfile | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  const loadUsers = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError("");
      const data = await adminUserService.getUsers({ role: "user" });
      setUsers(data);
    } catch (err: any) {
      if (!silent) setError(err.message || "Gagal memuat data pengguna");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(false);
    const onFocus = () => loadUsers(true);
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => loadUsers(true), 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchStatus =
        filterStatus === "all" ||
        (filterStatus === "pending" && (u.status === "pending" || !u.status)) ||
        u.status === filterStatus;

      const q = search.toLowerCase();
      const matchSearch =
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.nik || "").toLowerCase().includes(q);

      return matchStatus && matchSearch;
    });
  }, [users, filterStatus, search]);

  const totalAll = users.length;
  const totalPending = users.filter((u) => u.status === "pending" || !u.status).length;
  const totalApproved = users.filter((u) => u.status === "approved").length;
  const totalRejected = users.filter((u) => u.status === "rejected").length;

  const handleApprove = async (user: UserProfile) => {
    if (!confirm(`Apakah Anda yakin ingin menyetujui akun "${user.name}"? Setelah disetujui, user dapat langsung login ke sistem.`)) {
      return;
    }

    try {
      setProcessingId(user.id);
      setError("");
      await adminUserService.verifyUser(user.id, "approved");
      setSuccessMsg(`Akun "${user.name}" berhasil disetujui.`);
      setTimeout(() => setSuccessMsg(""), 4000);
      loadUsers();
    } catch (err: any) {
      setError(err.message || "Gagal menyetujui akun pengguna");
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectModal = (user: UserProfile) => {
    setRejectingUser(user);
    setRejectReason("Foto KTP buram atau tidak terbaca jelas");
  };

  const handleConfirmReject = async () => {
    if (!rejectingUser) return;
    if (!rejectReason.trim()) {
      alert("Harap masukkan alasan penolakan pendaftaran.");
      return;
    }

    try {
      setProcessingId(rejectingUser.id);
      setError("");
      await adminUserService.verifyUser(rejectingUser.id, "rejected", rejectReason);
      setSuccessMsg(`Pendaftaran akun "${rejectingUser.name}" berhasil ditolak.`);
      setTimeout(() => setSuccessMsg(""), 4000);
      setRejectingUser(null);
      loadUsers();
    } catch (err: any) {
      setError(err.message || "Gagal menolak akun pengguna");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteUser = async (user: UserProfile) => {
    if (!confirm(`PERINGATAN: Apakah Anda yakin ingin menghapus akun spam/penyusup "${user.name}" secara permanen?`)) {
      return;
    }

    try {
      setProcessingId(user.id);
      setError("");
      await adminUserService.deleteUser(user.id);
      setSuccessMsg(`Akun "${user.name}" berhasil dihapus dari sistem.`);
      setTimeout(() => setSuccessMsg(""), 4000);
      loadUsers();
    } catch (err: any) {
      setError(err.message || "Gagal menghapus akun pengguna");
    } finally {
      setProcessingId(null);
    }
  };

  const formatBloodDisplay = (bt?: string, rh?: string) => {
    if (!bt) return "-";
    if (bt.includes("+") || bt.includes("-")) return bt;
    return `${bt}${rh || "+"}`;
  };

  const getKtpUrl = (path?: string) => {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const baseUrl = API_BASE_URL.replace(/\/api$/, "");
    return `${baseUrl}/${path.replace(/^\//, "")}`;
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Disetujui
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            Menunggu Verifikasi
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title & Info Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            <span className="text-grey-dark">VALIDASI & VERIFIKASI </span>
            <span className="text-primary">AKUN PENDONOR</span>
          </h1>
          <p className="text-xs sm:text-sm text-grey-medium mt-1">
            Pemeriksaan keabsahan dokumen KTP dan data NIK calon pengguna sebelum diizinkan mengakses fitur donor & pemesanan darah.
          </p>
        </div>

        <button
          onClick={() => loadUsers(false)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-grey-dark bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
        >
          <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Success Alert */}
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs sm:text-sm flex items-center gap-2 animate-in fade-in duration-200">
          <svg className="w-4 h-4 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs sm:text-sm text-center">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-xs text-grey-medium mb-1">Total Pendaftar</p>
          <p className="text-2xl font-black text-grey-dark">{totalAll}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-amber-700 font-semibold">Menunggu Verifikasi</p>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
          </div>
          <p className="text-2xl font-black text-amber-600">{totalPending}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-green-200 bg-green-50/20 shadow-xs">
          <p className="text-xs text-green-700 mb-1">Akun Disetujui</p>
          <p className="text-2xl font-black text-green-600">{totalApproved}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-200 bg-red-50/20 shadow-xs">
          <p className="text-xs text-red-700 mb-1">Pendaftaran Ditolak</p>
          <p className="text-2xl font-black text-red-600">{totalRejected}</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <input
              type="text"
              placeholder="Cari nama, NIK, no telp, atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-gray-50/50 py-2 pl-9 pr-4 text-xs sm:text-sm text-grey-dark outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary shadow-xs"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-grey-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" strokeWidth={2} />
                <path d="m21 21-4.3-4.3" strokeWidth={2} strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Filter Status Tabs */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "all", label: "Semua Akun" },
              { id: "pending", label: `Perlu Validasi (${totalPending})` },
              { id: "approved", label: "Disetujui" },
              { id: "rejected", label: "Ditolak" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  filterStatus === tab.id
                    ? "bg-primary text-white shadow-xs"
                    : "bg-gray-100 text-grey-dark hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Section */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-xs border border-gray-200 p-12 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
          <p className="mt-3 text-sm text-grey-dark">Memuat data pengguna...</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-xs border border-gray-200 overflow-hidden">
          {/* Mobile Cards View */}
          <div className="md:hidden divide-y divide-gray-100">
            {filteredUsers.length === 0 ? (
              <div className="py-12 px-4 text-center text-sm text-grey-medium">
                Tidak ada pendaftar pengguna yang sesuai filter saat ini.
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isPending = user.status === "pending" || !user.status;
                const isApproved = user.status === "approved";
                const isRejected = user.status === "rejected";
                const isProcessing = processingId === user.id;

                return (
                  <div key={`mob-${user.id}`} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center text-primary font-bold text-sm shrink-0">
                          {user.profile_image ? (
                            <img src={getKtpUrl(user.profile_image)} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            user.name?.charAt(0).toUpperCase() || "U"
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-grey-dark text-sm truncate">{user.name}</p>
                          <p className="text-[11px] text-grey-medium truncate">{user.email}</p>
                          <p className="text-[11px] text-grey-medium">{user.phone}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center justify-center min-w-9 h-8 px-2 rounded-lg bg-red-100 text-primary font-black text-xs shrink-0">
                        {formatBloodDisplay(user.blood_type, user.rhesus)}
                      </span>
                    </div>

                    <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-grey-dark">
                          NIK: {user.nik || "Belum diisi"}
                        </span>
                        {getStatusBadge(user.status)}
                      </div>
                      <p className="text-[11px] text-grey-medium line-clamp-2">{user.address || "Alamat belum diisi"}</p>
                      {isRejected && user.rejection_reason && (
                        <p className="text-[11px] text-red-600 font-medium">Ket: {user.rejection_reason}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {user.ktp_image && (
                        <button
                          onClick={() => setSelectedKtpUser(user)}
                          className="px-3 py-1.5 bg-red-50 text-primary border border-red-200 rounded-lg text-xs font-semibold"
                        >
                          Cek KTP
                        </button>
                      )}
                      {!isProcessing && !isApproved && (
                        <button
                          onClick={() => handleApprove(user)}
                          className="flex-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold"
                        >
                          Setujui
                        </button>
                      )}
                      {!isProcessing && isPending && (
                        <button
                          onClick={() => openRejectModal(user)}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-xs font-semibold"
                        >
                          Tolak
                        </button>
                      )}
                      {!isProcessing && (
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg ml-auto"
                          title="Hapus Akun"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse min-w-[850px]">
              <thead className="bg-[#cc2b3e] text-white font-semibold">
                <tr>
                  <th className="px-4 py-3.5">Calon Pendonor</th>
                  <th className="px-4 py-3.5">Identitas KTP & Kontak</th>
                  <th className="px-4 py-3.5 text-center">Gol. Darah</th>
                  <th className="px-4 py-3.5 text-center">Dokumen KTP</th>
                  <th className="px-4 py-3.5 text-center">Tgl Daftar</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-4 py-3.5 text-center">Aksi Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-grey-medium">
                      Tidak ada pendaftar pengguna yang sesuai filter saat ini.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const isPending = user.status === "pending" || !user.status;
                    const isApproved = user.status === "approved";
                    const isRejected = user.status === "rejected";
                    const isProcessing = processingId === user.id;

                    return (
                      <tr key={user.id} className="hover:bg-gray-50/70 transition-colors">
                        {/* Calon Pendonor */}
                        <td className="px-4 py-3.5 align-top">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 overflow-hidden flex items-center justify-center text-primary font-bold text-sm shrink-0">
                              {user.profile_image ? (
                                <img
                                  src={getKtpUrl(user.profile_image)}
                                  alt={user.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                user.name?.charAt(0).toUpperCase() || "U"
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-grey-dark text-sm">{user.name}</p>
                              <p className="text-xs text-grey-medium">{user.email}</p>
                              <p className="text-[11px] text-grey-medium mt-0.5">{user.phone}</p>
                            </div>
                          </div>
                        </td>

                        {/* Identitas KTP */}
                        <td className="px-4 py-3.5 align-top max-w-xs">
                          <div className="space-y-0.5">
                            <p className="font-mono text-xs font-bold text-grey-dark">
                              NIK: {user.nik || <span className="text-gray-400 font-normal italic">Belum diisi</span>}
                            </p>
                            <p className="text-[11px] text-grey-medium">
                              {user.gender === "L" || user.gender === "Laki-laki" ? "Laki-laki" : user.gender === "P" || user.gender === "Perempuan" ? "Perempuan" : user.gender || "-"} • {user.birth_date || "-"}
                            </p>
                            <p className="text-[11px] text-grey-dark/80 line-clamp-2" title={user.address}>
                              {user.address || <span className="text-gray-400 italic">Alamat belum diisi</span>}
                            </p>
                          </div>
                        </td>

                        {/* Golongan Darah */}
                        <td className="px-4 py-3.5 text-center align-top">
                          <span className="inline-flex items-center justify-center min-w-9 h-9 px-2 rounded-xl bg-red-100 text-primary font-black text-xs shadow-xs">
                            {formatBloodDisplay(user.blood_type, user.rhesus)}
                          </span>
                        </td>

                        {/* Dokumen Foto KTP */}
                        <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                          {user.ktp_image ? (
                            <button
                              onClick={() => setSelectedKtpUser(user)}
                              className="group inline-flex flex-col items-center gap-1 text-[11px] text-primary font-semibold hover:underline"
                            >
                              <div className="w-12 h-8 rounded border border-gray-300 overflow-hidden bg-gray-100 group-hover:border-primary transition-colors">
                                <img
                                  src={getKtpUrl(user.ktp_image)}
                                  alt="KTP Thumbnail"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                Cek KTP
                              </span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-gray-400 italic">Tidak ada foto</span>
                          )}
                        </td>

                        {/* Tgl Daftar */}
                        <td className="px-4 py-3.5 text-center align-top text-grey-dark whitespace-nowrap text-xs">
                          {user.created_at ? formatIndonesianDate(user.created_at) : "-"}
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                          {getStatusBadge(user.status)}
                          {isRejected && user.rejection_reason && (
                            <p className="text-[10px] text-red-600 mt-1 max-w-[150px] truncate" title={user.rejection_reason}>
                              Ket: {user.rejection_reason}
                            </p>
                          )}
                        </td>

                        {/* Aksi Verifikasi */}
                        <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                          {isProcessing ? (
                            <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent"></div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              {/* Tombol Setujui */}
                              {!isApproved && (
                                <button
                                  onClick={() => handleApprove(user)}
                                  className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
                                  title="Setujui Akun Pengguna"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                  </svg>
                                  <span>Setujui</span>
                                </button>
                              )}

                              {/* Status sudah terverifikasi */}
                              {isApproved && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-green-50 text-green-700 text-[11px] font-bold border border-green-200">
                                  ✓ Terverifikasi
                                </span>
                              )}

                              {/* Tombol Tolak hanya muncul jika masih pending (belum diverifikasi) */}
                              {isPending && (
                                <button
                                  onClick={() => openRejectModal(user)}
                                  className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                                  title="Tolak Akun Pengguna"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                  <span>Tolak</span>
                                </button>
                              )}

                              {/* Tombol Hapus Akun (Spam) */}
                              <button
                                onClick={() => handleDeleteUser(user)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Hapus Akun Spam / Palsu"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Preview KTP & Verifikasi Data */}
      {selectedKtpUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-extrabold text-base text-grey-dark">Pemeriksaan Berkas KTP</h3>
                <p className="text-xs text-grey-medium">Cocokkan NIK & Nama pendaftar dengan dokumen fisik KTP</p>
              </div>
              <button
                onClick={() => setSelectedKtpUser(null)}
                className="text-gray-400 hover:text-gray-600 p-1 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* User Comparison Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs">
              <div>
                <span className="text-[10px] text-grey-medium block">Nama Lengkap</span>
                <span className="font-bold text-grey-dark">{selectedKtpUser.name}</span>
              </div>
              <div>
                <span className="text-[10px] text-grey-medium block">NIK Terdaftar</span>
                <span className="font-mono font-bold text-primary">{selectedKtpUser.nik || "-"}</span>
              </div>
              <div>
                <span className="text-[10px] text-grey-medium block">Gol. Darah</span>
                <span className="font-bold text-grey-dark">{formatBloodDisplay(selectedKtpUser.blood_type, selectedKtpUser.rhesus)}</span>
              </div>
              <div>
                <span className="text-[10px] text-grey-medium block">Tanggal Lahir</span>
                <span className="font-medium text-grey-dark">{selectedKtpUser.birth_date || "-"}</span>
              </div>
            </div>

            {/* High-res Image Preview */}
            <div className="max-h-[55vh] overflow-auto rounded-xl border border-gray-200 bg-gray-900 flex items-center justify-center p-2">
              <img
                src={getKtpUrl(selectedKtpUser.ktp_image)}
                alt={`KTP ${selectedKtpUser.name}`}
                className="max-h-[50vh] w-auto object-contain rounded"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-grey-medium">
                Status saat ini: {getStatusBadge(selectedKtpUser.status)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedKtpUser(null)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-xl"
                >
                  Tutup
                </button>
                {selectedKtpUser.status !== "approved" && (
                  <button
                    onClick={() => {
                      const u = selectedKtpUser;
                      setSelectedKtpUser(null);
                      handleApprove(u);
                    }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    Setujui Akun Ini
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Penolakan (Reject Modal) */}
      {rejectingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-red-600 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Tolak Pendaftaran Akun</span>
              </h3>
              <button
                onClick={() => setRejectingUser(null)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-grey-medium">
              Anda akan menolak pendaftaran akun atas nama <strong className="text-grey-dark">{rejectingUser.name}</strong> ({rejectingUser.email}). Pendaftar tidak dapat login ke sistem.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-grey-dark block">
                Pilih atau Tulis Alasan Penolakan:
              </label>
              {[
                "Foto KTP buram atau tidak terbaca jelas",
                "NIK tidak sesuai dengan data identitas kependudukan",
                "Foto KTP terindikasi tidak asli / manipulasi data",
                "Format data alamat atau tanggal lahir tidak valid",
              ].map((opt) => (
                <label
                  key={opt}
                  className="flex items-center gap-2 text-xs text-grey-dark p-2 rounded-lg hover:bg-gray-50 border border-gray-100 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="reasonPreset"
                    checked={rejectReason === opt}
                    onChange={() => setRejectReason(opt)}
                    className="accent-primary"
                  />
                  <span>{opt}</span>
                </label>
              ))}

              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Tulis alasan khusus penolakan..."
                className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary mt-2"
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setRejectingUser(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-grey-dark text-xs font-semibold rounded-xl"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Konfirmasi Tolak Akun
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

