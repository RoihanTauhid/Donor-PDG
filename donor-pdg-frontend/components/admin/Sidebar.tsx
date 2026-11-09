"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authService } from "@/service/authService";

interface SidebarProps {
  isOpen?: boolean;
  setIsOpen?: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();

  // Helper function to check if path is active
  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const handleLinkClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024 && setIsOpen) {
      setIsOpen(false);
    }
  };

  return (
    <aside
      className={`
      fixed inset-y-0 left-0 z-50 w-64 bg-white flex-shrink-0 flex flex-col h-screen border-r border-grey-light/50 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
    `}
    >
      {/* Logo */}
      <div className="p-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">
          <span className="text-primary">Donor</span>
          <span className="text-grey-dark">.Pdg</span>
        </h1>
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

      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-8">
        {/* Main Menu */}
        <div>
          <Link
            href="/admin/dashboard"
            onClick={handleLinkClick}
            className={`flex items-center space-x-3 px-4 py-3 rounded-md font-medium text-sm transition-colors ${
              pathname === "/admin/dashboard"
                ? "bg-primary text-white shadow-sm shadow-primary/30"
                : "text-grey-medium hover:text-primary hover:bg-secondary/50"
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="7" height="9" x="3" y="3" rx="1" />
              <rect width="7" height="5" x="14" y="3" rx="1" />
              <rect width="7" height="9" x="14" y="12" rx="1" />
              <rect width="7" height="5" x="3" y="16" rx="1" />
            </svg>
            <span>Dashboard</span>
          </Link>
        </div>

        {/* Input Data Section */}
        <div>
          <h3 className="text-xs font-bold text-grey-dark mb-3 uppercase tracking-wider px-2">Input Data</h3>
          <ul className="space-y-1">
            <li>
              <Link
                href="/admin/dashboard/gol-darah"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/gol-darah")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                </svg>
                <span>Gol Darah</span>
              </Link>
            </li>
            <li>
              <Link
                href="/admin/dashboard/persyaratan"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/persyaratan")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" x2="8" y1="13" y2="13" />
                  <line x1="16" x2="8" y1="17" y2="17" />
                  <line x1="10" x2="8" y1="9" y2="9" />
                </svg>
                <span>Persyaratan</span>
              </Link>
            </li>
            <li>
              <Link
                href="/admin/dashboard/artikel"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/artikel")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
                <span>Artikel</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Informasi Section */}
        <div>
          <h3 className="text-xs font-bold text-grey-dark mb-3 uppercase tracking-wider px-2">Informasi</h3>
          <ul className="space-y-1">
            <li>
              <Link
                href="/admin/dashboard/pendonor"
                onClick={handleLinkClick}
                className={`flex items-center justify-between px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/pendonor")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>Pendonor</span>
                </div>
                {/* Red Dot indicator */}
                <span className="w-2 h-2 rounded-full bg-primary"></span>
              </Link>
            </li>
            <li>
              <Link
                href="/admin/dashboard/butuh-darah"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/butuh-darah")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" x2="23" y1="11" y2="11" />
                </svg>
                <span>Butuh Darah</span>
              </Link>
            </li>
            <li>
              <Link
                href="/admin/dashboard/booking-darah"
                onClick={handleLinkClick}
                className={`flex items-center space-x-3 px-4 py-2 rounded-md font-medium text-sm transition-colors ${
                  isActive("/admin/dashboard/booking-darah")
                    ? "bg-primary text-white shadow-sm shadow-primary/30"
                    : "text-grey-medium hover:text-primary hover:bg-secondary/50"
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <line x1="19" x2="19" y1="8" y2="14" />
                  <line x1="22" x2="16" y1="11" y2="11" />
                </svg>
                <span>Booking Darah</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Logout Footer */}
      <div className="p-4 border-t border-grey-light/50">
        <button
          onClick={() => authService.logout()}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
