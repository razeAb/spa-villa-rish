const TOKEN_STORAGE_KEY = "spa-villa-rish/admin-token";
const DEFAULT_BASE = "/api";

const baseUrl = (() => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return DEFAULT_BASE;
  return envUrl.endsWith("/") ? envUrl.slice(0, -1) : envUrl;
})();

export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.error || "Request failed");
    this.status = status;
    this.payload = payload;
  }
}

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    /* ignore */
  }
};

const request = async (path, { method = "GET", body, auth = false } = {}) => {
  const headers = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = getAuthToken();
    if (!token) {
      throw new ApiError(401, { error: "Authentication required" });
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, data);
  }

  return data;
};

export const api = {
  login: (username, password) => request("/auth/login", { method: "POST", body: { username, password } }),
  listServices: () => request("/services"),
  listAllServicesAdmin: () => request("/services/admin/all", { auth: true }),
  upsertService: (payload) => request("/services", { method: "POST", body: payload, auth: true }),
  deleteService: (id) => request(`/services/${id}`, { method: "DELETE", auth: true }),
  uploadImage: async (file) => {
    const token = getAuthToken();
    if (!token) {
      throw new ApiError(401, { error: "Authentication required" });
    }
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch(`${baseUrl}/uploads`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
    if (!response.ok) {
      throw new ApiError(response.status, data);
    }
    return data;
  },
  getAvailability: (serviceId, date) => {
    const params = new URLSearchParams({ serviceId, date });
    return request(`/availability?${params.toString()}`);
  },
  listBookings: (params) => {
    const search = params
      ? new URLSearchParams(
          Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
        ).toString()
      : "";
    const suffix = search ? `?${search}` : "";
    return request(`/bookings${suffix}`, { auth: true });
  },
  createAdminBooking: (payload) =>
    request("/bookings/admin", {
      method: "POST",
      body: payload,
      auth: true,
    }),
  updateBooking: (id, payload) => request(`/bookings/${id}`, { method: "PUT", body: payload, auth: true }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: "DELETE", auth: true }),
  startCheckout: (payload) => request("/payments/checkout", { method: "POST", body: payload }),
  confirmHypPayment: (query) => request("/payments/hyp/confirm", { method: "POST", body: { query } }),
  getSelfCancel: (token) => request(`/self-cancel/${encodeURIComponent(token)}`),
  selfCancel: (token) => request(`/self-cancel/${encodeURIComponent(token)}`, { method: "POST" }),
  getSettings: () => request("/settings"),
  updateSettings: (payload) => request("/settings", { method: "PUT", body: payload, auth: true }),
  listGalleryPhotos: () => request("/gallery"),
  addGalleryPhoto: (payload) => request("/gallery", { method: "POST", body: payload, auth: true }),
  updateGalleryPhoto: (id, payload) => request(`/gallery/${id}`, { method: "PATCH", body: payload, auth: true }),
  deleteGalleryPhoto: (id) => request(`/gallery/${id}`, { method: "DELETE", auth: true }),
};
