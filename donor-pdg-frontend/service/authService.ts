import { API_BASE_URL, getAuthHeaders, getAuthHeadersFormData, setAuthCookies, removeAuthCookies } from "./api";

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  nik?: string;
  address?: string;
  gender?: string;
  birth_date?: string;
  blood_type?: string;
  rhesus?: string;
  ktp_image?: string;
  profile_image?: string;
  status?: string;
  rejection_reason?: string;
  last_donation?: string;
  created_at?: string;
}

export interface RegisterPayload {
  name: string;
  phone: string;
  email: string;
  password: string;
  nik?: string;
  address?: string;
  gender?: string;
  birth_date?: string;
  blood_type?: string;
  rhesus?: string;
  ktp_image?: string;
  profile_image?: string;
}

export const authService = {
  /**
   * Login user atau admin
   */
  async login(email: string, password: string): Promise<{ token: string; role: string }> {
    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Login gagal, silakan periksa email dan password");
    }

    const token = data.token;

    // Decode token JWT untuk mengetahui role (user atau admin)
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const decoded = JSON.parse(jsonPayload);
    const role = decoded.role || "user";

    // Simpan ke Cookies
    setAuthCookies(token, role);

    return { token, role };
  },

  /**
   * Pendaftaran akun baru
   */
  async register(payload: RegisterPayload | FormData): Promise<any> {
    const isFormData = typeof FormData !== "undefined" && payload instanceof FormData;
    const res = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: isFormData ? {} : {
        "Content-Type": "application/json",
      },
      body: isFormData ? payload : JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Pendaftaran gagal");
    }

    return data;
  },

  /**
   * Mengambil data profil user yang sedang login
   */
  async getProfile(): Promise<UserProfile> {
    const res = await fetch(`${API_BASE_URL}/profile`, {
      method: "GET",
      headers: getAuthHeaders(),
      cache: "no-store",
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memuat profil pengguna");
    }

    return json.data;
  },

  /**
   * Memperbarui data profil user
   */
  async updateProfile(profileData: Partial<UserProfile> | FormData): Promise<any> {
    const isFormData = typeof FormData !== "undefined" && profileData instanceof FormData;
    const res = await fetch(`${API_BASE_URL}/profile`, {
      method: "PUT",
      headers: isFormData ? getAuthHeadersFormData() : getAuthHeaders(),
      body: isFormData ? profileData : JSON.stringify(profileData),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Gagal memperbarui profil");
    }

    return json;
  },

  /**
   * Logout user / admin
   */
  logout() {
    removeAuthCookies();
    window.location.href = "/login";
  },
};
