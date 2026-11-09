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
  const loadHospitals = async () => {
    try {
      setLoading(true);
      const data = await hospitalService.getAll();
      setHospitals(data);
    } catch (err) {
      console.error("Gagal mengambil data rumah sakit:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHospitals();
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
      formData.append("phone", phone || "081234567890");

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
      <div className="bg-white rounded-xl shadow-sm border border-grey-light p-8">
        {view === "list" && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold tracking-tight">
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

              {/* Tambah Button */}
              <button
                onClick={() => setView("form")}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded bg-[#00c93a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00a830]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Tambah Rumah Sakit</span>
              </button>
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
                <table className="w-full text-sm text-left">
                  <thead className="bg-grey-light/50 text-grey-dark font-semibold">
                    <tr>
                      <th className="px-4 py-3 rounded-l-md text-center">Gambar</th>
                      <th className="px-4 py-3 text-center">Nama/Alamat</th>
                      <th className="px-4 py-3 text-center">Tipe Gol Darah</th>
                      <th className="px-4 py-3 text-center">Jumlah Tersedia</th>
                      <th className="px-4 py-3 rounded-r-md text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-grey-light/50">
                    {filteredHospitals.map((hospital) => (
                      <tr key={hospital.id} className="hover:bg-grey-light/20 transition-colors">
                        <td className="px-4 py-4 text-center">
                          <img
                            src={hospitalService.getImageUrl(hospital.image)}
                            alt={hospital.name}
                            className="h-16 w-24 object-cover rounded shadow-xs mx-auto border border-gray-100"
                          />
                        </td>
                        <td className="px-4 py-4 text-center">
                          <p className="font-semibold text-grey-dark">{hospital.name}</p>
                          <p className="text-xs text-grey-medium mt-1">{hospital.address}</p>
                          <p className="text-xs text-primary font-medium mt-0.5">{hospital.phone}</p>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col text-grey-dark space-y-1 font-semibold text-xs">
                            <span className="text-red-600">Gol. A</span>
                            <span className="text-blue-600">Gol. B</span>
                            <span className="text-purple-600">Gol. AB</span>
                            <span className="text-amber-600">Gol. O</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col text-grey-dark space-y-1 font-medium text-xs">
                            <span>
                              <strong>{(hospital.stock_a_pos ?? hospital.stock_a ?? 0) + (hospital.stock_a_neg ?? 0)}</strong> ktg{" "}
                              <span className="text-[10px] text-grey-medium font-normal">
                                (Rh+ {hospital.stock_a_pos ?? hospital.stock_a ?? 0} / Rh- {hospital.stock_a_neg ?? 0})
                              </span>
                            </span>
                            <span>
                              <strong>{(hospital.stock_b_pos ?? hospital.stock_b ?? 0) + (hospital.stock_b_neg ?? 0)}</strong> ktg{" "}
                              <span className="text-[10px] text-grey-medium font-normal">
                                (Rh+ {hospital.stock_b_pos ?? hospital.stock_b ?? 0} / Rh- {hospital.stock_b_neg ?? 0})
                              </span>
                            </span>
                            <span>
                              <strong>{(hospital.stock_ab_pos ?? hospital.stock_ab ?? 0) + (hospital.stock_ab_neg ?? 0)}</strong> ktg{" "}
                              <span className="text-[10px] text-grey-medium font-normal">
                                (Rh+ {hospital.stock_ab_pos ?? hospital.stock_ab ?? 0} / Rh- {hospital.stock_ab_neg ?? 0})
                              </span>
                            </span>
                            <span>
                              <strong>{(hospital.stock_o_pos ?? hospital.stock_o ?? 0) + (hospital.stock_o_neg ?? 0)}</strong> ktg{" "}
                              <span className="text-[10px] text-grey-medium font-normal">
                                (Rh+ {hospital.stock_o_pos ?? hospital.stock_o ?? 0} / Rh- {hospital.stock_o_neg ?? 0})
                              </span>
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteClick(hospital.id)}
                              className="rounded bg-primary p-2 text-white hover:bg-primary/90 transition shadow-xs"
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
                    ))}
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

            <div className="mt-8 flex space-x-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded bg-primary px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan Rumah Sakit"}
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className="rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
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
