import React from "react";

export default function AdminDashboardPage() {
  // Dummy Data for Table
  const tableData = [
    { id: 1, nama: "Syahrul Gunawan Asri", golDarah: "A", tglDaftar: "20 Januari 2024", tglLaksana: "25 Januari 2024", status: "Selesai" },
    { id: 2, nama: "Syahrul Gunawan Asri", golDarah: "A", tglDaftar: "20 Januari 2024", tglLaksana: "25 Januari 2024", status: "Selesai" },
    { id: 3, nama: "Syahrul Gunawan Asri", golDarah: "A", tglDaftar: "20 Januari 2024", tglLaksana: "25 Januari 2024", status: "Selesai" },
    { id: 4, nama: "Syahrul Gunawan Asri", golDarah: "A", tglDaftar: "20 Januari 2024", tglLaksana: "25 Januari 2024", status: "Batal" },
    { id: 5, nama: "Syahrul Gunawan Asri", golDarah: "A", tglDaftar: "20 Januari 2024", tglLaksana: "25 Januari 2024", status: "Selesai" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          <span className="text-grey-dark">DASH</span>
          <span className="text-primary">BOARD</span>
        </h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1 */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[#a62130] p-6 text-white shadow-md">
          {/* Decorative Pattern / Wave Placeholder */}
          <div className="absolute top-0 right-0 opacity-20">
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
              <path d="M0 20C50 20 50 120 100 120" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">25</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium">Darah Tersedia</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[#a62130] p-6 text-white shadow-md">
          <div className="absolute top-0 right-0 opacity-20">
            <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" />
              <path d="M0 20C50 20 50 120 100 120" stroke="white" strokeWidth="2" strokeDasharray="2 4" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">55</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium">Kasus Ditangani</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

        {/* Card 3 (Darker for emphasis) */}
        <div className="relative overflow-hidden rounded-xl bg-[#8c1723] p-6 text-white shadow-md">
          <div className="absolute top-0 right-0 opacity-20">
             <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">14</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium text-white/90">Kasus Belum Ditangani !</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[#a62130] p-6 text-white shadow-md">
          <div className="absolute top-0 right-0 opacity-20">
             <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">250</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium">Pendonor Darah</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

        {/* Card 5 */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[#a62130] p-6 text-white shadow-md">
          <div className="absolute top-0 right-0 opacity-20">
             <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">550</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium">Booking Darah</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

        {/* Card 6 */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary to-[#a62130] p-6 text-white shadow-md">
           <div className="absolute top-0 right-0 opacity-20">
             <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 0C50 0 50 100 100 100" stroke="white" strokeWidth="2" strokeDasharray="2 4" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <h2 className="text-5xl font-bold mb-2">140</h2>
            <div className="flex justify-between items-end">
              <p className="text-sm font-medium">Postingan dan Artikel</p>
              <ArrowUpRightIcon />
            </div>
          </div>
        </div>

      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-grey-light p-6">
        <h2 className="text-xl font-bold mb-6">
          <span className="text-grey-dark">DATA </span>
          <span className="text-primary">PENDONOR DARAH</span>
        </h2>
        
        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium">
               <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
               </svg>
             </div>
            <input
              type="text"
              placeholder="Cari nama"
              className="w-full rounded-md border border-grey-medium/50 py-2 pl-4 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-grey-light/50 text-grey-dark font-semibold">
              <tr>
                <th className="px-4 py-3 rounded-l-md">Nama</th>
                <th className="px-4 py-3 text-center">Tipe Gol Darah</th>
                <th className="px-4 py-3 text-center">Tanggal Pendaftaran</th>
                <th className="px-4 py-3 text-center">Tanggal Pelaksanaan</th>
                <th className="px-4 py-3 text-center rounded-r-md">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-grey-light/50">
              {tableData.map((row) => (
                <tr key={row.id} className="hover:bg-grey-light/20 transition-colors">
                  <td className="px-4 py-4 text-grey-dark font-medium">{row.nama}</td>
                  <td className="px-4 py-4 text-center text-grey-dark">{row.golDarah}</td>
                  <td className="px-4 py-4 text-center text-grey-dark">{row.tglDaftar}</td>
                  <td className="px-4 py-4 text-center text-grey-dark">{row.tglLaksana}</td>
                  <td className="px-4 py-4 text-center">
                    {row.status === "Selesai" ? (
                      <button className="inline-flex items-center space-x-1 rounded bg-[#00c93a] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#00a830]">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>Selesai</span>
                      </button>
                    ) : (
                      <button className="inline-flex items-center space-x-1 rounded bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-primary/90">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
                        <span>Batal</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Load More Button */}
        <div className="mt-8 flex justify-center">
          <button className="rounded-md border border-grey-dark px-6 py-2 text-sm font-semibold text-grey-dark transition-colors hover:bg-grey-light/50">
            Lihat Selengkapnya
          </button>
        </div>
        
      </div>
    </div>
  );
}

// Helper Icon for Cards
function ArrowUpRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-80">
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}
