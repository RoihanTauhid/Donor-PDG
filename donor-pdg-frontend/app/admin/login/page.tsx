"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { role } = await authService.login(email, password);
      if (role !== "admin") {
        authService.logout();
        throw new Error("Akses ditolak: Akun ini bukan Administrator");
      }
      router.push("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Login gagal. Pastikan email & password admin benar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Kolom Kiri: Form Login */}
      <div className="flex w-full flex-col justify-center px-5 py-10 sm:px-8 md:w-1/2 md:px-16 lg:px-24 xl:px-32">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <div className="mb-10 text-center md:text-left">
            <Link href="/" className="inline-block hover:opacity-85 transition-opacity cursor-pointer" title="Kembali ke Beranda">
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                <span className="text-primary">Donor</span>
                <span className="text-grey-dark">.Pdg</span>
              </h1>
            </Link>
            <p className="mt-2 text-xs font-semibold text-primary uppercase tracking-widest">
              Portal Admin & Tenaga Medis
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleAdminLogin}>
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                {error}
              </div>
            )}

            {/* Email Input */}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-grey-medium">
                {/* Mail Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
              <input
                type="email"
                placeholder="Email Admin"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-grey-medium/50 bg-white py-3 pl-10 pr-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-grey-medium">
                {/* Lock Icon */}
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-grey-medium/50 bg-white py-3 pl-10 pr-10 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-grey-medium hover:text-grey-dark"
              >
                {/* Eye / EyeOff Icon */}
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" x2="22" y1="2" y2="22" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-grey-medium text-primary focus:ring-primary h-4 w-4"
                />
                <span className="text-grey-dark font-medium">Remember me</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Memverifikasi..." : "Login Admin"}
            </button>
          </form>
        </div>
      </div>

      {/* Kolom Kanan: Ilustrasi / Quote */}
      <div className="hidden w-1/2 flex-col items-center justify-center bg-gradient-to-l from-[#a62130] via-primary/80 to-white md:flex">
        <div className="px-12 text-center text-white drop-shadow-md">
          <p className="mb-6 text-2xl font-light italic leading-relaxed sm:text-3xl">
            "Mari donor <strong className="font-bold">mendonor</strong><br />
            agar mendonor jadi <strong className="font-bold">donormen</strong>"
          </p>
          <p className="text-lg font-medium">-Sujiwo Tejo-</p>
        </div>
      </div>
    </div>
  );
}
