"use client";

import React, { useEffect, useState } from "react";
import ModalConfirm from "@/components/ui/ModalConfirm";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function GolDarahPage() {
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [view, setView] = useState<"list" | "form">("list");

  // Form Input States
  const [name, setName] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Ambil data rumah sakit dari backend
  const loadHospitals = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const data = await hospitalService.getAll();
      setHospitals(data);
    } catch (err) {
      console.error("Gagal mengambil data rumah sakit:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals(false);
    const onFocus = () => loadHospitals(true);
    window.addEventListener("focus", onFocus);
    const interval = setInterval(() => loadHospitals(true), 15000);
    return () => {
      window.removeEventListener("focus", onFocus);
      clearInterval(interval);
    };
  }, []);

  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaveModalOpen(true);
  };

  const confirmSave = async () => {
    setIsSaveModalOpen(false);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("address", address);
      formData.append("phone", phone || "0751-00000");

      if (imageFile) {
        formData.append("image", imageFile);
      }

      await hospitalService.create(formData);
      
      // Reset form
      setName("");
      setAddress("");
      setPhone("");
      setImageFile(null);

      // Refresh list
      await loadHospitals();
      setView("list");
    } catch (err: any) {
      alert(err.message || "Gagal menyimpan data rumah sakit");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (id: number) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete !== null) {
      try {
        await hospitalService.delete(itemToDelete);
        await loadHospitals();
      } catch (err: any) {
        alert(err.message || "Gagal menghapus rumah sakit");
      }
    }
    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const filteredHospitals = hospitals.filter((h) =>
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    h.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-grey-light p-4 sm:p-6 md:p-8">
        {view === "list" && (
          <div>
            <div className="flex justify-between items-center mb-5 sm:mb-8">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                <span className="text-grey-dark">DAFTAR </span>
                <span className="text-primary">RUMAH SAKIT & STOK DARAH</span>
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              {/* Search */}
              <div className="relative w-full sm:max-w-sm">
                <input
                  type="text"
                  placeholder="Cari rumah sakit..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-md border border-grey-medium/50 py-2 pl-4 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => loadHospitals(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-grey-dark hover:bg-gray-50 transition-colors cursor-pointer"
                  title="Segarkan Data Stok"
                >
                  <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Refresh</span>
                </button>
                <button
                  onClick={() => setView("form")}
                  className="flex-1 sm:flex-none flex items-center justify-center space-x-2 rounded bg-[#00c93a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00a830] cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Tambah Rumah Sakit</span>
                </button>
              </div>
            </div>

            {/* Loading Indicator */}
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
                <p className="mt-2 text-sm text-grey-dark">Memuat data rumah sakit...</p>
              </div>
            ) : filteredHospitals.length === 0 ? (
              <div className="text-center py-12 text-sm text-grey-medium">
                Tidak ada data rumah sakit. Klik &ldquo;Tambah Rumah Sakit&rdquo; untuk menambahkan.
              </div>
            ) : (
              /* Table */
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[780px]">
                  <thead className="bg-grey-light/50 text-grey-dark font-semibold">
                    <tr>
                      <th className="px-4 py-3 rounded-l-md text-center w-28">Gambar</th>
                      <th className="px-4 py-3 text-left">Rumah Sakit & Kontak</th>
                      <th className="px-4 py-3 text-center">Ketersediaan Stok Darah (8 Subtipe Rhesus)</th>
                      <th className="px-4 py-3 rounded-r-md text-center w-20">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-grey-light/50">
                    {filteredHospitals.map((hospital) => {
                      const aPos = hospital.stock_a_pos ?? hospital.stock_a ?? 0;
                      const aNeg = hospital.stock_a_neg ?? 0;
                      const bPos = hospital.stock_b_pos ?? hospital.stock_b ?? 0;
                      const bNeg = hospital.stock_b_neg ?? 0;
                      const abPos = hospital.stock_ab_pos ?? hospital.stock_ab ?? 0;
                      const abNeg = hospital.stock_ab_neg ?? 0;
                      const oPos = hospital.stock_o_pos ?? hospital.stock_o ?? 0;
                      const oNeg = hospital.stock_o_neg ?? 0;
                      const totalStock = aPos + aNeg + bPos + bNeg + abPos + abNeg + oPos + oNeg;

                      const bloodGroups = [
                        { posLabel: "A+", pos: aPos, negLabel: "A-", neg: aNeg, box: "bg-red-50/50 border-red-100", labelColor: "text-red-700" },
                        { posLabel: "B+", pos: bPos, negLabel: "B-", neg: bNeg, box: "bg-blue-50/50 border-blue-100", labelColor: "text-blue-700" },
                        { posLabel: "AB+", pos: abPos, negLabel: "AB-", neg: abNeg, box: "bg-purple-50/50 border-purple-100", labelColor: "text-purple-700" },
                        { posLabel: "O+", pos: oPos, negLabel: "O-", neg: oNeg, box: "bg-amber-50/50 border-amber-100", labelColor: "text-amber-700" },
                      ];

                      return (
                        <tr key={hospital.id} className="hover:bg-grey-light/20 transition-colors">
                          <td className="px-4 py-4 text-center align-top">
                            <img
                              src={hospitalService.getImageUrl(hospital.image)}
                              alt={hospital.name}
                              className="h-16 w-24 object-cover rounded-lg shadow-xs mx-auto border border-gray-100"
                            />
                            <span className="mt-1.5 inline-block text-[10px] font-bold bg-gray-100 text-grey-dark px-2 py-0.5 rounded-full">
                              Total: {totalStock} ktg
                            </span>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <p className="font-bold text-grey-dark text-sm">{hospital.name}</p>
                            <p className="text-xs text-grey-medium mt-1 leading-relaxed">{hospital.address}</p>
                            <p className="text-xs text-primary font-semibold mt-1">{hospital.phone}</p>
                          </td>
                          <td className="px-4 py-4 align-top">
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                              {bloodGroups.map((g) => (
                                <div key={g.posLabel} className={`rounded-xl border p-2 space-y-1 ${g.box}`}>
                                  <div className="flex items-center justify-between bg-white px-2 py-1 rounded-lg border border-gray-100 text-xs">
                                    <span className={`font-black ${g.labelColor}`}>{g.posLabel}</span>
                                    <span className="font-bold text-grey-dark">
                                      {g.pos} <span className="text-[10px] font-normal text-grey-medium">kantong</span>
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between bg-white px-2 py-1 rounded-lg border border-gray-100 text-xs">
                                    <span className={`font-black ${g.labelColor}`}>{g.negLabel}</span>
                                    <span className="font-bold text-grey-dark">
                                      {g.neg} <span className="text-[10px] font-normal text-grey-medium">kantong</span>
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-4 text-center align-top">
                            <div className="flex items-center justify-center space-x-2">
                              {/* Delete Button */}
                              <button
                                onClick={() => handleDeleteClick(hospital.id)}
                                className="rounded-lg bg-primary p-2 text-white hover:bg-primary/90 transition shadow-xs cursor-pointer"
                                title="Hapus Rumah Sakit"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M3 6h18" />
                                  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {view === "form" && (
          <form onSubmit={handleSaveClick}>
            <div className="mb-8">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">INPUT DAFTAR </span>
                <span className="text-primary">RUMAH SAKIT BARU</span>
              </h2>

              <div className="space-y-4 max-w-xl">
                {/* Upload Image Area */}
                <label className="border-2 border-dashed border-grey-medium/50 rounded-lg p-8 flex flex-col items-center justify-center text-grey-medium hover:bg-grey-light/30 transition-colors cursor-pointer bg-grey-light/10 block">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <span className="font-semibold text-grey-dark text-sm">
                    {imageFile ? imageFile.name : "Unggah Foto Rumah Sakit"}
                  </span>
                  <span className="text-xs text-grey-medium mt-0.5">JPG / PNG Maks 5 MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setImageFile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="block text-xs font-semibold text-grey-dark mb-1">Nama Rumah Sakit</label>
                  <input
                    type="text"
                    placeholder="Contoh: RSUD Padang"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-grey-dark mb-1">Alamat Lengkap</label>
                  <input
                    type="text"
                    placeholder="Contoh: Jl. Bagindo Aziz Chan No. 1"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-grey-dark mb-1">Nomor Telepon</label>
                  <input
                    type="tel"
                    placeholder="Contoh: 0751-123456"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:space-x-1">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto rounded bg-primary px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Rumah Sakit"}
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className="w-full sm:w-auto rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Reusable Confirm Modals */}
      <ModalConfirm
        isOpen={isSaveModalOpen}
        title="Konfirmasi Tambah Rumah Sakit"
        message="Data rumah sakit baru akan disimpan ke database."
        onConfirm={confirmSave}
        onCancel={() => setIsSaveModalOpen(false)}
      />

      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Konfirmasi Hapus Rumah Sakit"
        message="Data rumah sakit dan stok darahnya akan dihapus permanen dari sistem."
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}
