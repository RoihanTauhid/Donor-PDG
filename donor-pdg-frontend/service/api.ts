export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

/**
 * Mengambil nilai cookie berdasarkan nama pada sisi client (browser)
 */
export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[2]) : null;
}

/**
 * Menyimpan token dan role ke cookie (kadaluarsa 24 jam)
 */
export function setAuthCookies(token: string, role: string) {
  if (typeof document === "undefined") return;
  const date = new Date();
  date.setTime(date.getTime() + 24 * 60 * 60 * 1000);
  const expires = "; expires=" + date.toUTCString();
  document.cookie = "token=" + token + expires + "; path=/";
  document.cookie = "role=" + role + expires + "; path=/";
}

/**
 * Menghapus token dan role dari cookie (Logout)
 */
export function removeAuthCookies() {
  if (typeof document === "undefined") return;
  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
  document.cookie = "role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

/**
 * Membuat Header standar yang otomatis menyisipkan Authorization Bearer Token
 */
export function getAuthHeaders(): HeadersInit {
  const token = getCookie("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Membuat Header Authorization Bearer saja (khusus untuk upload multipart FormData)
 */
export function getAuthHeadersFormData(): HeadersInit {
  const token = getCookie("token");
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}
