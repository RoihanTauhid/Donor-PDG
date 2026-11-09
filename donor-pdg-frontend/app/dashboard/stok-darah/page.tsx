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
            const stocks = [
              { type: "A+", qty: item.stock_a_pos ?? item.stock_a ?? 0, isRare: false },
              { type: "A-", qty: item.stock_a_neg ?? 0, isRare: true },
              { type: "B+", qty: item.stock_b_pos ?? item.stock_b ?? 0, isRare: false },
              { type: "B-", qty: item.stock_b_neg ?? 0, isRare: true },
              { type: "AB+", qty: item.stock_ab_pos ?? item.stock_ab ?? 0, isRare: false },
              { type: "AB-", qty: item.stock_ab_neg ?? 0, isRare: true },
              { type: "O+", qty: item.stock_o_pos ?? item.stock_o ?? 0, isRare: false },
              { type: "O-", qty: item.stock_o_neg ?? 0, isRare: true },
            ];

            return (
              <div key={item.id} className="flex flex-col rounded-2xl overflow-hidden shadow-sm bg-white border border-grey-medium/20">
                {/* Top Image */}
                <div className="w-full h-48 relative bg-gray-100">
                  <img
                    src={hospitalService.getImageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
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

                    <div className="w-full overflow-hidden rounded-lg border border-grey-medium/20">
                      <table className="w-full text-center">
                        <thead>
                          <tr className="bg-[#cc2b3e] text-white text-xs font-semibold">
                            <th className="py-2.5 px-4 text-left">Golongan Darah</th>
                            <th className="py-2.5 px-4 text-right pr-6">Jumlah Tersedia</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stocks.map((stock) => (
                            <tr key={stock.type} className="border-t border-grey-medium/10 text-grey-dark font-medium text-sm">
                              <td className="py-2.5 px-4 text-left font-bold text-primary flex items-center gap-2">
                                <span>{stock.type}</span>
                                {stock.isRare && (
                                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">
                                    Rh-
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-4 text-right pr-6 font-semibold">
                                {stock.qty > 0 ? (
                                  <span className="text-grey-dark">{stock.qty} Kantong</span>
                                ) : (
                                  <span className="text-red-500 font-bold text-xs">Kosong</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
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
              <tr className="bg-[#cc2b3e] text-white text-sm">
                <th className="py-3.5 px-6 font-semibold text-left">Lokasi Rumah Sakit</th>
                <th className="py-3.5 px-6 font-semibold">Golongan Darah (8 Subtipe)</th>
                <th className="py-3.5 px-6 font-semibold">Jumlah Tersedia</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {filteredHospitals.map((item) => {
                const stocks = [
                  { type: "A+", qty: item.stock_a_pos ?? item.stock_a ?? 0, isRare: false },
                  { type: "A-", qty: item.stock_a_neg ?? 0, isRare: true },
                  { type: "B+", qty: item.stock_b_pos ?? item.stock_b ?? 0, isRare: false },
                  { type: "B-", qty: item.stock_b_neg ?? 0, isRare: true },
                  { type: "AB+", qty: item.stock_ab_pos ?? item.stock_ab ?? 0, isRare: false },
                  { type: "AB-", qty: item.stock_ab_neg ?? 0, isRare: true },
                  { type: "O+", qty: item.stock_o_pos ?? item.stock_o ?? 0, isRare: false },
                  { type: "O-", qty: item.stock_o_neg ?? 0, isRare: true },
                ];

                return (
                  <tr key={item.id} className="border-b border-grey-medium/20 text-grey-dark text-sm hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6 text-left w-1/2">
                      <div className="flex items-center gap-5">
                        <img
                          src={hospitalService.getImageUrl(item.image)}
                          alt={item.name}
                          className="w-28 h-20 object-cover rounded-lg shadow-sm border border-gray-100 flex-shrink-0"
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
                    <td className="py-4 px-6 align-middle">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-left font-bold text-primary max-w-xs mx-auto">
                        {stocks.map((s) => (
                          <div key={s.type} className="flex items-center gap-1.5">
                            <span>{s.type}</span>
                            {s.isRare && (
                              <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1 py-0.2 rounded">
                                Rh-
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-6 align-middle">
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-left font-medium text-grey-dark max-w-xs mx-auto">
                        {stocks.map((s) => (
                          <span key={s.type} className={s.qty === 0 ? "text-red-500 font-bold" : ""}>
                            {s.qty > 0 ? `${s.qty} Kantong` : "0 (Kosong)"}
                          </span>
                        ))}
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
