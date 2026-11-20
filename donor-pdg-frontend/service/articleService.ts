import { API_BASE_URL, BACKEND_URL, getAuthHeaders, getAuthHeadersFormData } from "./api";

export interface ArticleData {
  id: number;
  user_id?: number;
  hospital_id?: number;
  title: string;
  slug?: string;
  category: string;
  summary?: string;
  content: string;
  image?: string;
  author_name: string;
  author_role: "hospital" | "admin";
  status: "pending" | "approved" | "rejected";
  is_priority?: boolean;
  rejection_reason?: string;
  approved_at?: string;
  created_at?: string;
  updated_at?: string;
  hospital?: {
    id: number;
    name: string;
    image?: string;
  };
}

const STORAGE_KEY = "local_donor_articles_v2";

// Daftar artikel resmi terverifikasi dari poster kegiatan donor darah
export const DEFAULT_APPROVED_ARTICLES: ArticleData[] = [
  {
    id: 1,
    title: 'Yuk Donor Darah: Aksi Kemanusiaan Bersama PMI & MBA FEB UGM — "Kamu Sehat, Mereka Selamat"',
    slug: "yuk-donor-darah-aksi-kemanusiaan-pmi-mba-feb-ugm",
    category: "Aksi & Kegiatan",
    summary:
      "Palang Merah Indonesia berkolaborasi dengan civitas akademika MBA FEB UGM menggelar bakti sosial donor darah terbuka untuk umum pada Kamis, 12 Februari 2026.",
    content:
      "Palang Merah Indonesia (PMI) bersama Program Magister Manajemen Fakultas Ekonomika dan Bisnis Universitas Gadjah Mada (MBA FEB UGM) mengajak seluruh lapisan masyarakat dan civitas akademika untuk berpartisipasi dalam kegiatan bakti sosial kemanusiaan bertajuk \"Yuk Donor Darah: Kamu Sehat, Mereka Selamat\".\n\n" +
      "Kegiatan donor darah sukarela ini diselenggarakan terbuka untuk umum sebagai wujud nyata kepedulian sosial guna membantu ketersediaan stok darah bagi pasien yang membutuhkan tindakan transfusi darurat dan operasi bedah medis.\n\n" +
      "### Jadwal & Lokasi Pelaksanaan:\n" +
      "- Hari & Tanggal: Kamis, 12 Februari 2026\n" +
      "- Waktu Pelaksanaan: Pukul 11.00 – 14.00 WIB\n" +
      "- Tempat: Gedung MBA FEB UGM Jakarta, Lantai 6 Ruang 618\n" +
      "- Kategori Peserta: Terbuka untuk Umum & Seluruh Civitas Akademika\n\n" +
      "### Ketentuan & Fasilitas Bagi Pendonor:\n" +
      "1. Identitas Diri: Calon pendonor diwajibkan membawa kartu identitas resmi (KTP / SIM / Kartu Mahasiswa / Kartu Digital Donor.Pdg).\n" +
      "2. Kondisi Fisik: Sehat jasmani, istirahat cukup minimal 5 jam malam sebelumnya, dan telah sarapan atau makan berat 2 jam sebelum mendonor.\n" +
      "3. Fasilitas & Konsumsi: Panitia menyediakan konsumsi bergizi, suplemen zat besi, vitamin, serta souvenir menarik bagi setiap pendonor yang lolos skrining medis.\n\n" +
      "### Kontak Pendaftaran & Narahubung:\n" +
      "- Kamsudin: 081-1341-189\n" +
      "- Tata: 0821-1188-7788\n\n" +
      "Setetes darah Anda adalah lentera harapan bagi sesama. Mari luangkan waktu sejenak untuk berbagi kehidupan!",
    image: "/images/poster-donor-febugm.jpg",
    author_name: "PMI & MBA FEB UGM",
    author_role: "admin",
    status: "approved",
    is_priority: true,
    created_at: "2026-02-12T09:00:00Z",
    approved_at: "2026-02-12T10:00:00Z",
  },
  {
    id: 2,
    title: "4 Manfaat Menakjubkan Donor Darah Rutin Bagi Kesehatan Fisik & Mental Pendonor",
    slug: "4-manfaat-menakjubkan-donor-darah-rutin",
    category: "Tips Kesehatan",
    summary:
      "Mendonorkan darah secara teratur terbukti melancarkan sirkulasi darah, menyeimbangkan zat besi, mendeteksi penyakit sedini mungkin, hingga meningkatkan kesehatan emosional.",
    content:
      "Banyak orang mengira donor darah semata-mata hanya menguntungkan pasien penerima transfusi. Faktanya, berdasarkan penelitian medis dan rilis resmi Palang Merah Indonesia (PMI), mendonorkan darah secara berkala memberikan segudang manfaat luar biasa bagi tubuh pendonor itu sendiri.\n\n" +
      "Berikut adalah 4 manfaat utama mendonorkan darah secara rutin:\n\n" +
      "### 1. Aliran Darah di Tubuh Menjadi Lebih Lancar\n" +
      "Donor darah secara berkala dapat membantu menurunkan kekentalan (viskositas) darah. Aliran darah yang lebih lancar mencegah terjadinya gesekan berlebih pada lapisan dalam pembuluh darah, sehingga organ-organ vital seperti otak dan jantung mendapatkan suplai nutrisi dan oksigen secara optimal.\n\n" +
      "### 2. Menyeimbangkan Kadar Zat Besi & Mengurangi Risiko Jantung & Stroke\n" +
      "Zat besi yang berlebihan di dalam tubuh dapat memicu stres oksidatif dan penumpukan plak pada dinding pembuluh arteri. Dengan mendonorkan darah secara teratur, kelebihan zat besi akan tereliminasi secara alami sehingga secara signifikan menurunkan risiko penyakit jantung koroner dan serangan stroke.\n\n" +
      "### 3. Pemeriksaan Kesehatan Berkala Secara Teratur\n" +
      "Sebelum darah diambil, setiap calon pendonor wajib menjalani pemeriksaan fisik awal oleh tenaga medis UTD faskes, meliputi pemeriksaan tensi, denyut nadi, kadar Hb, serta skrining penyakit menular. Hal ini menjadi sarana deteksi dini kesehatan diri yang sangat bermanfaat secara gratis.\n\n" +
      "### 4. Kebahagiaan Batin dan Pahala Kemanusiaan yang Melimpah\n" +
      "Membantu menyelamatkan nyawa orang yang sedang berjuang melawan kondisi kritis melepaskan hormon endorfin dan oksitosin di otak. Rasa bahagia karena berbuat kebaikan terbukti efektif meredakan stres, mencegah kecemasan, serta memberikan kepuasan batin yang mendalam.\n\n" +
      "Jadikan donor darah sebagai gaya hidup sehat Anda! Daftarkan jadwal donor darah Anda berikutnya melalui platform Donor.Pdg Kota Padang.",
    image: "/images/poster-manfaat-donor.jpg",
    author_name: "Palang Merah Indonesia (PMI)",
    author_role: "admin",
    status: "approved",
    is_priority: true,
    created_at: "2026-02-15T08:30:00Z",
    approved_at: "2026-02-15T09:00:00Z",
  },
  {
    id: 3,
    title: 'Aksi Kemanusiaan Siloam Hospitals & PMI: "Give Blood, Give Life" — Jadwal & Syarat Donor',
    slug: "aksi-kemanusiaan-siloam-hospitals-pmi-give-blood-give-life",
    category: "Edukasi Donor",
    summary:
      "Siloam International Hospitals berkolaborasi dengan Palang Merah Indonesia menggelar donor darah massal \"Give Blood, Give Life\" dengan sistem walk-in registration.",
    content:
      "Sebagai bentuk komitmen nyata dalam mendukung ketersediaan stok darah faskes dan pelayanan pasien transfusi, Siloam International Hospitals berkolaborasi bersama Palang Merah Indonesia (PMI) menyelenggarakan program donor darah kemanusiaan bertema \"Give Blood, Give Life\".\n\n" +
      "Kegiatan ini memfasilitasi pendonor sukarela melalui alur pelayanan cepat (walk-in registration) yang aman, higienis, dan didampingi langsung oleh tim dokter faskes transfusi.\n\n" +
      "### Jadwal Pelaksanaan Kegiatan:\n" +
      "- Hari & Tanggal: Jumat, 31 Juli 2026\n" +
      "- Waktu Layanan: Pukul 08.00 – 11.00 WIB\n" +
      "- Lokasi: Ruang Serbaguna Lantai 2B\n" +
      "- Metode Pendaftaran: Pendaftaran langsung di lokasi (Walk-in registration) di meja registrasi Ruang Serbaguna\n\n" +
      "### Syarat Kelayakan Donor Darah:\n" +
      "Demi keselamatan dan kesehatan pendonor maupun calon pasien transfusi, pastikan Anda memenuhi kriteria kelayakan medis berikut:\n" +
      "1. Kesehatan Fisik: Berada dalam kondisi sehat jasmani dan rohani, tidak sedang demam, flu, atau mengonsumsi antibiotik dalam 3 hari terakhir.\n" +
      "2. Rentang Usia: Berusia antara 17 hingga 65 tahun (pendonor berusia 17 tahun wajib memiliki izin tertulis orang tua/wali).\n" +
      "3. Berat Badan: Memiliki berat badan minimal 45 kg.\n" +
      "4. Khusus Wanita: Tidak sedang dalam masa menstruasi hari ke-1 sampai ke-3, hamil, atau sedang menyusui bayi.\n" +
      "5. Istirahat Cukup: Tidur malam minimal 5 jam dan telah makan 2-3 jam sebelum pengambilan darah.\n\n" +
      "Mari ajak keluarga, rekan kerja, dan sahabat Anda untuk bersama-sama mendonorkan darah!",
    image: "/images/poster-donor-siloam.jpg",
    author_name: "Siloam Hospitals & PMI",
    author_role: "hospital",
    status: "approved",
    is_priority: false,
    created_at: "2026-07-31T08:00:00Z",
    approved_at: "2026-07-31T08:30:00Z",
  },
  {
    id: 4,
    title: "Peringatan Hari Penyakit Paru Obstruktif Kronis (PPOK) Sedunia: Kenali Gejala, Pencegahan, dan Pentingnya Deteksi Dini",
    slug: "peringatan-hari-penyakit-paru-obstruktif-kronis-ppok-sedunia",
    category: "Peringatan Kesehatan",
    summary:
      'Dalam rangka Hari PPOK Sedunia 19 November 2026 bertema "Diagnosis dan Penanganan Dini untuk Kehidupan yang Lebih Baik", mari kenali gejala paru obstruktif kronis dan jaga paru-paru Anda.',
    content:
      "Setiap tanggal 19 November, dunia memperingati Hari Penyakit Paru Obstruktif Kronis (PPOK) Sedunia (World COPD Day). Peringatan tahun 2026 ini mengusung tema penting: \"Diagnosis dan Penanganan Dini untuk Kehidupan yang Lebih Baik\".\n\n" +
      "Palang Merah Indonesia (PMI) mengajak masyarakat Kota Padang dan sekitarnya untuk meningkatkan kepedulian terhadap kesehatan sistem pernapasan serta memahami faktor risiko yang dapat memicu kerusakan paru-paru permanen.\n\n" +
      "---\n\n" +
      "### Apa Itu Penyakit Paru Obstruktif Kronis (PPOK)?\n" +
      "PPOK adalah penyakit paru kronis progresif yang ditandai dengan hambatan aliran udara di saluran pernapasan. Kondisi ini umumnya mencakup dua kondisi medis utama:\n" +
      "1. Bronkitis Kronis: Peradangan jangka panjang pada lapisan saluran bronkus yang menyebabkan penumpukan lendir/dahak berlebih.\n" +
      "2. Emfisema: Kerusakan bertahap pada kantung udara (alveoli) paru-paru, yang menurunkan kapasitas penyerapan oksigen ke dalam aliran darah.\n\n" +
      "---\n\n" +
      "### Kenali Gejala Awal PPOK:\n" +
      "PPOK sering berkembang secara perlahan tanpa disadari. Waspadai tanda-tanda berikut:\n" +
      "- Sesak Napas: Terutama saat melakukan aktivitas fisik ringan seperti menaiki tangga atau berjalan santai.\n" +
      "- Batuk Kronis Berdahak: Batuk berdahak yang tidak kunjung sembuh selama berminggu-minggu.\n" +
      "- Mengi (Napas Berbunyi): Suara napas berdecit akibat penyempitan saluran napas.\n" +
      "- Kelelahan & Lemas: Pasokan oksigen dalam darah yang kurang memadai membuat tubuh cepat letih.\n\n" +
      "---\n\n" +
      "### Langkah Pencegahan & Hidup Sehat:\n" +
      "1. Hindari Rokok & Asap Rokok: Merokok (termasuk rokok elektrik/vape) dan paparan asap rokok pasif adalah penyebab utama lebih dari 80% kasus PPOK.\n" +
      "2. Gunakan Masker di Area Berpolusi: Lindungi paru-paru dari polusi udara jalan raya, debu industri, dan asap pembakaran sampah.\n" +
      "3. Pemeriksaan Fungsi Paru (Spirometri): Lakukan uji spirometri di fasilitas kesehatan terdekat jika Anda memiliki riwayat merokok atau sesak berkepanjangan.\n" +
      "4. Gaya Hidup Aktif & Asupan Bergizi: Konsumsi makanan kaya antioksidan dan rutin berolahraga ringan untuk menjaga stamina paru.\n\n" +
      "Menjaga kesehatan paru-paru juga berdampak langsung pada kualitas darah dan hemoglobin Anda. Sayangi paru-paru Anda mulai hari ini demi nafas lega di masa depan!",
    image: "/images/poster-hari-ppok.jpg",
    author_name: "Palang Merah Indonesia (PMI)",
    author_role: "admin",
    status: "approved",
    is_priority: false,
    created_at: "2026-11-19T08:00:00Z",
    approved_at: "2026-11-19T08:30:00Z",
  },
];

