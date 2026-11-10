"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();

  const handleLinkClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024 && setIsOpen) {
      setIsOpen(false);
    }
  };

  const isDonorDarahActive = [
    "/dashboard/persyaratan",
    "/dashboard/isi-formulir",
    "/dashboard/input-jadwal",
    "/dashboard/surat-rujukan",
  ].includes(pathname);

  const isRiwayatSayaActive = [
    "/dashboard/riwayat-donor",
    "/dashboard/riwayat-booking",
  ].includes(pathname);

  const isDataDonorActive = [
    "/dashboard/stok-darah",
    "/dashboard/daftar-booking",
  ].includes(pathname);

  const menuItems = [
    {
      name: "Dashboard",
      icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
      path: "/dashboard",
    },
    {
      name: "Donor Darah",
      icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
      path: "/dashboard/persyaratan",
    },
    {
      name: "Riwayat Saya",
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
      path: "/dashboard/riwayat-donor",
    },
    {
      name: "Permintaan Darah",
      icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z",
      path: "/dashboard/permintaan-darah",
    },
    {
      name: "Jadwal Donor",
      icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
      path: "/dashboard/jadwal-donor",
    },
    {
      name: "Booking Darah",
      icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      path: "/dashboard/booking-darah",
    },
    {
      name: "Data Donor",
      icon: "M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4",
      path: "/dashboard/stok-darah",
    },
    {
      name: "Postingan",
      icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
      path: "/dashboard/postingan",
    },
    {
      name: "Profil Saya",
      icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
      path: "/dashboard/profil",
    },
  ];

  const donorDarahSubMenu = [
    { name: "Persyaratan", path: "/dashboard/persyaratan" },
    { name: "Isi Formulir", path: "/dashboard/isi-formulir" },
    { name: "Jadwal Donor", path: "/dashboard/input-jadwal" },
    { name: "Surat Rujukan", path: "/dashboard/surat-rujukan" },
  ];

  const riwayatSayaSubMenu = [
    { name: "Riwayat Donor", path: "/dashboard/riwayat-donor" },
    { name: "Riwayat Booking Darah", path: "/dashboard/riwayat-booking" },
  ];

  const dataDonorSubMenu = [
    { name: "Stok Darah", path: "/dashboard/stok-darah" },
    { name: "Booking Darah", path: "/dashboard/daftar-booking" },
  ];

  return (
    <aside
      className={`
      fixed inset-y-0 left-0 z-50 w-64 bg-white flex-shrink-0 flex flex-col h-screen border-r border-grey-medium/20 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
    `}
    >
      {/* Brand Header: Klik logo untuk ke Beranda */}
      <div className="h-16 md:h-20 flex items-center justify-between px-6 border-b border-grey-medium/20">
        <Link
          href="/"
          onClick={handleLinkClick}
          className="group flex items-center transition-opacity hover:opacity-85"
          title="Kembali ke Beranda"
        >
          <h1 className="text-2xl font-extrabold tracking-tight cursor-pointer">
            <span className="text-primary">Donor</span>
            <span className="text-grey-dark">.Pdg</span>
          </h1>
        </Link>
        {setIsOpen && (
          <button
            className="lg:hidden text-grey-dark hover:bg-grey-light/50 p-1.5 -mr-2 rounded-md transition-colors"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive =
              (item.name === "Donor Darah" && isDonorDarahActive) ||
              (item.name === "Riwayat Saya" && isRiwayatSayaActive) ||
              (item.name === "Data Donor" && isDataDonorActive) ||
              pathname === item.path;

            return (
              <div key={item.name}>
                <Link
                  href={item.path}
                  onClick={handleLinkClick}
                  className={`flex items-center px-6 py-3.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-xs"
                      : "text-grey-dark hover:text-primary hover:bg-grey-light/40"
                  }`}
                >
                  <svg
                    className={`mr-3.5 h-5 w-5 ${isActive ? "text-white" : "text-grey-medium"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  {item.name}
                </Link>

                {/* Sub Menu for Donor Darah */}
                {item.name === "Donor Darah" && isDonorDarahActive && (
                  <div className="bg-secondary/40 py-2 space-y-1 border-y border-grey-medium/10">
                    {donorDarahSubMenu.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.path}
                        onClick={handleLinkClick}
                        className={`block pl-14 pr-6 py-2 text-xs font-medium transition-colors ${
                          pathname === sub.path
                            ? "text-primary font-bold"
                            : "text-grey-dark hover:text-primary"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Sub Menu for Riwayat Saya */}
                {item.name === "Riwayat Saya" && isRiwayatSayaActive && (
                  <div className="bg-secondary/40 py-2 space-y-1 border-y border-grey-medium/10">
                    {riwayatSayaSubMenu.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.path}
                        onClick={handleLinkClick}
                        className={`block pl-14 pr-6 py-2 text-xs font-medium transition-colors ${
                          pathname === sub.path
                            ? "text-primary font-bold"
                            : "text-grey-dark hover:text-primary"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Sub Menu for Data Donor */}
                {item.name === "Data Donor" && isDataDonorActive && (
                  <div className="bg-secondary/40 py-2 space-y-1 border-y border-grey-medium/10">
                    {dataDonorSubMenu.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.path}
                        onClick={handleLinkClick}
                        className={`block pl-14 pr-6 py-2 text-xs font-medium transition-colors ${
                          pathname === sub.path
                            ? "text-primary font-bold"
                            : "text-grey-dark hover:text-primary"
                        }`}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
