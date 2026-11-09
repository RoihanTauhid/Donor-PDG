"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/service/authService";
import { formatIndonesianDate } from "@/utils/formatDate";

export default function BookingDarahPage() {
  const router = useRouter();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [name, setName] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("Laki-laki");
  const [bloodType, setBloodType] = useState("A+");
  const [pickupDate, setPickupDate] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");

  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const user = await authService.getProfile();
        if (user) {
          setUserProfile(user);
          if (user.name) setName(user.name);
          if (user.phone) setPhone(user.phone);
          if (user.blood_type) {
            let bt = user.blood_type.toUpperCase().trim();
            if (!bt.endsWith("+") && !bt.endsWith("-")) {
              bt = bt + (user.rhesus || "+");
            }
            setBloodType(bt);
          }
          if (user.gender) setGender(user.gender);
          if (user.address) setAddress(user.address);
          if (user.birth_date) setBirthDate(user.birth_date);
        }
      } catch (err) {
        console.error("Gagal memuat profil:", err);
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Simpan booking ke localStorage agar muncul di riwayat booking user
    if (typeof window !== "undefined") {
      const formattedDate = pickupDate ? formatIndonesianDate(pickupDate) : formatIndonesianDate(new Date());
      const newBooking = {
        id: Date.now(),
        userId: userProfile?.id,
        userEmail: userProfile?.email || "",
        namaPasien: name,
        golonganDarah: bloodType,
        tanggal: formattedDate,
        keterangan: medicalHistory || "Kebutuhan transfusi darah pasien.",
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      const existing = JSON.parse(localStorage.getItem("local_blood_bookings") || "[]");
      localStorage.setItem("local_blood_bookings", JSON.stringify([newBooking, ...existing]));
    }

    setShowSuccessModal(true);
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    router.push("/dashboard/riwayat-booking");
  };

  return (
    <div className="w-full max-w-3xl">
      <h2 className="text-xl md:text-2xl font-extrabold tracking-tight mb-8 uppercase">
        <span className="text-grey-dark">ISI DATA </span>
        <span className="text-primary">BOOKING DARAH</span>
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Nama Lengkap</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Nomor Identifikasi (KTP atau Kartu Identitas Lainnya)</label>
          <input
            type="text"
            value={identityNumber}
            onChange={(e) => setIdentityNumber(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Alamat</label>
          <textarea
            rows={4}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none"
            required
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Nomor Telepon</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Tanggal Lahir</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-3">Jenis Kelamin</label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-sm text-grey-dark">
              <input
                type="radio"
                name="jenisKelamin"
                value="Laki-laki"
                checked={gender === "Laki-laki"}
                onChange={(e) => setGender(e.target.value)}
                className="w-4 h-4 text-primary rounded-sm border-grey-medium focus:ring-primary"
              />
              <span>Laki-laki</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm text-grey-dark">
              <input
                type="radio"
                name="jenisKelamin"
                value="Perempuan"
                checked={gender === "Perempuan"}
                onChange={(e) => setGender(e.target.value)}
                className="w-4 h-4 text-primary rounded-sm border-grey-medium focus:ring-primary"
              />
              <span>Perempuan</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">
            Kebutuhan Golongan Darah & Rhesus <span className="text-primary">*</span>
          </label>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {[
              { type: "A+", desc: "Umum" },
              { type: "A-", desc: "Rh-" },
              { type: "B+", desc: "Umum" },
              { type: "B-", desc: "Rh-" },
              { type: "AB+", desc: "Umum" },
              { type: "AB-", desc: "Rh-" },
              { type: "O+", desc: "Umum" },
              { type: "O-", desc: "Rh-" },
            ].map((item) => (
              <label
                key={item.type}
                className={`flex flex-col items-center justify-center py-2 px-2 rounded-lg border-2 cursor-pointer transition-all text-center ${
                  bloodType === item.type
                    ? "border-primary bg-red-50 text-primary shadow-xs font-black"
                    : "border-gray-200 text-grey-dark hover:border-gray-300 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="golonganDarah"
                  value={item.type}
                  checked={bloodType === item.type}
                  onChange={(e) => setBloodType(e.target.value)}
                  className="sr-only"
                />
                <span className="font-bold text-sm">{item.type}</span>
                <span className={`text-[9px] ${item.desc === "Rh-" ? "text-amber-700 font-bold" : "text-grey-medium"}`}>
                  {item.desc}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Tanggal Penjemputan</label>
          <input
            type="date"
            value={pickupDate}
            onChange={(e) => setPickupDate(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-grey-dark mb-2">Kebutuhan Darah untuk Apa?</label>
          <textarea
            rows={4}
            value={medicalHistory}
            onChange={(e) => setMedicalHistory(e.target.value)}
            className="w-full bg-white px-4 py-2.5 rounded-md border border-grey-medium/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none"
            placeholder="Contoh: Operasi caesar, tindakan medis darurat, transfusi rutin thalassemia, dll."
            required
          ></textarea>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded flex items-center gap-2 transition-colors font-medium text-xs md:text-sm"
          >
            Kirim
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </form>

      {/* Success Modal Overlay */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md shadow-2xl max-w-[300px] w-full p-6 pt-10 pb-8 relative flex flex-col items-center text-center animate-in fade-in zoom-in duration-200">
            <button 
              onClick={closeSuccessModal}
              className="absolute top-3 right-3 text-grey-medium hover:text-grey-dark"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            <h3 className="text-[15px] font-bold text-grey-dark mb-6">Data Booking Berhasil Terkirim</h3>
            
            <button 
              onClick={closeSuccessModal}
              className="bg-primary hover:bg-primary-dark text-white px-8 py-1.5 rounded-md font-bold text-sm transition-colors"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
