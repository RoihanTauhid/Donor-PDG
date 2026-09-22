# Donor PDG - Backend

Backend untuk aplikasi Donor PDG (Padang) dibangun menggunakan **Golang** dengan framework **Gin** dan menggunakan **PostgreSQL** sebagai basis datanya (melalui ORM **GORM**). 

Proyek ini telah mengadopsi pola arsitektur *Clean Architecture* sederhana yang memisahkan antara `Routes`, `Controllers`, `Services`, dan `Repositories`.

## 📌 Status Pengembangan Saat Ini

Berdasarkan analisis struktur kode, fitur-fitur inti berikut **sudah berhasil dibuat dan diimplementasikan**:

### 1. 👤 Modul Pengguna (Authentication & Profile)
- **Register**: Pendaftaran pengguna baru.
- **Login**: Autentikasi pengguna (menggunakan Token/JWT).
- **Profil**: Pengguna yang sudah login dapat melihat (`GET /profile`) dan mengubah data profil mereka (`PUT /profile`).

### 2. 🏥 Modul Rumah Sakit & Stok Darah
- **Publik**: Pengguna umum dapat melihat daftar semua rumah sakit dan stok darahnya (`GET /hospitals`), serta detail spesifik rumah sakit (`GET /hospitals/:id`).
- **Admin**: Memiliki akses penuh (CRUD) untuk menambah, mengubah, dan menghapus data rumah sakit & stok darah.

### 3. 🩸 Modul Donasi Darah
- **User (Pendonor)**: Pengguna yang sudah login dapat mengajukan permohonan donor darah (`POST /donations`) dan melihat riwayat donasi mereka sendiri (`GET /my-donations`).
- **Admin**: Admin dapat melihat semua riwayat pengajuan donasi dari seluruh user (`GET /admin/donations`) dan menyetujui/memvalidasi donasi tersebut (`PUT /admin/donations/:id/approve`).


---

## 🛠️ Teknologi yang Digunakan
- **Bahasa Pemrograman**: Go (Golang)
- **Web Framework**: Gin Gonic
- **Database**: PostgreSQL
- **ORM**: GORM
- **Keamanan**: JWT Middleware untuk rute terproteksi (User & Admin Only)
- **Konfigurasi Lingkungan**: Godotenv (`.env`)

## 📂 Struktur Direktori Utama
- `/config`: Konfigurasi koneksi ke Database (PostgreSQL).
- `/controllers`: Menangani HTTP request/response.
- `/middlewares`: Middleware untuk autentikasi (Auth) dan otorisasi (Admin Role).
- `/models`: Struktur data tabel database (User, HospitalBlood, Donation).
- `/repositories`: Menangani operasi langsung ke Database.
- `/routes`: Definisi jalur API (API routing).
- `/services`: Menangani logika bisnis aplikasi.
- `/utils`: Fungsi bantuan atau utilitas.
- `main.go`: Titik masuk (entry point) aplikasi.
