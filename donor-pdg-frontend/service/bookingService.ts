import { API_BASE_URL, getAuthHeaders, getAuthHeadersFormData } from "./api";
import { HospitalData } from "./hospitalService";
import { UserProfile } from "./authService";

export interface BloodBookingData {
  id: number;
  user_id: number;
  user?: UserProfile;
  hospital_id: number;
  hospital?: HospitalData;
  patient_name: string;
  identity_number?: string;
  address?: string;
  phone?: string;
  birth_date?: string;
  gender?: string;
  blood_type: string;
  quantity: number;
  pickup_date?: string;
  pickup_time?: string;
  medical_history?: string;
  referral_letter?: string;
  status: "pending" | "ready" | "completed" | "rejected";
  created_at: string;
  updated_at: string;
}

export const bookingService = {
  /**
   * Hapus sisa cache localStorage lama agar data uji coba usang tidak terbaca lagi
   */
  clearLegacyLocalBookings() {
    if (typeof window !== "undefined" && localStorage.getItem("local_blood_bookings")) {
      localStorage.removeItem("local_blood_bookings");
    }
  },

  /**
   * User membuat pemesanan kantong darah baru (terhubung ke backend PostgreSQL)
   */
  async create(formData: FormData): Promise<BloodBookingData> {
    const res = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: getAuthHeadersFormData(),
      body: formData,
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal menyimpan permohonan booking darah");
    }
    return result.data;
  },

  /**
   * Mengambil daftar booking darah milik user yang login
   */
  async getMyBookings(): Promise<BloodBookingData[]> {
    this.clearLegacyLocalBookings();
    const res = await fetch(`${API_BASE_URL}/my-bookings`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal memuat daftar booking darah");
    }
    return result.data || [];
  },

  /**
   * Mengambil daftar permohonan booking masuk untuk Rumah Sakit
   */
  async getHospitalBookings(): Promise<BloodBookingData[]> {
    this.clearLegacyLocalBookings();
    const res = await fetch(`${API_BASE_URL}/hospital/bookings`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal memuat permohonan darah rumah sakit");
    }
    return result.data || [];
  },

  /**
   * Memperbarui status permohonan booking darah oleh Rumah Sakit
   */
  async updateStatus(
    id: number,
    status: "pending" | "ready" | "completed" | "rejected"
  ): Promise<BloodBookingData> {
    const res = await fetch(`${API_BASE_URL}/hospital/bookings/${id}/status`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal memperbarui status permohonan");
    }
    return result.data;
  },

  /**
   * Mengambil seluruh pemesanan darah se-kota untuk Super Admin
   */
  async getAllBookings(): Promise<BloodBookingData[]> {
    this.clearLegacyLocalBookings();
    const res = await fetch(`${API_BASE_URL}/admin/bookings`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal memuat pemesanan darah");
    }
    return result.data || [];
  },
};

