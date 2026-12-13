import axios from "axios";

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getApiBaseUrl() {
  try {
    const custom = localStorage.getItem("sheshield_api_url");
    return custom ? custom.trim() : DEFAULT_API_URL;
  } catch {
    return DEFAULT_API_URL;
  }
}

const API = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 5000,
});

API.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  try {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage read errors
  }
  return config;
});

export default API;
