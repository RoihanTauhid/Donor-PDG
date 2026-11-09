"use client";

import React, { useEffect, useState } from "react";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function StokDarahPage() {
  // Tempat menyimpan data rumah sakit dari backend
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);

  // Status loading, error, dan input pencarian
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await hospitalService.getAll();
        setHospitals(data);
      } catch (err: any) {
        console.error("Gagal memuat:", err);
        setError(err.message || "Gagal memuat data stok darah");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter pencarian berdasarkan nama rumah sakit atau alamat
  const filteredHospitals = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header & Pencarian */}
      <div className="mb-6 md:mb-10">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-6 md:mb-8 text-center md:text-left">
          <span className="text-grey-dark">STOK </span>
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
              placeholder="Cari Rumah Sakit atau Lokasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-grey-medium/30 bg-white py-2.5 pl-12 pr-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>
        </div>

        {/* Info Legend Rhesus */}
        <div className="mt-3 flex flex-wrap items-center justify-center text-xs text-grey-medium gap-x-4 gap-y-1 bg-gray-50/80 max-w-xl mx-auto py-1.5 px-4 rounded-full border border-gray-200/60">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-600"></span>
            <span><strong>A, B, AB, O</strong> : Rh Positif</span>
          </span>
          <span className="text-gray-300 hidden sm:inline">•</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span><strong className="text-red-700">A-, B-, AB-, O-</strong> : Rh Negatif</span>
          </span>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-3"></div>
          <p className="text-sm text-grey-medium">Memuat data ketersediaan stok darah...</p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-center my-6 text-sm">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredHospitals.length === 0 && (
        <div className="bg-white rounded-2xl border border-grey-medium/20 p-12 text-center my-6">
          <div className="w-16 h-16 mx-auto mb-4 text-grey-medium/40">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="font-bold text-grey-dark text-base mb-1">Rumah Sakit Tidak Ditemukan</h3>
          <p className="text-xs text-grey-medium">Coba gunakan kata kunci pencarian yang lain.</p>
        </div>
      )}

      {/* Mobile Cards View */}
      {!loading && !error && filteredHospitals.length > 0 && (
        <div className="grid grid-cols-1 md:hidden gap-6">
          {filteredHospitals.map((item) => {
            const aPos = item.stock_a_pos ?? item.stock_a ?? 0;
            const aNeg = item.stock_a_neg ?? 0;
            const bPos = item.stock_b_pos ?? item.stock_b ?? 0;
            const bNeg = item.stock_b_neg ?? 0;
            const abPos = item.stock_ab_pos ?? item.stock_ab ?? 0;
            const abNeg = item.stock_ab_neg ?? 0;
            const oPos = item.stock_o_pos ?? item.stock_o ?? 0;
            const oNeg = item.stock_o_neg ?? 0;
            const total = aPos + aNeg + bPos + bNeg + abPos + abNeg + oPos + oNeg;

            return (
              <div key={item.id} className="flex flex-col rounded-2xl overflow-hidden shadow-sm bg-white border border-grey-medium/20">
                {/* Top Image */}
                <div className="w-full h-44 relative bg-gray-100">
                  <img
                    src={hospitalService.getImageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-extrabold text-primary shadow-xs">
                    Total: {total} Kantong
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-bold text-grey-dark text-base mb-1">{item.name}</h3>
                    <p className="text-xs text-grey-medium mb-3">{item.address}</p>

                    <div className="mb-4 inline-flex items-center gap-1.5 bg-red-50 border border-red-200 text-primary text-[11px] font-semibold px-2.5 py-1 rounded-md">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{item.operational_days || "Senin - Sabtu"} • {item.operational_hours || "08:00 - 20:00 WIB"}</span>
                    </div>

                    {/* 4 Group Grid (A, B, AB, O with A & A-) */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {/* Golongan A */}
                      <div className="p-2.5 rounded-xl border border-red-100 bg-red-50/30 flex flex-col justify-between">
                        <span className="text-[11px] font-black text-red-700 uppercase">Golongan A</span>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-red-700">A</span>
                            <span className="text-grey-dark">{aPos} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-red-600">A-</span>
                            <span className="text-grey-dark">{aNeg} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Golongan B */}
                      <div className="p-2.5 rounded-xl border border-blue-100 bg-blue-50/30 flex flex-col justify-between">
                        <span className="text-[11px] font-black text-blue-700 uppercase">Golongan B</span>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-blue-700">B</span>
                            <span className="text-grey-dark">{bPos} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-blue-600">B-</span>
                            <span className="text-grey-dark">{bNeg} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Golongan AB */}
                      <div className="p-2.5 rounded-xl border border-purple-100 bg-purple-50/30 flex flex-col justify-between">
                        <span className="text-[11px] font-black text-purple-700 uppercase">Golongan AB</span>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-purple-700">AB</span>
                            <span className="text-grey-dark">{abPos} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-purple-600">AB-</span>
                            <span className="text-grey-dark">{abNeg} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Golongan O */}
                      <div className="p-2.5 rounded-xl border border-amber-100 bg-amber-50/30 flex flex-col justify-between">
                        <span className="text-[11px] font-black text-amber-700 uppercase">Golongan O</span>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-amber-700">O</span>
                            <span className="text-grey-dark">{oPos} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                          <div className="flex items-center justify-between text-xs bg-white px-2 py-1 rounded border border-gray-100 font-bold">
                            <span className="text-amber-600">O-</span>
                            <span className="text-grey-dark">{oNeg} <span className="font-normal text-[10px] text-grey-medium">ktg</span></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Desktop Table View */}
      {!loading && !error && filteredHospitals.length > 0 && (
        <div className="hidden md:block w-full overflow-hidden rounded-xl shadow-sm border border-grey-medium/20">
          <table className="w-full text-center">
            <thead>
              <tr className="bg-[#cc2b3e] text-white text-xs uppercase tracking-wider font-bold">
                <th className="py-3.5 px-6 text-left w-2/5">Lokasi Rumah Sakit</th>
                <th className="py-3.5 px-4">Gol. A</th>
                <th className="py-3.5 px-4">Gol. B</th>
                <th className="py-3.5 px-4">Gol. AB</th>
                <th className="py-3.5 px-4">Gol. O</th>
                <th className="py-3.5 px-5">Total Stok</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredHospitals.map((item) => {
                const aPos = item.stock_a_pos ?? item.stock_a ?? 0;
                const aNeg = item.stock_a_neg ?? 0;
                const bPos = item.stock_b_pos ?? item.stock_b ?? 0;
                const bNeg = item.stock_b_neg ?? 0;
                const abPos = item.stock_ab_pos ?? item.stock_ab ?? 0;
                const abNeg = item.stock_ab_neg ?? 0;
                const oPos = item.stock_o_pos ?? item.stock_o ?? 0;
                const oNeg = item.stock_o_neg ?? 0;
                const total = aPos + aNeg + bPos + bNeg + abPos + abNeg + oPos + oNeg;

                return (
                  <tr key={item.id} className="text-grey-dark text-sm hover:bg-gray-50/60 transition-colors">
                    {/* Hospital Info */}
                    <td className="py-4 px-6 text-left">
                      <div className="flex items-center gap-4">
                        <img
                          src={hospitalService.getImageUrl(item.image)}
                          alt={item.name}
                          className="w-24 h-18 object-cover rounded-lg shadow-xs border border-gray-100 flex-shrink-0"
                        />
                        <div>
                          <p className="font-bold text-grey-dark mb-0.5 text-base">{item.name}</p>
                          <p className="text-xs text-grey-medium mb-1.5">{item.address}</p>
                          <div className="inline-flex items-center gap-1.5 bg-red-50 text-primary text-[11px] font-medium px-2 py-0.5 rounded">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{item.operational_days || "Senin - Sabtu"} • {item.operational_hours || "08:00 - 20:00 WIB"}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Golongan A (A & A-) */}
                    <td className="py-4 px-3 align-middle">
                      <div className="inline-flex flex-col gap-1.5 min-w-[76px]">
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-red-50 border border-red-100 text-xs">
                          <span className="font-black text-red-700">A</span>
                          <span className="font-extrabold text-grey-dark">{aPos}</span>
                        </div>
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-gray-50 border border-gray-200 text-xs">
                          <span className="font-black text-red-600">A-</span>
                          <span className="font-extrabold text-grey-dark">{aNeg}</span>
                        </div>
                      </div>
                    </td>

                    {/* Golongan B (B & B-) */}
                    <td className="py-4 px-3 align-middle">
                      <div className="inline-flex flex-col gap-1.5 min-w-[76px]">
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-blue-50 border border-blue-100 text-xs">
                          <span className="font-black text-blue-700">B</span>
                          <span className="font-extrabold text-grey-dark">{bPos}</span>
                        </div>
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-gray-50 border border-gray-200 text-xs">
                          <span className="font-black text-blue-600">B-</span>
                          <span className="font-extrabold text-grey-dark">{bNeg}</span>
                        </div>
                      </div>
                    </td>

                    {/* Golongan AB (AB & AB-) */}
                    <td className="py-4 px-3 align-middle">
                      <div className="inline-flex flex-col gap-1.5 min-w-[76px]">
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-purple-50 border border-purple-100 text-xs">
                          <span className="font-black text-purple-700">AB</span>
                          <span className="font-extrabold text-grey-dark">{abPos}</span>
                        </div>
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-gray-50 border border-gray-200 text-xs">
                          <span className="font-black text-purple-600">AB-</span>
                          <span className="font-extrabold text-grey-dark">{abNeg}</span>
                        </div>
                      </div>
                    </td>

                    {/* Golongan O (O & O-) */}
                    <td className="py-4 px-3 align-middle">
                      <div className="inline-flex flex-col gap-1.5 min-w-[76px]">
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-amber-50 border border-amber-100 text-xs">
                          <span className="font-black text-amber-700">O</span>
                          <span className="font-extrabold text-grey-dark">{oPos}</span>
                        </div>
                        <div className="flex items-center justify-between px-2.5 py-1 rounded bg-gray-50 border border-gray-200 text-xs">
                          <span className="font-black text-amber-600">O-</span>
                          <span className="font-extrabold text-grey-dark">{oNeg}</span>
                        </div>
                      </div>
                    </td>

                    {/* Total Stok */}
                    <td className="py-4 px-5 align-middle">
                      <div className="font-black text-primary text-base">
                        {total}
                        <span className="text-[11px] font-normal text-grey-medium block mt-0.5">Kantong</span>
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
  );
}
