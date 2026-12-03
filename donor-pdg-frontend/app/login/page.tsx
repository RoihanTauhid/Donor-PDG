"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const handleSocialLogin = (provider: string) => {
    setSocialNotice(`Login menggunakan ${provider} saat ini belum bisa digunakan. Silakan masuk dengan email dan password Anda.`);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { role } = await authService.login(email, password);

      // Redirect sesuai role
      if (role === "admin") {
        router.push("/admin/dashboard");
      } else if (role === "hospital") {
        router.push("/hospital/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Login gagal, silakan periksa email dan password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center pt-16 pb-10 sm:py-12 px-5 sm:px-6 relative">
      {/* Tombol Kembali ke Beranda di sudut kiri atas */}
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-grey-dark hover:text-primary transition-colors text-xs font-semibold px-3 py-2 rounded-xl hover:bg-gray-100 group"
          title="Kembali ke Beranda"
        >
          <svg
            className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="hidden sm:inline">Kembali ke Beranda</span>
        </Link>
      </div>

      <div className="w-full max-w-sm flex flex-col items-center">
        {/* Logo */}
        <div className="mb-12 text-center">
          <Link href="/" className="inline-block hover:opacity-85 transition-opacity cursor-pointer" title="Kembali ke Beranda">
            <h1 className="text-2xl font-bold">
              <span className="text-primary">Donor.</span>
              <span className="text-black">Pdg</span>
            </h1>
          </Link>
        </div>

        <form className="w-full space-y-4" onSubmit={handleLogin}>
          {error && (
            error.toLowerCase().includes("verifikasi") ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-left space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                  <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Akun Menunggu Validasi</span>
                </div>
                <p className="text-xs text-amber-700 leading-relaxed">
                  {error}
                </p>
                <div className="text-[11px] text-amber-600/80 pt-1 border-t border-amber-200/60">
                  Hubungi Call Center PMI / Dinkes jika membutuhkan validasi darurat.
                </div>
              </div>
            ) : error.toLowerCase().includes("ditolak") ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-left space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-red-800 font-bold text-xs">
                  <svg className="w-4 h-4 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>Pendaftaran Ditolak</span>
                </div>
                <p className="text-xs text-red-700 leading-relaxed">
                  {error}
                </p>
              </div>
            ) : (
              <div className="p-3 text-xs sm:text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl text-center">
                {error}
              </div>
            )
          )}

          {/* Email Input */}
          <div className="relative flex items-center">
            <div className="absolute left-3 text-grey-dark">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect>
                <path d="m2 4 10 8 10-8"></path>
              </svg>
            </div>
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative flex items-center">
            <div className="absolute left-3 text-grey-dark">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-12 py-3 rounded-lg border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-grey-dark hover:text-primary transition-colors focus:outline-none"
            >
              {showPassword ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                  <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                  <line x1="2" x2="22" y1="2" y2="22" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          
          <div className="flex items-center justify-between pt-1 pb-4">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-grey-dark font-medium">
              <input type="checkbox" className="w-3.5 h-3.5 rounded border-grey-medium text-primary focus:ring-primary" />
              <span>Remember me</span>
            </label>
            <Link href="/lupa-password" className="text-xs text-grey-dark font-medium hover:text-primary">
              Forgot Password?
            </Link>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-lg transition-colors text-sm disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Login"}
          </button>
        </form>

        <div className="w-full mt-6 text-center">
          <p className="text-xs text-grey-medium mb-6 relative">
            <span className="bg-white px-2 relative z-10">Atau gunakan akun</span>
            <span className="absolute top-1/2 left-0 w-full h-[1px] bg-grey-medium/30 -z-0"></span>
          </p>
          
          <div className="flex flex-col space-y-3 mb-8 w-full">
            {socialNotice && (
              <div
                role="status"
                aria-live="polite"
                className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left flex items-start justify-between gap-2 animate-in fade-in duration-200"
              >
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    {socialNotice}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSocialNotice(null)}
                  aria-label="Tutup pemberitahuan"
                  className="text-amber-600 hover:text-amber-800 text-xs font-bold px-1 shrink-0"
                >
                  ✕
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleSocialLogin("Google")}
              className="w-full py-2.5 rounded-lg border border-grey-medium/50 flex items-center justify-center gap-2 hover:bg-grey-light transition-colors text-sm font-medium text-grey-dark active:scale-[0.99]"
            >
              {/* Google Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-[#DB4437]">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin("Facebook")}
              className="w-full py-2.5 rounded-lg border border-grey-medium/50 flex items-center justify-center gap-2 hover:bg-grey-light transition-colors text-sm font-medium text-grey-dark active:scale-[0.99]"
            >
              {/* Facebook Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-[#1877F2]">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin("Apple")}
              className="w-full py-2.5 rounded-lg border border-grey-medium/50 flex items-center justify-center gap-2 hover:bg-grey-light transition-colors text-sm font-medium text-grey-dark active:scale-[0.99]"
            >
              {/* Apple Icon */}
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-black">
                <path d="M16.146 7.954c-.11-.005-.224-.007-.336-.007-1.782 0-3.328 1.096-4.043 2.686-.164.364-.265.75-.29 1.144-.012.2.007.399.043.593.754-.012 1.488-.236 2.146-.642 1.054-.652 1.765-1.722 2.023-2.923.018-.083.03-.166.035-.251h.007c.189-.187.352-.395.485-.62.012-.02.024-.04.037-.06.126-.208.216-.432.269-.665a3.843 3.843 0 0 0-1.73-.59l1.355-1.335zM12.002 12.015c-.45-.487-1.127-.723-1.846-.575-.925.188-1.636 1.03-1.626 1.956.009.845.549 1.574 1.343 1.838.747.248 1.572.036 2.106-.523.51-.53.712-1.306.518-2.015-.175-.645-.722-1.173-1.364-1.353-.296-.084-.613-.08-.905.011l.836-1.077z" />
                <path d="M12.005 0C5.378 0 0 5.378 0 12.005c0 6.626 5.378 12.005 12.005 12.005 6.626 0 12.005-5.378 12.005-12.005C24.01 5.378 18.63 0 12.005 0zm6.98 17.514c-1.341 1.706-3.14 2.871-5.187 3.327-.92.203-1.884.223-2.813.06-1.503-.263-2.906-1.01-4.04-2.143-1.144-1.144-1.89-2.56-2.147-4.075-.152-.897-.13-1.815.06-2.695.362-1.68 1.196-3.189 2.4-4.323l1.107 1.107c-.961.903-1.652 2.128-1.953 3.483-.16.72-.186 1.472-.075 2.208.204 1.34 1.01 2.539 2.221 3.284 1.124.693 2.463.957 3.766.753 1.314-.207 2.493-1.002 3.197-2.115.656-1.036.877-2.274.63-3.473-.207-1.005-.729-1.91-1.492-2.58l1.096-1.096c1.036.963 1.776 2.28 2.059 3.716.273 1.393.048 2.846-.628 4.062z" />
              </svg>
              Apple
            </button>
          </div>

          <p className="text-[10px] text-grey-medium leading-tight mb-8 max-w-xs mx-auto">
            Dengan membuat akun kamu menyetujui <span className="font-semibold text-primary cursor-pointer hover:underline">Syarat & Ketentuan</span> dan <span className="font-semibold text-primary cursor-pointer hover:underline">Kebijakan Privasi</span> kami
          </p>

          <p className="text-xs font-medium text-grey-dark">
            Belum punya akun?{" "}
            <Link href="/register" className="text-primary font-bold hover:underline">
              Buat Baru
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
