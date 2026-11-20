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

// Daftar artikel bawaan kosong (tidak ada data dummy)
export const DEFAULT_APPROVED_ARTICLES: ArticleData[] = [];

function getStoredArticles(): ArticleData[] {
  if (typeof window === "undefined") return [];
  try {
    // Bersihkan data dummy lama jika ada di localStorage
    const legacyRaw = localStorage.getItem("local_donor_articles_v1");
    if (legacyRaw) {
      try {
        const old = JSON.parse(legacyRaw);
        if (Array.isArray(old)) {
          const realOnly = old.filter((a: ArticleData) => ![101, 102, 103, 104, 3, 4, 5, 6].includes(a.id));
          if (realOnly.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(realOnly));
          }
        }
      } catch {
        // ignore
      }
      localStorage.removeItem("local_donor_articles_v1");
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((a: ArticleData) => ![101, 102, 103, 104, 3, 4, 5, 6].includes(a.id));
    }
    return [];
  } catch {
    return [];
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
