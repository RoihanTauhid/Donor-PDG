# DONOR-PDG (Sistem Pengelolaan Donor & Permohonan Darah Kota Padang)

Aplikasi web modern berbasis full-stack untuk memfasilitasi kebutuhan donor darah dan permohonan darah darurat di Kota Padang dengan dukungan 3 Role: **Super Admin (PMI/Dinkes)**, **Rumah Sakit (Faskes)**, dan **Pendonor (Masyarakat)**.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: Next.js 16 (App Router & Turbopack), React 19, TypeScript, Tailwind CSS
- **Backend**: Go 1.24+ (Gin Web Framework, GORM ORM)
- **Database**: PostgreSQL 16
- **Caching Layer**: Redis 7 Alpine
- **Containerization**: Docker & Docker Compose (Multi-stage lightweight images)

---

## 🚀 Menjalankan Aplikasi Menggunakan Docker

Seluruh layanan aplikasi (PostgreSQL, Redis, Go Backend, dan Next.js Frontend) telah dikontainerisasi dan diorkestrasi secara otomatis dengan Docker Compose.

### 1. Prasyarat
- Pastikan Docker Engine / Docker Desktop telah terpasang dan aktif di komputer Anda.

### 2. Konfigurasi Environment (Opsional)
File `.env.example` telah disediakan di root folder. Jika ingin mengubah port atau kredensial, buat file `.env`:
```bash
cp .env.example .env
```
Default ports:
- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:8080` (Healthcheck: `http://localhost:8080/api/health`, Swagger: `http://localhost:8080/swagger/index.html`)
- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`

### 3. Build & Jalankan Seluruh Kontainer
Jalankan perintah berikut di root folder proyek:
```bash
docker compose up --build -d
```

### 4. Melihat Log Kontainer
```bash
# Seluruh service
docker compose logs -f

# Khusus Backend
docker compose logs -f backend

# Khusus Redis
docker compose logs -f redis
```

### 5. Menghentikan Kontainer
```bash
docker compose down
```
*(Data PostgreSQL, Redis, dan file upload tetap aman tersimpan di Docker volume).*

---

## ⚡ Implementasi Redis Caching

Redis digunakan sebagai high-performance in-memory cache untuk mengoptimalkan kecepatan respons API dan meringankan beban query PostgreSQL:

1. **Stok Darah Rumah Sakit (`hospitals:all`)**:
   - Data agregat stok darah faskes di-cache selama 5 menit.
   - **Otomatis di-invalidasi (Cache Invalidation)** saat ada penambahan RS, perubahan jadwal faskes, konfirmasi donor, atau pengurangan stok darah saat permohonan disetujui.

2. **Statistik Dashboard Admin (`admin:stats`)**:
   - Rekap total pendonor, permohonan darah, stok kantong kota, dan donor selesai di-cache.
   - Otomatis di-invalidasi ketika terjadi pendaftaran user baru, permohonan darah baru, atau perubahan status donor/booking.

3. **Data Riwayat Donor (`donations:all`) & Profil User (`user:profile:<id>`)**:
   - Di-cache untuk mempercepat akses halaman profil dan riwayat.
   - Otomatis di-refresh/dihapus dari cache saat profil diubah atau diverifikasi admin.

---

## 👥 Akun Akses Sistem

Informasi lengkap mengenai akun default dan alur otentikasi (Admin, Rumah Sakit, dan Pendonor) dapat dilihat pada file:
👉 [`akun.txt`](./akun.txt)
