"use client";

import React, { useState } from "react";
import ModalConfirm from "@/components/ui/ModalConfirm";

// Dummy data
const initialHospitals = [
  {
    id: 1,
    name: "Semen Padang Hospital",
    address: "Jl. By Pass, Padang Timur",
    image: "https://placehold.co/100x60/f2f2f2/a0a0a0?text=SPH",
    bloodStocks: { A: 16, B: 5, AB: 11, O: 5 },
  },
  {
    id: 2,
    name: "Semen Padang Hospital",
    address: "Jl. By Pass, Padang Timur",
    image: "https://placehold.co/100x60/f2f2f2/a0a0a0?text=SPH",
    bloodStocks: { A: 16, B: 5, AB: 11, O: 5 },
  }
];

export default function GolDarahPage() {
  const [hospitals, setHospitals] = useState(initialHospitals);
  
  // Jika hospitals kosong, otomatis ke form, jika tidak, ke list
  const [view, setView] = useState<"list" | "form">(hospitals.length > 0 ? "list" : "form");

  // Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaveModalOpen(true);
  };

  const confirmSave = () => {
    setIsSaveModalOpen(false);
    // Logic save disini (sementara kita kembalikan ke list view)
    setView("list");
  };

  const handleDeleteClick = (id: number) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete !== null) {
      const newHospitals = hospitals.filter((h) => h.id !== itemToDelete);
      setHospitals(newHospitals);
      if (newHospitals.length === 0) setView("form");
    }
    setIsDeleteModalOpen(false);
    setItemToDelete(null);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-grey-light p-8">
        
        {view === "list" && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold tracking-tight">
                <span className="text-grey-dark">DAFTAR </span>
                <span className="text-primary">RUMAH SAKIT</span>
              </h2>
            </div>

            <div className="flex justify-between items-center mb-6">
              {/* Search */}
              <div className="relative w-full max-w-sm">
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Cari rumah sakit"
                  className="w-full rounded-md border border-grey-medium/50 py-2 pl-4 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Tambah Button */}
              <button
                onClick={() => setView("form")}
                className="flex items-center space-x-2 rounded bg-[#00c93a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#00a830]"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" x2="12" y1="5" y2="19" />
                  <line x1="5" x2="19" y1="12" y2="12" />
                </svg>
                <span>Tambah Daftar</span>
              </button>
            </div>

            {/* Table */}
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
                  {hospitals.map((hospital) => (
                    <tr key={hospital.id} className="hover:bg-grey-light/20 transition-colors">
                      <td className="px-4 py-4 text-center">
                        <img src={hospital.image} alt={hospital.name} className="h-16 w-24 object-cover rounded shadow-sm mx-auto" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <p className="font-semibold text-grey-dark">{hospital.name}</p>
                        <p className="text-xs text-grey-medium mt-1">{hospital.address}</p>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex flex-col text-grey-dark space-y-1">
                          <span>A</span>
                          <span>B</span>
                          <span>AB</span>
                          <span>O</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex flex-col text-grey-dark space-y-1 font-medium">
                          <span>{hospital.bloodStocks.A}</span>
                          <span>{hospital.bloodStocks.B}</span>
                          <span>{hospital.bloodStocks.AB}</span>
                          <span>{hospital.bloodStocks.O}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          {/* Edit */}
                          <button className="rounded bg-[#2b8aed] p-2 text-white hover:bg-[#2074cc]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                              <path d="m15 5 4 4" />
                            </svg>
                          </button>
                          {/* Delete */}
                          <button 
                            onClick={() => handleDeleteClick(hospital.id)}
                            className="rounded bg-primary p-2 text-white hover:bg-primary/90"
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
          </div>
        )}

        {view === "form" && (
          <form onSubmit={handleSaveClick}>
            <div className="mb-10">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">INPUT DAFTAR </span>
                <span className="text-primary">RUMAH SAKIT</span>
              </h2>
              
              <div className="space-y-4 max-w-xl">
                {/* Upload Image Area */}
                <div className="border-2 border-dashed border-grey-medium/50 rounded-lg p-10 flex flex-col items-center justify-center text-grey-medium hover:bg-grey-light/30 transition-colors cursor-pointer bg-grey-light/10">
                   <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  <span className="font-semibold text-grey-dark">Unggah Foto</span>
                  <span className="text-xs">Maks 5 MB</span>
                </div>

                <input type="text" placeholder="Nama" required className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                
                <div className="relative">
                  <input type="text" placeholder="Alamat" required className="w-full rounded-md border border-grey-medium/50 py-2.5 pl-4 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium pointer-events-none">
                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">INPUT KETERSEDIAAN </span>
                <span className="text-primary">GOLONGAN DARAH</span>
              </h2>

              <div className="max-w-xl">
                 <div className="flex justify-between items-center text-xs font-semibold text-grey-dark mb-3 px-4">
                   <span>Tipe Gol Darah</span>
                   <span>Jumlah Tersedia</span>
                 </div>
                 
                 <div className="space-y-3">
                   {["A", "B", "AB", "O"].map((tipe) => (
                     <div key={tipe} className="flex justify-between items-center bg-grey-light/30 rounded-md p-3 border border-grey-light">
                       <span className="font-bold text-grey-dark w-10 text-center">{tipe}</span>
                       <input 
                         type="number" 
                         min="0"
                         defaultValue="0"
                         className="w-20 rounded border border-grey-medium/50 px-2 py-1 text-center text-sm text-grey-dark outline-none focus:border-primary"
                       />
                     </div>
                   ))}
                 </div>
              </div>
            </div>

            <div className="mt-10 flex space-x-4">
              <button type="submit" className="rounded bg-primary px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
                Simpan
              </button>
              {hospitals.length > 0 && (
                <button 
                  type="button" 
                  onClick={() => setView("list")}
                  className="rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Reusable Confirm Modals */}
      <ModalConfirm
        isOpen={isSaveModalOpen}
        title="Anda yakin ingin menyimpan?"
        onConfirm={confirmSave}
        onCancel={() => setIsSaveModalOpen(false)}
      />

      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Anda yakin ingin menghapus?"
        message="Data yang dihapus akan hilang selamanya"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
}
