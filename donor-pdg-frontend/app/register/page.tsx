"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";

export default function RegisterPage() {
  const router = useRouter();
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak cocok");
      setLoading(false);
      return;
    }

    try {
      await authService.register({ name, phone, email, password });
      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message || "Pendaftaran gagal, silakan coba lagi");
    } finally {
      setLoading(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-12 px-6 relative">
      
      {/* Close button */}
      <div className="absolute top-8 right-6 z-10">
        <Link href="/" className="text-grey-dark hover:text-black p-2 transition-colors inline-block">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" x2="6" y1="6" y2="18"/>
            <line x1="6" x2="18" y1="6" y2="18"/>
          </svg>
        </Link>
      </div>

      <div className="w-full max-w-sm flex flex-col pt-8">
        {/* Logo */}
        <div className="mb-12 text-center">
          <h1 className="text-2xl font-bold">
            <span className="text-primary">Donor.</span>
            <span className="text-black">Pdg</span>
          </h1>
        </div>

        <h2 className="text-lg font-bold text-black mb-6">
          Buat Akun Baru
        </h2>

        <form className="w-full space-y-4" onSubmit={handleRegister}>
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}
          
          <div>
            <input 
              type="text" 
              placeholder="Nama Lengkap" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium"
              required
            />
          </div>
          <div>
            <input 
              type="tel" 
              placeholder="Nomor Telepon" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium"
              required
            />
          </div>
          <div>
            <input 
              type="email" 
              placeholder="Alamat Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium"
              required
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium"
              required
              minLength={6}
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Konfirmasi Password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm font-medium"
              required
              minLength={6}
            />
          </div>
          
          <div className="pt-2">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-lg transition-colors text-sm disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Daftar"}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal Overlay */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-sm w-full p-8 relative flex flex-col items-center text-center animate-in fade-in zoom-in duration-200">
            <button 
              onClick={closeSuccessModal}
              className="absolute top-4 right-4 text-grey-dark hover:text-black"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" x2="6" y1="6" y2="18"/>
                <line x1="6" x2="18" y1="6" y2="18"/>
              </svg>
            </button>
            
            <h3 className="text-sm font-bold text-black mt-8 mb-6">
              Pendaftaran Akun Berhasil
            </h3>
            
            <button 
              onClick={closeSuccessModal}
              className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-10 rounded transition-colors text-sm"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
