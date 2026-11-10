import { API_BASE_URL, getAuthHeaders } from "./api";
import { UserProfile } from "./authService";

export interface GetUsersParams {
  role?: string;
  status?: string;
  search?: string;
}

export const adminUserService = {
  /**
   * Mengambil daftar pengguna untuk panel Super Admin
   */
  async getUsers(params: GetUsersParams = {}): Promise<UserProfile[]> {
    const query = new URLSearchParams();
    if (params.role) query.append("role", params.role);
    if (params.status && params.status !== "all") query.append("status", params.status);
    if (params.search) query.append("search", params.search);

    const queryString = query.toString();
    const url = `${API_BASE_URL}/admin/users${queryString ? `?${queryString}` : ""}`;

    const res = await fetch(url, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal mengambil data pengguna");
    }

    return result.data || [];
  },

  /**
   * Menyetujui atau menolak akun pengguna
   */
  async verifyUser(id: number, status: "approved" | "rejected", rejectionReason?: string): Promise<UserProfile> {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}/verify`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        status,
        rejection_reason: rejectionReason || "",
      }),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal memverifikasi pengguna");
    }

    return result.data;
  },

  /**
   * Menghapus akun pengguna (khusus spam/fiktif)
   */
  async deleteUser(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Gagal menghapus pengguna");
    }
  },
};

