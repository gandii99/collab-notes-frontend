import { useMutation } from "@tanstack/react-query";
import { accountAPI } from "../api/account";
import type { PasswordUpdate, ProfileUpdate } from "../api/account";

export const useUpdateAccountProfileMutation = () =>
  useMutation({
    mutationFn: (profile: ProfileUpdate) => accountAPI.updateProfile(profile),
  });

export const useUpdateAccountPasswordMutation = () =>
  useMutation({
    mutationFn: (password: PasswordUpdate) => accountAPI.updatePassword(password),
  });

export const useStartGoogleLinkMutation = () =>
  useMutation({ mutationFn: accountAPI.startGoogleLink });

export const useDisconnectGoogleMutation = () =>
  useMutation({ mutationFn: accountAPI.disconnectGoogle });
