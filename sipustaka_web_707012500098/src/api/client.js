export const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/$/, "");

export function getToken() {
  return localStorage.getItem("access_token");
}

export function clearAuthStorage() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("user");
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  if (!isFormData && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const networkError = new Error(
      "Tidak dapat terhubung ke server. Pastikan backend Laravel (php artisan serve) sedang berjalan."
    );
    networkError.status = 0;
    throw networkError;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    let message = data?.message || `Terjadi kesalahan (HTTP ${response.status}).`;

    if (response.status === 401) {
      if (token && path !== "/auth/login") {
        clearAuthStorage();
        window.dispatchEvent(new Event("auth:expired"));
        message = data?.message || "Sesi Anda telah berakhir. Silakan login kembali.";
      } else {
        message = data?.message || "Email atau password salah.";
      }
    } else if (response.status === 403) {
      message = data?.message || "Anda tidak memiliki izin untuk melakukan tindakan ini (403 Forbidden).";
    } else if (response.status === 404) {
      message = data?.message || "Data yang diminta tidak ditemukan (404 Not Found).";
    } else if (response.status === 409) {
      message = data?.message || "Terjadi konflik data (409 Conflict).";
    } else if (response.status === 422) {
      if (data?.errors && typeof data.errors === "object") {
        const list = Object.values(data.errors).flat().filter(Boolean);
        if (list.length > 0) {
          message = list.join(" ");
        }
      }
    }

    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    error.errors = data?.errors || null;
    throw error;
  }

  return data;
}
