"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Stepper from "@/components/user/Stepper";

export default function PersyaratanPage() {
  const router = useRouter();
  const [agreed1, setAgreed1] = useState(false);
  const [agreed2, setAgreed2] = useState(false);
  const [showError, setShowError] = useState(false);

  // Cek apakah sebelumnya sudah pernah menyetujui di sesi ini
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedAgreed = sessionStorage.getItem("donor_step_persyaratan") === "true";
      if (savedAgreed) {
        setAgreed1(true);
        setAgreed2(true);
      }
    }
  }, []);

  const handleNext = () => {
    if (agreed1 && agreed2) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem("donor_step_persyaratan", "true");
      }
      setShowError(false);
      router.push("/dashboard/isi-formulir");
    } else {
      setShowError(true);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4">
      <Stepper currentStep={1} />

      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-extrabold tracking-tight uppercase mb-2">
          <span className="text-grey-dark">Persyaratan </span>
          <span className="text-primary">Pendonor Darah</span>
        </h2>
        <p className="text-xs sm:text-sm text-grey-medium">
          Harap baca dan setujui seluruh kriteria pendonor darah sebelum melanjutkan ke pengisian formulir.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-grey-medium/20 p-5 md:p-8 shadow-xs mb-8">
        <h3 className="text-base font-bold text-grey-dark mb-4 border-b border-grey-medium/10 pb-3">
          Kriteria Umum Pendonor Darah:
        </h3>
        <ol className="list-decimal list-outside ml-5 space-y-2.5 text-grey-dark font-medium text-xs sm:text-sm leading-relaxed">
          <li>Berusia 17-60 tahun bagi yang baru pertama kali mendonorkan darah.</li>
          <li>Sedang dalam kondisi sehat jasmani dan rohani (tidak sedang demam, flu, atau batuk).</li>
          <li>Pendonor berusia 60 tahun ke atas harus mendapatkan persetujuan dokter pemeriksa.</li>
          <li>Tekanan darah normal: Sistole 100-150 mmHg, Diastole 70-90 mmHg.</li>
          <li>Suhu tubuh normal antara 36,6 - 37,5 derajat Celcius.</li>
          <li>Denyut nadi teratur berkisar antara 50 - 100 kali per menit.</li>
          <li>Berat badan minimal 45 kg untuk donor darah lengkap (whole blood).</li>
          <li>Kadar hemoglobin (Hb) normal: 12,5 - 17,0 g/dL.</li>
          <li>Jarak waktu dari donor darah lengkap terakhir minimal 60-90 hari (2-3 bulan).</li>
          <li>Tidak sedang mengonsumsi antibiotik atau obat-obatan pengencer darah dalam 3 hari terakhir.</li>
        </ol>
      </div>

      {/* Bagian Pernyataan Persetujuan */}
      <div className="space-y-4 mb-8 bg-red-50/50 border border-red-200/60 rounded-xl p-5 md:p-6">
        <h4 className="text-sm font-bold text-grey-dark uppercase tracking-wide mb-2">
          Surat Pernyataan & Persetujuan Pendonor:
        </h4>

        {/* Checkbox 1 */}
        <div
          onClick={() => {
            setAgreed1(!agreed1);
            if (showError) setShowError(false);
          }}
          className="flex items-start space-x-3.5 cursor-pointer group select-none p-2 rounded-lg hover:bg-white/60 transition-colors"
        >
          <div className="pt-0.5 shrink-0">
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                agreed1
                  ? "bg-primary border-primary text-white shadow-xs"
                  : "border-gray-400 bg-white group-hover:border-primary"
              }`}
            >
              {agreed1 && (
                <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-grey-dark leading-relaxed">
            Dengan ini saya menyatakan bahwa saya telah <span className="text-primary font-semibold">membaca</span> dan{" "}
            <span className="text-primary font-semibold">memahami</span> informasi terkait proses donor darah. Saya
            memberikan persetujuan sukarela untuk mendonorkan darah demi kepentingan transfusi kemanusiaan.
          </p>
        </div>

        {/* Checkbox 2 */}
        <div
          onClick={() => {
            setAgreed2(!agreed2);
            if (showError) setShowError(false);
          }}
          className="flex items-start space-x-3.5 cursor-pointer group select-none p-2 rounded-lg hover:bg-white/60 transition-colors"
        >
          <div className="pt-0.5 shrink-0">
            <div
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                agreed2
                  ? "bg-primary border-primary text-white shadow-xs"
                  : "border-gray-400 bg-white group-hover:border-primary"
              }`}
            >
              {agreed2 && (
                <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </div>
          <p className="text-xs sm:text-sm text-grey-dark leading-relaxed">
            Saya menyatakan bahwa seluruh data dan kondisi kesehatan yang saya laporkan adalah{" "}
            <span className="text-primary font-semibold">benar dan jujur</span>. Saya siap bertanggung jawab penuh atas
            keputusan donor darah ini.
          </p>
        </div>

        {showError && (
          <div className="flex items-center gap-2 text-xs font-semibold text-red-600 bg-white p-2.5 rounded-md border border-red-300">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>Harap centang kedua kotak persetujuan di atas untuk dapat melanjutkan ke langkah berikutnya.</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="flex justify-end pt-2 pb-8">
        <button
          onClick={handleNext}
          disabled={!agreed1 || !agreed2}
          className={`w-full sm:w-auto flex items-center justify-center space-x-2 px-7 py-3 rounded-lg font-semibold text-sm transition-all shadow-sm ${
            agreed1 && agreed2
              ? "bg-primary text-white hover:bg-primary/90 cursor-pointer shadow-red-200"
              : "bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300"
          }`}
        >
          <span>Lanjut ke Isi Formulir</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
