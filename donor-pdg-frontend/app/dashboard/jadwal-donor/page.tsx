"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { hospitalService, HospitalData } from "@/service/hospitalService";

export default function JadwalDonorPage() {
  const [hospitals, setHospitals] = useState<HospitalData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const data = await hospitalService.getAll();
        setHospitals(data);
      } catch (err) {
        console.error("Gagal memuat jadwal:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHospitals();
  }, []);

  const filteredHospitals = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="mb-6 md:mb-10">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-6 md:mb-8 text-center md:text-left">
          <span className="text-grey-dark">JADWAL </span>
          <span className="text-primary">DONOR DARAH</span>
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
              placeholder="Temukan Donor terdekat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-grey-medium/30 bg-white py-2.5 pl-12 pr-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
            />
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-16">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
          <p className="mt-3 text-sm text-grey-dark font-medium">Memuat jadwal donor darah...</p>
        </div>
      )}

      {!loading && filteredHospitals.length === 0 && (
        <div className="text-center py-16 text-grey-dark text-sm bg-white rounded-xl border border-gray-100 shadow-xs">
          <p className="font-medium">Tidak ada lokasi donor ditemukan.</p>
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          {filteredHospitals.map((item) => (
            <div key={item.id} className="flex flex-col-reverse sm:flex-row min-h-[165px] md:min-h-[175px] rounded-2xl overflow-hidden shadow-sm border border-[#ffccd3]" style={{ backgroundColor: "#FFB8B8" }}>
              {/* Info */}
              <div className="flex-1 p-4 md:p-5 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-bold text-grey-dark text-base md:text-lg leading-tight mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-grey-dark mb-2 line-clamp-2 sm:line-clamp-1">{item.address}</p>

                  <div className="space-y-1">
                    <div className="flex items-center text-xs md:text-sm font-medium text-primary">
                      <svg className="w-4 h-4 mr-2 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      <span>{item.operational_days || "Senin - Sabtu"}</span>
                    </div>
                    <div className="flex items-center text-xs md:text-sm font-medium text-primary">
                      <svg className="w-4 h-4 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span>{item.operational_hours || "08:00 - 20:00 WIB"}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-1">
                  <Link
                    href={`/dashboard/input-jadwal?hospitalId=${item.id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-xs w-full sm:w-fit"
                  >
                    <span>Pilih Jadwal di RS Ini →</span>
                  </Link>
                </div>
              </div>

              {/* Image */}
              <div className="w-full h-40 sm:h-auto sm:w-44 shrink-0 bg-gray-100">
                <img
                  src={hospitalService.getImageUrl(item.image)}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