function getStoredArticles(): ArticleData[] {
  if (typeof window === "undefined") return DEFAULT_APPROVED_ARTICLES;
  try {
    // Bersihkan data dummy lama jika ada di localStorage
    const legacyRaw = localStorage.getItem("local_donor_articles_v1");
    if (legacyRaw) {
      localStorage.removeItem("local_donor_articles_v1");
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_APPROVED_ARTICLES));
      return DEFAULT_APPROVED_ARTICLES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const realOnly = parsed.filter((a: ArticleData) => ![101, 102, 103, 104].includes(a.id));
      return realOnly.length > 0 ? realOnly : DEFAULT_APPROVED_ARTICLES;
    }
    return DEFAULT_APPROVED_ARTICLES;
  } catch {
    return DEFAULT_APPROVED_ARTICLES;
  }
}

function saveStoredArticles(articles: ArticleData[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  } catch (e) {
    console.warn("Gagal menyimpan artikel ke localStorage:", e);
  }
}

export const articleService = {
  /**
   * Mengambil URL penuh untuk gambar artikel (jika path dimulai dengan /uploads)
   */
  getImageUrl(imagePath?: string): string {
    if (!imagePath) return "/images/medical-checkup.jpg";
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://") || imagePath.startsWith("data:")) {
      return imagePath;
    }
    if (imagePath.startsWith("/images/")) {
      return imagePath;
    }
    if (imagePath.startsWith("/")) {
      return `${BACKEND_URL}${imagePath}`;
    }
    return `${BACKEND_URL}/${imagePath}`;
  },

  /**
   * Mengambil semua artikel yang SUDAH DISETUJUI ADMIN (Publik: Landing page & Menu Berita User)
   */
  async getPublicArticles(): Promise<ArticleData[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/articles`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          // Urutkan artikel prioritas di bagian teratas
          return (json.data as ArticleData[]).sort((a, b) => (b.is_priority ? 1 : 0) - (a.is_priority ? 1 : 0));
        }
      }
    } catch (e) {
      console.warn("Koneksi API getPublicArticles dialihkan ke penyimpanan lokal:", e);
    }

    // Fallback lokal: Hanya artikel dengan status approved, urutkan prioritas di awal
    return getStoredArticles()
      .filter((a) => a.status === "approved")
      .sort((a, b) => (b.is_priority ? 1 : 0) - (a.is_priority ? 1 : 0));
  },

  /**
   * Mengambil satu artikel detail berdasarkan ID
   */
  async getArticleById(id: number): Promise<ArticleData | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/articles/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) return json.data;
      }
    } catch {
      // fallback local
    }

    const all = getStoredArticles();
    return all.find((a) => a.id === id) || null;
  },

  /**
   * Mengambil semua artikel yang diajukan oleh Rumah Sakit yang sedang login
   */
  async getHospitalArticles(hospitalName?: string): Promise<ArticleData[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/hospital/articles`, {
        method: "GET",
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch (e) {
      console.warn("Koneksi API getHospitalArticles dialihkan ke lokal:", e);
    }

    // Fallback lokal berdasarkan nama RS / peran hospital
    const all = getStoredArticles();
    if (hospitalName) {
      return all.filter((a) => a.author_name.toLowerCase().includes(hospitalName.toLowerCase()) || a.author_role === "hospital");
    }
    return all.filter((a) => a.author_role === "hospital");
  },

  /**
   * Rumah Sakit membuat artikel baru (STATUS OTOMATIS: PENDING, harus disetujui Admin)
   */
  async createHospitalArticle(data: {
    title: string;
    category: string;
    summary?: string;
    content: string;
    author_name: string;
    image_file?: File | null;
    image_url?: string;
  }): Promise<ArticleData> {
    try {
      let res: Response;
      if (data.image_file) {
        const formData = new FormData();
        formData.append("title", data.title);
        formData.append("category", data.category || "Kesehatan");
        if (data.summary) formData.append("summary", data.summary);
        formData.append("content", data.content);
        formData.append("author_name", data.author_name);
        formData.append("image", data.image_file);

        res = await fetch(`${API_BASE_URL}/hospital/articles`, {
          method: "POST",
          headers: getAuthHeadersFormData(),
          body: formData,
        });
      } else {
        res = await fetch(`${API_BASE_URL}/hospital/articles`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            title: data.title,
            category: data.category || "Kesehatan",
            summary: data.summary,
            content: data.content,
            author_name: data.author_name,
            image: data.image_url || "",
          }),
        });
      }

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          // Sync ke lokal
          const all = getStoredArticles();
          saveStoredArticles([json.data, ...all.filter((a) => a.id !== json.data.id)]);
          return json.data;
        }
      }
    } catch (e) {
      console.warn("API createHospitalArticle dialihkan ke simpan lokal:", e);
    }

    // Fallback lokal: buat data artikel dengan status PENDING
    const newArt: ArticleData = {
      id: Date.now(),
      title: data.title,
      slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: data.category || "Kesehatan",
      summary: data.summary || data.content.slice(0, 150) + "...",
      content: data.content,
      image: data.image_url || "",
      author_name: data.author_name || "Petugas Rumah Sakit",
      author_role: "hospital",
      status: "pending", // Menunggu persetujuan admin!
      created_at: new Date().toISOString(),
    };

    const current = getStoredArticles();
    saveStoredArticles([newArt, ...current]);
    return newArt;
  },

  /**
   * Admin membuat dan menerbitkan artikel langsung (otomatis status approved)
   */
  async createAdminArticle(data: {
    title: string;
    category: string;
    summary?: string;
    content: string;
    author_name: string;
    image_file?: File | null;
    image_url?: string;
  }): Promise<ArticleData> {
    try {
      let res: Response;
      if (data.image_file) {
        const formData = new FormData();
        formData.append("title", data.title);
        formData.append("category", data.category || "Tips Kesehatan");
        if (data.summary) formData.append("summary", data.summary);
        formData.append("content", data.content);
        formData.append("author_name", data.author_name);
        formData.append("image", data.image_file);

        res = await fetch(`${API_BASE_URL}/admin/articles`, {
          method: "POST",
          headers: getAuthHeadersFormData(),
          body: formData,
        });
      } else {
        res = await fetch(`${API_BASE_URL}/admin/articles`, {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            title: data.title,
            category: data.category || "Tips Kesehatan",
            summary: data.summary,
            content: data.content,
            author_name: data.author_name,
            image: data.image_url || "",
          }),
        });
      }

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const all = getStoredArticles();
          saveStoredArticles([json.data, ...all.filter((a) => a.id !== json.data.id)]);
          return json.data;
        }
      }
    } catch (e) {
      console.warn("API createAdminArticle dialihkan ke simpan lokal:", e);
    }

    // Fallback lokal jika offline
    const newArt: ArticleData = {
      id: Date.now(),
      title: data.title,
      slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      category: data.category || "Tips Kesehatan",
      summary: data.summary || data.content.slice(0, 150) + "...",
      content: data.content,
      image: data.image_url || "/images/medical-checkup.jpg",
      author_name: data.author_name || "Admin PMI Kota Padang",
      author_role: "admin",
      status: "approved",
      is_priority: false,
      created_at: new Date().toISOString(),
      approved_at: new Date().toISOString(),
    };

    const current = getStoredArticles();
    saveStoredArticles([newArt, ...current]);
    return newArt;
  },

  /**
   * Mengambil semua artikel untuk manajemen dan persetujuan Admin
   */
  async getAllAdminArticles(): Promise<ArticleData[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/articles`, {
        method: "GET",
        headers: getAuthHeaders(),
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          return json.data;
        }
      }
    } catch (e) {
      console.warn("Koneksi API getAllAdminArticles dialihkan ke lokal:", e);
    }

    return getStoredArticles();
  },

  /**
   * Admin menyetujui artikel rumah sakit agar tayang di landing page & berita user
   */
  async approveArticle(id: number): Promise<ArticleData> {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/articles/${id}/approve`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const all = getStoredArticles();
          saveStoredArticles(all.map((a) => (a.id === id ? json.data : a)));
          return json.data;
        }
      }
    } catch (e) {
      console.warn("API approveArticle dialihkan ke lokal:", e);
    }

    const all = getStoredArticles();
    const updated = all.map((a) => {
      if (a.id === id) {
        return {
          ...a,
          status: "approved" as const,
          rejection_reason: undefined,
          approved_at: new Date().toISOString(),
        };
      }
      return a;
    });
    saveStoredArticles(updated);
    return updated.find((a) => a.id === id)!;
  },

  /**
   * Admin menolak artikel rumah sakit dengan alasan
   */
  async rejectArticle(id: number, reason: string): Promise<ArticleData> {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/articles/${id}/reject`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const all = getStoredArticles();
          saveStoredArticles(all.map((a) => (a.id === id ? json.data : a)));
          return json.data;
        }
      }
    } catch (e) {
      console.warn("API rejectArticle dialihkan ke lokal:", e);
    }

    const all = getStoredArticles();
    const updated = all.map((a) => {
      if (a.id === id) {
        return {
          ...a,
          status: "rejected" as const,
          rejection_reason: reason || "Belum sesuai dengan pedoman publikasi kesehatan.",
        };
      }
      return a;
    });
    saveStoredArticles(updated);
    return updated.find((a) => a.id === id)!;
  },

  /**
   * Admin mengatur status prioritas artikel untuk 2 slot kartu besar di Landing Page
   */
  async togglePriority(id: number): Promise<ArticleData> {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/articles/${id}/priority`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const all = getStoredArticles();
          saveStoredArticles(all.map((a) => (a.id === id ? json.data : a)));
          return json.data;
        }
      }
    } catch (e) {
      console.warn("API togglePriority dialihkan ke lokal:", e);
    }

    const all = getStoredArticles();
    const updated = all.map((a) => {
      if (a.id === id) {
        return {
          ...a,
          is_priority: !a.is_priority,
        };
      }
      return a;
    });
    saveStoredArticles(updated);
    return updated.find((a) => a.id === id)!;
  },

  /**
   * Menghapus artikel
   */
  async deleteArticle(id: number, isAdmin = false): Promise<boolean> {
    try {
      const endpoint = isAdmin
        ? `${API_BASE_URL}/admin/articles/${id}`
        : `${API_BASE_URL}/hospital/articles/${id}`;
      const res = await fetch(endpoint, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const all = getStoredArticles();
        saveStoredArticles(all.filter((a) => a.id !== id));
        return true;
      }
    } catch {
      // fallback
    }

    const all = getStoredArticles();
    saveStoredArticles(all.filter((a) => a.id !== id));
    return true;
  },
};
