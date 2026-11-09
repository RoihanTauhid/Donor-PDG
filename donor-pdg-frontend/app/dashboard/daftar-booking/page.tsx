"use client";

import React, { useState, useEffect } from "react";
import { formatIndonesianDate } from "@/utils/formatDate";

const initialBookingData = [
  {
    id: 1,
    namaPasien: "Imam Rahmad",
    golonganDarah: "O",
    tanggal: "11 Februari 2024",
    keterangan: "Pasien menderita penyakit yang membutuhkan transfusi darah secara rutin."
  },
  {
    id: 2,
    namaPasien: "Siti Rahmawati",
    golonganDarah: "A",
    tanggal: "12 Februari 2024",
    keterangan: "Kebutuhan pasca operasi melahirkan di RSUP M Djamil."
  },
  {
    id: 3,
    namaPasien: "Budi Pratama",
    golonganDarah: "B",
    tanggal: "14 Februari 2024",
    keterangan: "Kebutuhan transfusi rutin thalasemia."
  },
  {
    id: 4,
    namaPasien: "Ahmad Fauzi",
    golonganDarah: "AB",
    tanggal: "15 Februari 2024",
    keterangan: "Penanganan anemia gravis di RSUD dr. Rasidin."
  },
];

export default function DaftarBookingPage() {
  const [search, setSearch] = useState("");
  const [bookings, setBookings] = useState(initialBookingData);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const local = JSON.parse(localStorage.getItem("local_blood_bookings") || "[]");
        if (local && local.length > 0) {
          const formattedLocal = local.map((item: any) => ({
            ...item,
            tanggal: formatIndonesianDate(item.tanggal),
          }));
          setBookings([...formattedLocal, ...initialBookingData]);
        }
      } catch (err) {
        console.error("Gagal membaca booking lokal:", err);
      }
    }
  }, []);

  const filteredBookings = bookings.filter((b) =>
    b.namaPasien.toLowerCase().includes(search.toLowerCase()) ||
    b.golonganDarah.toLowerCase().includes(search.toLowerCase()) ||
    (b.keterangan && b.keterangan.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="mb-6 md:mb-10">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-6 md:mb-8 text-center md:text-left">
          <span className="text-grey-dark">DAFTAR BOOKING </span>
          <span className="text-primary">DARAH</span>
        </h2>
        
        <div className="flex justify-center w-full">
          <div className="relative w-full max-w-xl">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-grey-medium">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Cari Nama Pasien atau Golongan Darah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-grey-medium/30 bg-white py-2.5 pl-12 pr-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto shadow-sm">
        <table className="w-full text-center">
          <thead>
            <tr className="bg-[#cc2b3e] text-white text-xs md:text-sm">
              <th className="py-4 px-4 font-semibold text-left md:rounded-tl-xl">Nama Pasien</th>
              <th className="py-4 px-4 font-semibold">Golongan Darah</th>
              <th className="py-4 px-4 font-semibold md:text-center text-right md:rounded-none rounded-tr-xl">Tanggal Kebutuhan Darah</th>
              <th className="py-4 px-4 font-semibold text-left hidden md:table-cell rounded-tr-xl">Keterangan Pasien</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-sm text-grey-medium">
                  Tidak ada data booking yang cocok.
                </td>
              </tr>
            ) : (
              filteredBookings.map((item, idx) => (
                <tr key={idx} className="border-b border-grey-medium/30 text-grey-dark text-xs md:text-[15px] font-medium">
                  <td className="py-6 px-4 text-left whitespace-nowrap">{item.namaPasien}</td>
                  <td className="py-6 px-4">{item.golonganDarah}</td>
                  <td className="py-6 px-4 md:text-center text-right whitespace-nowrap">{formatIndonesianDate(item.tanggal)}</td>
                  <td className="py-6 px-4 text-left hidden md:table-cell w-1/3 leading-relaxed">{item.keterangan || "Pasien menderita penyakit yang membutuhkan transfusi darah secara rutin."}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
