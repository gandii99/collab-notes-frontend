import axios from "axios";

export const backendBaseUrl = (import.meta.env.VITE_API_BASE ?? "").replace(
  /\/+$/,
  "",
);

export const api = axios.create({
  baseURL: `${backendBaseUrl}/api`,

  withCredentials: true,
});
