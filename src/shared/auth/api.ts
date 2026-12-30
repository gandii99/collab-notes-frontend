import { api } from "../api/api";
import type { CredentialsType, RegistrationType, UserType } from "./types";

const login = async (registerData: CredentialsType) => {
  const { data } = await api.post("/auth/login", registerData);
  return data;
};

const registration = async (registerData: RegistrationType) => {
  const { data } = await api.post<UserType>("/auth/registration", registerData);
  return data;
};

const changePassword = async (password: string) => {
  const { data } = await api.patch<UserType>("/auth/change-password", {
    newPassword: password,
  });
  return data;
};

const logout = async () => {
  return await api.post("/auth/logout");
};

const me = async () => {
  const { data } = await api.get<UserType>("/auth/me");
  return data;
};

const startGoogleLogin = () => {
  const backendBase = (import.meta.env.VITE_API_BASE ?? "").replace(/\/+$/, "");
  window.location.assign(`${backendBase}/oauth2/authorization/google`);
};

export const authAPI = {
  login,
  registration,
  logout,
  me,
  changePassword,
  startGoogleLogin,
};
