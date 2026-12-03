"use client";

import React, { useState } from "react";
import ModalConfirm from "@/components/ui/ModalConfirm";

// Dummy Data
const initialPersyaratan = {
  pendonor: {
    title: "Persyaratan Pendaftaran Pendonor Darah",
    content: "1. Berusia 17-60 tahun bagi yang baru pertama kali mendonorkan darah.\n2. Sedang dalam kondisi sehat, baik jasmani maupun rohani.\n3. Pendonor yang berusia 60 tahun atau lebih dari 65 tahun perlu mendapatkan perhatian khusus.\n4. Tekanan darah normal, yakni 100/70-160/90 mmHg.\n5. Suhu tubuh berkisar antara 36,6-37,5 derajat Celcius.\n6. Denyut nadi berkisar antara 50-100 kali per menit.\n7. Berat badan minimal 45 kg.\n8. Kadar hemoglobin normal, sekitar 12,5-17 g/dL dan tidak lebih dari 20 g/dL.\n9. Bersedia mendonorkan darah secara sukarela, dibuktikan dengan mengisi formulir persetujuan.\n10. Jarak waktu dari donor terakhir minimal 2 bulan."
  },
  booking: {
    title: "Persyaratan Booking Darah",
    content: "1. Berusia 17-60 tahun bagi yang baru pertama kali mendonorkan darah.\n2. Sedang dalam kondisi sehat, baik jasmani maupun rohani.\n3. Pendonor yang berusia 60 tahun atau lebih dari 65 tahun perlu mendapatkan perhatian khusus.\n4. Tekanan darah normal, yakni 100/70-160/90 mmHg.\n5. Suhu tubuh berkisar antara 36,6-37,5 derajat Celcius.\n6. Denyut nadi berkisar antara 50-100 kali per menit.\n7. Berat badan minimal 45 kg.\n8. Kadar hemoglobin normal, sekitar 12,5-17 g/dL dan tidak lebih dari 20 g/dL.\n9. Bersedia mendonorkan darah secara sukarela, dibuktikan dengan mengisi formulir persetujuan.\n10. Jarak waktu dari donor terakhir minimal 2 bulan."
  }
};

export default function PersyaratanPage() {
  // Jika initialPersyaratan bernilai null atau string kosong, kita bisa set ke form
  // Untuk simulasi, kita anggap data sudah ada, jadi default ke "list"
  const [data, setData] = useState<typeof initialPersyaratan | null>(initialPersyaratan);
  const [view, setView] = useState<"list" | "form">(data ? "list" : "form");

  // Modal State
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);

  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaveModalOpen(true);
  };

  const confirmSave = () => {
    setIsSaveModalOpen(false);
    // Asumsi update state atau fetch ke backend sukses
    setView("list");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-grey-light p-4 sm:p-6 md:p-8">
        
        {view === "list" && data && (
          <div>
            {/* Bagian Pendonor Darah */}
            <div className="mb-10">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">DAFTAR PERSYARATAN </span>
                <span className="text-primary">PENDONOR DARAH</span>
              </h2>
              
              <div className="border border-grey-medium/50 rounded-md">
                <div className="p-4 border-b border-grey-medium/50 bg-grey-light/20">
                  <p className="font-semibold text-grey-dark">{data.pendonor.title}</p>
                </div>
                <div className="p-6">
                  <p className="text-sm text-grey-dark whitespace-pre-line leading-relaxed">
                    {data.pendonor.content}
                  </p>
                </div>
              </div>
            </div>

            {/* Bagian Booking Darah */}
            <div className="mb-8">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">DAFTAR PERSYARATAN </span>
                <span className="text-primary">BOOKING DARAH</span>
              </h2>
              
              <div className="border border-grey-medium/50 rounded-md">
                <div className="p-4 border-b border-grey-medium/50 bg-grey-light/20">
                  <p className="font-semibold text-grey-dark">{data.booking.title}</p>
                </div>
                <div className="p-6">
                  <p className="text-sm text-grey-dark whitespace-pre-line leading-relaxed">
                    {data.booking.content}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button 
                onClick={() => setView("form")}
                className="rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
              >
                Edit
              </button>
            </div>
          </div>
        )}

        {view === "form" && (
          <form onSubmit={handleSaveClick}>
            {/* Bagian Pendonor Darah */}
            <div className="mb-10">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">INPUT PERSYARATAN </span>
                <span className="text-primary">PENDONOR DARAH</span>
              </h2>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Judul" 
                  defaultValue={data?.pendonor.title || ""}
                  required 
                  className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
                />
                
                <textarea 
                  placeholder="Ketik disini.." 
                  required 
                  rows={8}
                  defaultValue={data?.pendonor.content || ""}
                  className="w-full rounded-md border border-grey-medium/50 py-3 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y" 
                ></textarea>
              </div>
            </div>

            {/* Bagian Booking Darah */}
            <div className="mb-10">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                <span className="text-grey-dark">INPUT PERSYARATAN </span>
                <span className="text-primary">BOOKING DARAH</span>
              </h2>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Judul" 
                  defaultValue={data?.booking.title || ""}
                  required 
                  className="w-full rounded-md border border-grey-medium/50 py-2.5 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
                />
                
                <textarea 
                  placeholder="Ketik disini.." 
                  required 
                  rows={8}
                  defaultValue={data?.booking.content || ""}
                  className="w-full rounded-md border border-grey-medium/50 py-3 px-4 text-sm text-grey-dark outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-y" 
                ></textarea>
              </div>
            </div>

            <div className="mt-10 flex space-x-4">
              <button type="submit" className="rounded bg-primary px-8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
                Simpan
              </button>
              {data && (
                <button 
                  type="button" 
                  onClick={() => setView("list")}
                  className="rounded border border-primary px-8 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Reusable Confirm Modal */}
      <ModalConfirm
        isOpen={isSaveModalOpen}
        title="Anda yakin ingin menyimpan?"
        onConfirm={confirmSave}
        onCancel={() => setIsSaveModalOpen(false)}
      />
    </div>
  );
}
