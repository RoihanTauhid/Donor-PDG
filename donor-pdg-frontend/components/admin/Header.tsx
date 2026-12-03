"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { authService, UserProfile } from "@/service/authService";

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps = {}) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const data = await authService.getProfile();
        setProfile(data);
      } catch (err) {
        console.error("Gagal memuat profil admin:", err);
      }
    };
    fetchAdmin();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-20 bg-white flex items-center justify-between px-4 md:px-8 border-b border-gray-100 relative z-30">
      {/* Mobile Menu Button */}
      <div className="flex items-center lg:hidden">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="text-grey-dark p-2 -ml-2 hover:bg-grey-light/50 rounded-md transition-colors"
            aria-label="Open menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        )}
      </div>

      {/* Mobile Logo (Centered) */}
      <div className="absolute left-1/2 -translate-x-1/2 flex items-center lg:hidden">
        <Link href="/" className="hover:opacity-85 transition-opacity" title="Kembali ke Landing Page">
          <h1 className="text-xl font-extrabold tracking-tight">
            <span className="text-primary">Donor</span>
            <span className="text-grey-dark">.Pdg</span>
          </h1>
        </Link>
      </div>

      <div className="relative ml-auto shrink-0" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center space-x-2 sm:space-x-3 p-1.5 rounded-lg hover:bg-grey-light/40 transition-colors focus:outline-none cursor-pointer"
        >
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-grey-dark leading-tight">
              {profile?.name || "Admin Donor-PDG"}
            </p>
            <p className="text-xs text-primary font-semibold">Administrator</p>
          </div>
          <div className="h-9 w-9 md:h-10 md:w-10 rounded-full bg-primary/10 overflow-hidden border-2 border-primary/30 flex items-center justify-center text-primary font-bold">
            {profile?.name ? profile.name.charAt(0).toUpperCase() : "A"}
          </div>
          <svg className={`w-4 h-4 text-grey-dark transition-transform ${dropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-4 py-2 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-900 truncate">{profile?.email || "admin@example.com"}</p>
              <p className="text-[11px] text-gray-500">Super Administrator</p>
            </div>
            <button
              onClick={() => authService.logout()}
              className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              Keluar (Logout)
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
