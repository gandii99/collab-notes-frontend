import { api, backendBaseUrl } from "../../shared/api/api";

export interface AccountProfile {
  id: number | string;
  email: string;
  firstName: string;
  lastName: string;
  googleConnected: boolean;
  googleEmail: string | null;
  passwordSetByUser: boolean;
}

export interface ProfileUpdate {
  firstName?: string;
  lastName?: string;
}

export interface PasswordUpdate {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
}

interface GoogleLinkResponse {
  authorizationUrl: string;
}

const updateProfile = async (profile: ProfileUpdate) => {
  const { data } = await api.patch<AccountProfile>("/users/me", profile);
  return data;
};

const updatePassword = async (password: PasswordUpdate) => {
  await api.put<void>("/users/me/password", password);
};

const disconnectGoogle = async () => {
  await api.delete<void>("/users/me/google");
};

const startGoogleLink = async () => {
  const { data } = await api.post<GoogleLinkResponse>(
    "/auth/google/link",
    undefined,
    { headers: { "X-Requested-With": "XMLHttpRequest" } },
  );
  window.location.assign(`${backendBaseUrl}${data.authorizationUrl}`);
};

export const accountAPI = {
  updateProfile,
  updatePassword,
  disconnectGoogle,
  startGoogleLink,
};
