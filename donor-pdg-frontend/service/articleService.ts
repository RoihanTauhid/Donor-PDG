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

const STORAGE_KEY = "local_donor_articles_v1";

// Artikel bawaan awal yang sudah terverifikasi (approved) untuk tampilan landing page & user
export const DEFAULT_APPROVED_ARTICLES: ArticleData[] = [
  {
    id: 101,
    title: "Manfaat Donor Darah Secara Rutin untuk Kesehatan Jantung dan Regenerasi Sel",
    slug: "manfaat-donor-darah-secara-rutin",
    category: "Tips Kesehatan",
    summary:
      "Mendonorkan darah secara teratur membantu menurunkan kekentalan darah, mengurangi kelebihan zat besi, serta merangsang produksi sel darah merah baru dalam tubuh.",
    content:
      "Mendonorkan darah bukan hanya perbuatan mulia yang menyelamatkan nyawa orang lain, tetapi juga memberikan segudang manfaat kesehatan bagi tubuh pendonor itu sendiri.\n\n" +
      "1. Menjaga Kesehatan Kardiovaskular: Donor darah teratur membantu menyeimbangkan kadar zat besi dalam darah. Zat besi yang berlebih berisiko memicu oksidasi kolesterol yang dapat merusak dinding arteri.\n\n" +
      "2. Merangsang Produksi Sel Darah Baru: Pasca donor, sumsum tulang belakang akan terpicu untuk memproduksi sel-sel darah merah segar dan kaya oksigen dalam hitungan minggu.\n\n" +
      "3. Pemeriksaan Kesehatan Gratis: Setiap kali mendonor, tekanan darah, denyut nadi, kadar hemoglobin (Hb), serta skrining penyakit menular (seperti Hepatitis B, C, HIV, dan Sifilis) akan diperiksa secara ketat oleh tim medis UTD.",
    image: "/images/medical-checkup.jpg",
    author_name: "RSUP Dr. M. Djamil Padang",
    author_role: "hospital",
    status: "approved",
    is_priority: true,
    created_at: "2026-11-15T09:00:00Z",
    approved_at: "2026-11-15T10:00:00Z",
  },
  {
    id: 102,
    title: "Hal Penting yang Wajib Dilakukan Sebelum dan Setelah Mendonorkan Darah",
    slug: "hal-penting-sebelum-setelah-donor-darah",
    category: "Edukasi Donor",
    summary:
      "Pastikan tidur cukup minimal 5 jam, konsumsi air putih lebih banyak, dan hindari aktivitas fisik berat selama 5 jam pasca proses transfusi.",
    content:
      "Banyak calon pendonor darah yang mengalami pembatalan jadwal karena kadar Hb rendah atau tekanan darah tidak stabil akibat kelelahan.\n\n" +
      "Persiapan Sebelum Donor:\n" +
      "- Tidur malam yang cukup minimal 5 jam sebelum jadwal donor.\n" +
      "- Minum minimal 3-4 gelas air putih 2 jam sebelum pengambilan darah.\n" +
      "- Sarapan atau makan berat 2-3 jam sebelum donor darah (hindari makanan berlemak tinggi).\n\n" +
      "Perawatan Pasca Donor:\n" +
      "- Duduk dan istirahat santai selama 10-15 menit di ruang observasi faskes.\n" +
      "- Jangan langsung melepas plester pada lengan penusukan jarum minimal selama 4 jam.\n" +
      "- Minum cairan lebih banyak selama 24 jam ke depan untuk memulihkan volume plasma darah.",
    image: "/images/syarat-donor.jpg",
    author_name: "Semen Padang Hospital (SPH)",
    author_role: "hospital",
    status: "approved",
    is_priority: true,
    created_at: "2026-11-12T14:30:00Z",
    approved_at: "2026-11-12T16:00:00Z",
  },
  {
    id: 103,
    title: "Mitos vs Fakta Seputar Donor Darah: Tidak Bikin Gemuk dan Aman untuk Tubuh",
    slug: "mitos-vs-fakta-donor-darah",
    category: "Mitos & Fakta",
    summary:
      "Banyak masyarakat khawatir donor darah menyebabkan kenaikan berat badan berlebih atau penularan penyakit. Simak penjelasan medis resmi berikut.",
    content:
      "Beredar anggapan di masyarakat bahwa mendonorkan darah akan membuat nafsu makan melonjak drastis dan menyebabkan obesitas. Ini adalah MITOS.\n\n" +
      "Faktanya, proses donor darah membakar sekitar 650 kalori per 350-450 ml darah yang diambil. Rasa lapar sesaat setelah donor adalah respon alami tubuh, namun berat badan tidak akan naik jika asupan makanan tetap proporsional dan bergizi seimbang.\n\n" +
      "Mitos lain adalah risiko tertular penyakit: Seluruh jarum, kantong darah, dan selang yang digunakan faskes adalah 100% steril, sekali pakai (disposable), dan langsung dimusnahkan dalam wadah limbah medis infeksius.",
    image: "/images/pemeriksaan-ginjal.jpg",
    author_name: "Palang Merah Indonesia (PMI) Kota Padang",
    author_role: "admin",
    status: "approved",
    created_at: "2026-11-10T11:00:00Z",
    approved_at: "2026-11-10T11:00:00Z",
  },
  {
    id: 104,
    title: "Program Skrining Kesehatan dan Cek Hemoglobin Gratis bagi Sahabat Pendonor",
    slug: "skrining-kesehatan-dan-cek-hb-gratis",
    category: "Kegiatan Faskes",
    summary:
      "Pemeriksaan kadar HB, gula darah, dan konsultasi dokter gratis bagi pendonor sukarela yang mendonorkan darahnya di UTD Kota Padang bulan ini.",
    content:
      "Dalam rangka mengapresiasi para pejuang kemanusiaan, seluruh unit donor darah faskes di Kota Padang menyelenggarakan program skrining komprehensif tanpa dipungut biaya.\n\n" +
      "Layanan meliputi:\n" +
      "- Uji cepat kadar Hemoglobin darah (Hb digital)\n" +
      "- Pengukuran tensi darah dan denyut nadi digital\n" +
      "- Pemberian vitamin suplemen zat besi pasca donor\n" +
      "- Konsultasi kelayakan donor darah bersama dokter jaga UTD.",
    image: "/images/cek-gula.jpg",
    author_name: "RSUD dr. Rasidin Padang",
    author_role: "hospital",
    status: "approved",
    created_at: "2026-11-08T08:15:00Z",
    approved_at: "2026-11-08T09:00:00Z",
  },
];

function getStoredArticles(): ArticleData[] {
  if (typeof window === "undefined") return DEFAULT_APPROVED_ARTICLES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_APPROVED_ARTICLES));
      return DEFAULT_APPROVED_ARTICLES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_APPROVED_ARTICLES;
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
        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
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
