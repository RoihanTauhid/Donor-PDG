# DONOR-PDG (Sistem Pengelolaan Donor & Permohonan Darah Kota Padang)

Aplikasi web modern berbasis full-stack untuk memfasilitasi kebutuhan donor darah dan permohonan darah darurat di Kota Padang dengan dukungan 3 Role: **Super Admin (PMI/Dinkes)**, **Rumah Sakit (Faskes)**, dan **Pendonor (Masyarakat)**.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: Next.js 16 (App Router & Turbopack), React 19, TypeScript, Tailwind CSS
- **Backend**: Go 1.24+ (Gin Web Framework, GORM ORM)
- **Database**: PostgreSQL 16
- **Caching Layer**: Redis 7 Alpine
- **Containerization**: Docker & Docker Compose (Multi-stage lightweight images)
- **CI/CD Automation**: GitHub Actions (Continuous Integration & Continuous Deployment)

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

## 🔄 Alur CI/CD (Continuous Integration & Continuous Deployment)

Proyek ini telah dilengkapi pipeline otomatisasi GitHub Actions profesional yang terbagi menjadi dua workflow:

### 1. CI Pipeline (`.github/workflows/ci.yml`)
Otomatis berjalan pada setiap `push` dan `pull_request` ke cabang `main`, `master`, atau `develop`.

```mermaid
flowchart LR
    A[Push / PR] --> B[Backend CI]
    A --> C[Frontend CI]
    B --> D[Docker & Compose Validation]
    C --> D
    
    subgraph Backend CI
        B1[Verify Modules] --> B2[Go Vet Static Analysis]
        B2 --> B3[Go Unit & Race Tests]
        B3 --> B4[Compile Binary]
    end

    subgraph Frontend CI
        C1[npm ci] --> C2[ESLint Code Quality]
        C2 --> C3[TypeScript Type Check]
        C3 --> C4[Next.js Production Build]
    end

    subgraph Docker Validation
        D1[docker compose config] --> D2[Build Backend Image]
        D2 --> D3[Build Frontend Image]
    end
```

- **Backend CI**:
  - `go mod verify`: Memverifikasi integritas checksum pustaka dependencies.
  - `go vet ./...`: Analisis statis mendeteksi potensi bug atau memory leak.
  - `go test -v -race`: Menjalankan unit tests dengan pendeteksi *data race condition*.
  - `go build`: Memastikan backend terkompilasi tanpa error.
- **Frontend CI**:
  - `npm ci`: Menginstal dependensi sesuai `package-lock.json`.
  - `npm run lint`: Memvalidasi kepatuhan aturan kode ESLint.
  - `npx tsc --noEmit`: Memverifikasi seluruh tipe data TypeScript.
  - `npm run build`: Mengompilasi 37 halaman aplikasi Next.js 16 secara optimal.
- **Docker Validation**:
  - Menguji sintaks `docker-compose.yml`.
  - Memverifikasi pembuatan kontainer Docker Backend dan Frontend dengan Buildx layer caching.

---

### 2. CD Pipeline (`.github/workflows/cd.yml`)
Otomatis berjalan saat kode di-push/merge ke cabang `main` atau saat pembuatan release tag (`v*.*.*`):

1. **Publish Container Images (GHCR)**:
   - Membangun dan mempublikasikan image ke **GitHub Container Registry (`ghcr.io`)**:
     - `ghcr.io/roiihan/donor-pdg/backend:latest`
     - `ghcr.io/roiihan/donor-pdg/frontend:latest`
   - Tersemat tag commit SHA singkat dan release tag untuk pelacakan versi.
2. **Automated Production Deployment (Opsional via SSH)**:
   - Jika Anda memiliki VPS (DigitalOcean, AWS EC2, GCP Compute, dsb.), tambahkan GitHub Repository Secrets berikut di **Settings -> Secrets and variables -> Actions**:
     - `SERVER_HOST`: IP atau domain server produksi
     - `SERVER_USER`: Username SSH server (misal: `ubuntu` atau `root`)
     - `SERVER_SSH_KEY`: Kunci privat SSH server
     - `SERVER_PORT`: Port SSH (default: `22`)
   - Workflow akan otomatis melakukan SSH ke server dan memperbarui kontainer:
     ```bash
     docker compose pull && docker compose up -d --remove-orphans
     ```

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
