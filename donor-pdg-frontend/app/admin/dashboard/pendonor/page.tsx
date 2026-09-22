"use client";

import React, { useState, useMemo } from "react";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";

// Dummy Data
const initialPendingData = [
  { id: 1, name: "Syahrul Gunawan Asri", bloodType: "A", dateRegister: "20 Januari 2024", dateExecute: "25 Januari 2024", status: "pending" },
  { id: 2, name: "Budi Santoso", bloodType: "B", dateRegister: "21 Januari 2024", dateExecute: "26 Januari 2024", status: "pending" },
  { id: 3, name: "Andi Saputra", bloodType: "O", dateRegister: "22 Januari 2024", dateExecute: "27 Januari 2024", status: "pending" },
];

const initialDetailData = [
  { id: 4, name: "Citra Kirana", bloodType: "AB", dateRegister: "18 Januari 2024", dateExecute: "23 Januari 2024", status: "selesai" },
  { id: 5, name: "Dewi Lestari", bloodType: "A", dateRegister: "19 Januari 2024", dateExecute: "24 Januari 2024", status: "batal" },
];

export default function PendonorPage() {
  const [view, setView] = useState<"daftar" | "data">("daftar");
  const [search, setSearch] = useState("");
  
  const [pendingData, setPendingData] = useState(initialPendingData);
  const [detailData, setDetailData] = useState(initialDetailData);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const handleSearch = (val: string) => {
    setSearch(val);
  };

  const handleDelete = (id: number) => {
    setSelectedId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (selectedId !== null) {
      setPendingData(prev => prev.filter(item => item.id !== selectedId));
    }
    setIsDeleteModalOpen(false);
    setSelectedId(null);
  };

  const handleApprove = (id: number) => {
    const itemToApprove = pendingData.find(item => item.id === id);
    if (itemToApprove) {
      // Remove from pending
      setPendingData(prev => prev.filter(item => item.id !== id));
      // Add to detail with status selesai
      setDetailData(prev => [{ ...itemToApprove, status: "selesai" }, ...prev]);
    }
  };

  const filteredPending = useMemo(() => {
    return pendingData.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [pendingData, search]);

  const filteredDetail = useMemo(() => {
    return detailData.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [detailData, search]);

  if (view === "data") {
    return (
      <TableCard
        titlePrimary="DATA"
        titleSecondary="PENDONOR DARAH"
        showBackButton={true}
        onBack={() => { setView("daftar"); setSearch(""); }}
        onSearch={handleSearch}
        searchPlaceholder="Cari nama"
      >
        <table className="w-full text-left border-collapse min-w-[800px] mt-4">
          <thead>
            <tr className="bg-grey-light/30 border-b border-grey-medium/30">
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark">Nama</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tipe Gol Darah</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tanggal Pendaftaran</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tanggal Pelaksanaan</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredDetail.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-grey-medium">
                  Tidak ada data ditemukan.
                </td>
              </tr>
            ) : (
              filteredDetail.map((item) => (
                <tr key={item.id} className="border-b border-grey-medium/20 hover:bg-grey-light/10 transition-colors">
                  <td className="py-4 px-4 text-sm text-grey-dark font-medium">{item.name}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.bloodType}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.dateRegister}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.dateExecute}</td>
                  <td className="py-4 px-4 text-center">
                    {item.status === "selesai" ? (
                      <span className="inline-flex items-center space-x-1 bg-[#00E500] text-white px-3 py-1.5 rounded text-xs font-semibold cursor-default">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        <span>Selesai</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 bg-primary text-white px-3 py-1.5 rounded text-xs font-semibold cursor-default">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" x2="6" y1="6" y2="18"/>
                          <line x1="6" x2="18" y1="6" y2="18"/>
                        </svg>
                        <span>Batal</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableCard>
    );
  }

  return (
    <>
      <TableCard
        titlePrimary="DAFTAR"
        titleSecondary="PENDONOR DARAH"
        onSearch={handleSearch}
        searchPlaceholder="Cari nama"
        actionButton={
          <button 
            onClick={() => { setView("data"); setSearch(""); }}
            className="flex items-center space-x-2 bg-[#0099FF] hover:bg-[#007acc] text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span>Lihat Data</span>
          </button>
        }
      >
        <table className="w-full text-left border-collapse min-w-[800px] mt-4">
          <thead>
            <tr className="bg-grey-light/30 border-b border-grey-medium/30">
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark">Nama</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tipe Gol Darah</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tanggal Pendaftaran</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Tanggal Pelaksanaan</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredPending.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-grey-medium">
                  Tidak ada pendaftaran ditemukan.
                </td>
              </tr>
            ) : (
              filteredPending.map((item) => (
                <tr key={item.id} className="border-b border-grey-medium/20 hover:bg-grey-light/10 transition-colors">
                  <td className="py-4 px-4 text-sm text-grey-dark font-medium">{item.name}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.bloodType}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.dateRegister}</td>
                  <td className="py-4 px-4 text-sm text-grey-dark text-center">{item.dateExecute}</td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button 
                        onClick={() => handleApprove(item.id)}
                        className="p-1.5 bg-[#00E500] hover:bg-[#00CC00] text-white rounded transition-colors"
                        title="Setujui"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 bg-primary hover:bg-primary/90 text-white rounded transition-colors"
                        title="Tolak / Hapus"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" x2="6" y1="6" y2="18"/>
                          <line x1="6" x2="18" y1="6" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableCard>

      <ModalConfirm
        isOpen={isDeleteModalOpen}
        title="Anda yakin ingin menghapus?"
        subtitle="Data yang dihapus akan hilang selamanya!"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
