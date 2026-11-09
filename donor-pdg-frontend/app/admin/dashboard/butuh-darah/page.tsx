"use client";

import React, { useState, useMemo } from "react";
import TableCard from "@/components/ui/TableCard";
import ModalConfirm from "@/components/ui/ModalConfirm";

// Dummy Data
const initialTableData = [
  { id: 1, name: "Syahrul Gunawan Asri", title: "Dibutuhkan segera Golongan darah A...", date: "20 Januari 2024" },
  { id: 2, name: "Budi Santoso", title: "Dibutuhkan segera Golongan darah B...", date: "21 Januari 2024" },
  { id: 3, name: "Andi Saputra", title: "Dibutuhkan segera Golongan darah O...", date: "22 Januari 2024" },
];

const initialGridData = [
  { id: 1, title: "Dibutuhkan 5 kantong darah golongan A, Lubeg sekitarnya", author: "Syahrul M", phone: "089577908854" },
  { id: 2, title: "Dibutuhkan 2 kantong darah golongan AB, Kuranji sekitarnya", author: "Syahrul M", phone: "089577908854" },
  { id: 3, title: "Dibutuhkan 7 kantong darah golongan O, Tabing sekitarnya", author: "Syahrul M", phone: "089577908854" },
];

export default function ButuhDarahPage() {
  const [view, setView] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  
  // States for data
  const [tableData, setTableData] = useState(initialTableData);
  const [gridData, setGridData] = useState(initialGridData);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const handleDelete = (id: number) => {
    setSelectedId(id);
    setIsDeleteModalOpen(true);
  };

  const handleApprove = (id: number) => {
    // Simulasi approve, pindahkan dari daftar permintaan (table)
    setTableData(prev => prev.filter(item => item.id !== id));
  };

  const confirmDelete = () => {
    if (selectedId !== null) {
      if (view === "table") {
        setTableData(prev => prev.filter(item => item.id !== selectedId));
      } else {
        setGridData(prev => prev.filter(item => item.id !== selectedId));
      }
    }
    setIsDeleteModalOpen(false);
    setSelectedId(null);
  };

  const filteredTableData = useMemo(() => {
    return tableData.filter(item => 
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [tableData, search]);

  const filteredGridData = useMemo(() => {
    return gridData.filter(item => 
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.author.toLowerCase().includes(search.toLowerCase()) ||
      item.phone.includes(search)
    );
  }, [gridData, search]);

  if (view === "grid") {
    return (
      <>
        <TableCard
          titlePrimary="DAFTAR POSTINGAN"
          titleSecondary="TERVERIFIKASI"
          showBackButton={true}
          onBack={() => { setView("table"); setSearch(""); }}
          onSearch={setSearch}
          searchPlaceholder="Cari nama/no hp"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {filteredGridData.length === 0 ? (
              <div className="col-span-full text-center py-10 text-grey-medium">
                Tidak ada data ditemukan.
              </div>
            ) : (
              filteredGridData.map((item) => (
                <div key={item.id} className="border border-grey-medium/30 rounded-xl overflow-hidden hover:shadow-md transition-shadow relative group">
                  <div className="h-40 bg-grey-light/50 flex items-center justify-center relative">
                    <span className="text-xl font-bold text-grey-dark opacity-30">Donor.Pdg</span>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-primary text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18"/>
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-sm text-grey-dark mb-4 line-clamp-2 leading-snug flex-grow">{item.title}</h3>
                    <div className="flex justify-between items-center text-[10px] text-grey-medium mt-auto">
                      <span>Oleh: {item.author}</span>
                      <span>Hub : {item.phone}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </TableCard>

        <ModalConfirm
          isOpen={isDeleteModalOpen}
          title="Anda yakin ingin menghapus?"
          subtitle="Daftar yang dihapus akan hilang selamanya!"
          onConfirm={confirmDelete}
          onCancel={() => setIsDeleteModalOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <TableCard
        titlePrimary="DAFTAR"
        titleSecondary="PERMINTAAN POSTINGAN"
        onSearch={setSearch}
        searchPlaceholder="Cari nama/no hp"
        actionButton={
          <button 
            onClick={() => { setView("grid"); setSearch(""); }}
            className="flex items-center space-x-2 bg-[#0099FF] hover:bg-[#007acc] text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            <span>Lihat Postingan</span>
          </button>
        }
      >
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-grey-light/30 border-b border-grey-medium/30">
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark">Gambar</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark">Nama</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Judul</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark">Tanggal Permintaan</th>
              <th className="py-3 px-4 font-semibold text-sm text-grey-dark text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredTableData.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-grey-medium">
                  Tidak ada permintaan ditemukan.
                </td>
              </tr>
            ) : (
              filteredTableData.map((item) => (
                <tr key={item.id} className="border-b border-grey-medium/20 hover:bg-grey-light/10 transition-colors">
                  <td className="py-3 px-4">
                    <div className="w-32 h-16 bg-grey-light/50 flex items-center justify-center rounded overflow-hidden">
                      <span className="text-[10px] font-bold text-grey-dark opacity-30">Donor.Pdg</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-grey-dark">{item.name}</td>
                  <td className="py-3 px-4 text-sm text-grey-dark text-center max-w-[200px] truncate" title={item.title}>{item.title}</td>
                  <td className="py-3 px-4 text-sm text-grey-dark">{item.date}</td>
                  <td className="py-3 px-4 text-center">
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
        subtitle="Permintaan yang dihapus akan hilang selamanya!"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
}
