import axios from "axios";
import { toast } from "sonner";

export const AUTH_TOKEN_STORAGE_KEY = "sameday_auth_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  timeout: 65000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = {
      code: error.response?.data?.error?.code || "NETWORK_ERROR",
      message:
        error.response?.data?.error?.message ||
        "We couldn't reach the service. Check your connection and try again.",
      status: error.response?.status,
    };
    if (normalized.code === "DEMO_AUTH_REQUIRED") {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event("auth-required"));
    } else if (!error.config?.url?.startsWith("/auth/")) {
      toast.error(normalized.message);
    }
    return Promise.reject(normalized);
  }
);

export default api;
