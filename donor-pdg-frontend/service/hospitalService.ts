import { API_BASE_URL, BACKEND_URL, getAuthHeaders, getAuthHeadersFormData } from "./api";

export interface HospitalData {
  id: number;
  name: string;
  address: string;
  phone: string;
  image: string;
  stock_a: number;
  stock_b: number;
  stock_ab: number;
  stock_o: number;
  stock_a_pos?: number;
  stock_a_neg?: number;
  stock_b_pos?: number;
  stock_b_neg?: number;
  stock_ab_pos?: number;
  stock_ab_neg?: number;
  stock_o_pos?: number;
  stock_o_neg?: number;
  operational_days?: string;
  operational_hours?: string;
  donation_schedule?: string;
  created_at?: string;
  updated_at?: string;
}

export const hospitalService = {
  /**
   * Mengambil semua daftar rumah sakit beserta stok darahnya (Publik)
   */
  async getAll(): Promise<HospitalData[]> {
    const res = await fetch(`${API_BASE_URL}/hospitals`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal mengambil data rumah sakit");
    }

    return json.data || [];
  },

  /**
   * Mengambil detail satu rumah sakit berdasarkan ID
   */
  async getById(id: number): Promise<HospitalData> {
    const res = await fetch(`${API_BASE_URL}/hospitals/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal mengambil detail rumah sakit");
    }

    return json.data;
  },

  /**
   * Mengambil data rumah sakit milik akun rumah sakit yang sedang login
   */
  async getMyHospital(): Promise<HospitalData> {
    const res = await fetch(`${API_BASE_URL}/hospital/my-hospital`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal mengambil data rumah sakit Anda");
    }

    return json.data;
  },

  /**
   * Memperbarui profil, stok darah, dan jadwal operasional donor oleh akun rumah sakit
   */
  async updateMyHospital(data: Partial<HospitalData> | FormData): Promise<any> {
    const isFormData = data instanceof FormData;
    const res = await fetch(`${API_BASE_URL}/hospital/my-hospital`, {
      method: "PUT",
      headers: isFormData ? getAuthHeadersFormData() : getAuthHeaders(),
      body: isFormData ? data : JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memperbarui data rumah sakit");
    }

    return json;
  },

  /**
   * Mengambil daftar permohonan donor yang masuk ke rumah sakit ini
   */
  async getHospitalDonations(): Promise<any[]> {
    const res = await fetch(`${API_BASE_URL}/hospital/donations`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal mengambil daftar permohonan donor");
    }

    return json.data || [];
  },

  /**
   * Rumah sakit menyetujui permohonan donor
   */
  async approveDonation(id: number): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/hospital/donations/${id}/approve`, {
      method: "PUT",
      headers: getAuthHeaders(),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menyetujui permohonan donor");
    }

    return json;
  },

  /**
   * Rumah sakit menolak permohonan donor
   */
  async rejectDonation(id: number): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/hospital/donations/${id}/reject`, {
      method: "PUT",
      headers: getAuthHeaders(),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menolak permohonan donor");
    }

    return json;
  },

  /**
   * Menambahkan rumah sakit baru (Khusus Admin)
   */
  async create(formData: FormData): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/hospitals`, {
      method: "POST",
      headers: getAuthHeadersFormData(),
      body: formData,
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menambahkan rumah sakit");
    }

    return json;
  },

  /**
   * Menghapus rumah sakit berdasarkan ID (Khusus Admin)
   */
  async delete(id: number): Promise<any> {
    const res = await fetch(`${API_BASE_URL}/hospitals/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menghapus rumah sakit");
    }

    return json;
  },

  /**
   * Helper untuk mengonversi path gambar menjadi URL lengkap
   */
  getImageUrl(imgPath: string): string {
    if (!imgPath) {
      return "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=800&q=80";
    }
    if (imgPath.startsWith("http")) {
      return imgPath;
    }
    // Hapus leading slash ganda jika ada
    const cleanPath = imgPath.startsWith("/") ? imgPath.slice(1) : imgPath;
    return `${BACKEND_URL}/${cleanPath}`;
  },
};
