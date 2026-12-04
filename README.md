# Donor PDG

> Platform digital terintegrasi untuk pemantauan stok darah real-time, penjadwalan donor, dan permohonan darah darurat di Kota Padang.

Donor PDG adalah aplikasi web berbasis *full-stack* yang menjembatani kebutuhan transfusi darah antara masyarakat pendonor, fasilitas kesehatan (rumah sakit), dan Palang Merah Indonesia (PMI) Kota Padang ke dalam satu ekosistem terpadu.

---

## 📌 Overview

Keterbatasan akses informasi ketersediaan darah dan proses pencarian donor manual di Kota Padang kerap memicu keterlambatan penanganan pasien darurat. Fragmentasi data antar fasilitas kesehatan serta minimnya sarana penjadwalan terpusat menjadi kendala utama dalam menjaga stabilitas stok darah harian.

Donor PDG hadir sebagai solusi digital untuk mendigitalisasi rantai pasok darah dari hulu ke hilir. Melalui platform ini, masyarakat dapat memantau stok darah secara transparan, mendaftar jadwal donor sesuai jam operasional rumah sakit, dan mengajukan kebutuhan darah darurat secara terverifikasi demi menyelamatkan lebih banyak nyawa.

---

## ✨ Fitur Utama

- **Akses Multi-Role**: Sistem hak akses berbasis peran untuk **Masyarakat / Pendonor**, **Unit Transfusi Rumah Sakit**, dan **Super Administrator (PMI / Dinas Kesehatan)**.
- **Monitoring Stok Darah Real-Time**: Informasi ketersediaan kantong darah terperinci per golongan darah (A, B, AB, O) dan Rhesus (+/-) di setiap rumah sakit.
- **Penjadwalan Donor Terintegrasi**: Pilihan faskes, penyesuaian otomatis hari buka operasional rumah sakit, serta pemilihan sesi waktu donor yang valid.
- **Booking & Permohonan Darah Pasien**: Pengajuan kebutuhan darah terverifikasi dengan validasi batas kuota sesuai sisa stok fisik rumah sakit.
- **Pusat Berita & Edukasi Terverifikasi**: Alur pengajuan artikel oleh rumah sakit dengan persetujuan admin serta pengaturan artikel prioritas di landing page.
- **Notifikasi & Riwayat Transfusi**: Peringatan status persetujuan permohonan dan donor langsung pada header dashboard dilengkapi modal rincian data.
- **Kartu Identitas Digital Pendonor**: Rekap riwayat donor, golongan darah terverifikasi, dan penghitung tanggal kelayakan donor berikutnya.

---

## 🛠️ Tech Stack

| Kategori | Teknologi | Kegunaan / Fungsi |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16 (App Router, Turbopack) | Antarmuka pengguna interaktif, SSR, dan routing dinamis |
| **UI & Styling** | React 19, Tailwind CSS | Komponen modular dan desain antarmuka responsif |
| **Bahasa Pemrograman** | TypeScript, Go (Golang 1.24+) | Keamanan tipe di frontend dan eksekusi backend berkinerja tinggi |
| **Backend Framework** | Gin Web Framework | Perutean RESTful API, validasi data, dan middleware performa tinggi |
| **ORM & Database** | GORM, PostgreSQL 16 | Relational Database Management System untuk penyimpanan data relasional |
| **Caching Layer** | Redis 7 | Penyimpanan cache stok darah dan data analitik untuk latensi rendah |
| **Authentication** | JWT (JSON Web Tokens) & Bcrypt | Keamanan autentikasi sesi dan enkripsi kata sandi pengguna |
| **DevOps & CI/CD** | Docker Compose, GitHub Actions | Orkestrasi kontainer lokal dan otomatisasi uji/deploy sistem |

---

## 📁 Struktur Proyek

```text
Donor-PDG/
├── .github/workflows/      # Konfigurasi pipeline CI/CD (lint, test, build, deploy)
├── donor-pdg-backend/      # Sumber kode RESTful API (Go Gin & GORM)
│   ├── config/             # Koneksi basis data PostgreSQL dan Redis
│   ├── controllers/        # Pengendali alur logika perutean API
│   ├── middlewares/        # Otentikasi JWT, CORS, dan filter hak akses
│   ├── models/             # Definisi skema tabel basis data
│   ├── repositories/       # Lapisan akses data (database queries)
│   ├── routes/             # Pendaftaran rute dan grup endpoint
│   └── services/           # Logika bisnis utama sistem
├── donor-pdg-frontend/     # Sumber kode antarmuka web (Next.js & Tailwind CSS)
│   ├── app/                # Struktur halaman App Router (Landing, User, Admin, RS)
│   ├── components/         # Komponen UI modular (Sidebar, Header, TableCard, Modal)
│   ├── public/             # Aset statis, gambar poster, dan favicon
│   └── service/            # Klien pemanggil REST API dan manajemen sesi
└── docker-compose.yml      # Konfigurasi orkestrasi kontainer seluruh layanan
```

---

## 🚀 Panduan Instalasi & Setup

### Prasyarat
- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/) & Docker Compose *(metode yang direkomendasikan)*, **atau**
- [Go 1.24+](https://golang.org/), [Node.js 20+](https://nodejs.org/), dan [PostgreSQL 16](https://www.postgresql.org/) *(metode manual)*

### 1. Clone Repository
```bash
git clone https://github.com/RoihanTauhid/Donor-PDG.git
cd Donor-PDG
```

### 2. Konfigurasi Environment Variables
Salin contoh environment file untuk backend dan frontend:
```bash
# Konfigurasi Backend
cp donor-pdg-backend/.env.example donor-pdg-backend/.env 2>/dev/null || true

# Konfigurasi Frontend
cp donor-pdg-frontend/.env.example donor-pdg-frontend/.env.local 2>/dev/null || true
```
> *Sesuaikan variabel koneksi database dan kredensial JWT pada file `.env` jika diperlukan.*

### 3. Menjalankan Aplikasi

#### Opsi A: Menggunakan Docker Compose (Paling Cepat)
Jalankan seluruh layanan (PostgreSQL, Redis, Backend, Frontend) dengan satu perintah:
```bash
docker compose up --build -d
```

#### Opsi B: Menjalankan Secara Manual (Development)
**Jalankan Backend (Terminal 1):**
```bash
cd donor-pdg-backend
go mod download
go run main.go
```

**Jalankan Frontend (Terminal 2):**
```bash
cd donor-pdg-frontend
npm install
npm run dev
```

Aplikasi dapat diakses melalui browser: [[http://localhost:3000]](https://donorpdg.roihantauhid.web.id/)([http://localhost:3000](https://donorpdg.roihantauhid.web.id/))
- **API Health Check**: [https://api-donorpdg.roihantauhid.web.id/swagger/index.html](https://api-donorpdg.roihantauhid.web.id/swagger/index.html)
 
---

## 👤 Author

- **Roihan Tauhid** — [GitHub](https://github.com/RoihanTauhid)
