import axios from "axios";
import { ApiConfigError, getApiV1Base, isApiConfigured } from "../config";

export const client = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

client.interceptors.request.use(
  (config) => {
    if (!isApiConfigured()) {
      return Promise.reject(new ApiConfigError());
    }
    config.baseURL = getApiV1Base();

    const stored = window.localStorage.getItem("synapstore:auth");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed?.token) {
          config.headers.Authorization = `Bearer ${parsed.token}`;
        }
      } catch {
        // Ignore malformed local auth and continue without a token.
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.localStorage.removeItem("synapstore:auth");

      document.cookie.split(";").forEach((c) => {
        document.cookie = c
          .replace(/^ +/, "")
          .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });

      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
