import { API_BASE_URL, getAuthHeaders, getAuthHeadersFormData } from "./api";
import { HospitalData } from "./hospitalService";

export interface UserSummary {
  id: number;
  name: string;
  email: string;
  phone: string;
  blood_type?: string;
  gender?: string;
}

export interface DonationData {
  id: number;
  user_id: number;
  user?: UserSummary;
  hospital_id: number;
  hospital?: HospitalData;
  status: "pending" | "approved" | "rejected";
  schedule_date?: string;
  schedule_time?: string;
  referral_letter?: string;
  donation_date?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateDonationPayload {
  hospital_id: number;
  schedule_date?: string;
  schedule_time?: string;
  referral_letter?: File | null;
}

export interface AdminStats {
  total_users: number;
  pending_users?: number;
  total_hospitals: number;
  total_donations: number;
  pending_donations: number;
  total_bookings?: number;
  pending_bookings?: number;
}

export const donationService = {
  /**
   * User mengajukan donor darah ke rumah sakit tertentu (mendukung upload surat rujukan)
   */
  async create(payload: number | CreateDonationPayload): Promise<{ message: string; referral_letter?: string }> {
    let res: Response;

    if (typeof payload === "number") {
      res = await fetch(`${API_BASE_URL}/donations`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ hospital_id: Number(payload) }),
      });
    } else {
      const formData = new FormData();
      formData.append("hospital_id", payload.hospital_id.toString());
      if (payload.schedule_date) {
        formData.append("schedule_date", payload.schedule_date);
      }
      if (payload.schedule_time) {
        formData.append("schedule_time", payload.schedule_time);
      }
      if (payload.referral_letter) {
        formData.append("referral_letter", payload.referral_letter);
      }

      res = await fetch(`${API_BASE_URL}/donations`, {
        method: "POST",
        headers: getAuthHeadersFormData(),
        body: formData,
      });
    }

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal mengajukan donor darah");
    }

    return json;
  },

  /**
   * User melihat daftar riwayat permohonan donasi darah miliknya
   */
  async getMyDonations(): Promise<DonationData[]> {
    const res = await fetch(`${API_BASE_URL}/my-donations`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memuat riwayat donasi Anda");
    }

    return json.data || [];
  },

  /**
   * Admin melihat semua riwayat permohonan donasi dari seluruh user
   */
  async getAllDonations(): Promise<DonationData[]> {
    const res = await fetch(`${API_BASE_URL}/admin/donations`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memuat seluruh data donasi");
    }

    return json.data || [];
  },

  /**
   * Admin menyetujui permohonan donor (Otomatis menambah stok darah & update tanggal donor user)
   */
  async approve(id: number): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/admin/donations/${id}/approve`, {
      method: "PUT",
      headers: getAuthHeaders(),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menyetujui donasi");
    }

    return json;
  },

  /**
   * Admin menolak permohonan donor
   */
  async reject(id: number): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE_URL}/admin/donations/${id}/reject`, {
      method: "PUT",
      headers: getAuthHeaders(),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal menolak donasi");
    }

    return json;
  },

  /**
   * Admin mengambil statistik dashboard (total user, rumah sakit, donasi, pending)
   */
  async getStats(): Promise<AdminStats> {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memuat statistik admin");
    }

    return json.data;
  },
};
