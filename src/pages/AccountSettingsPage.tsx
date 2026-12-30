import { useState, type FormEvent } from "react";
import { useAuth } from "../shared/auth/useAuth";
import { toastError, toastSuccess } from "../shared/toastHelpers";
import type { AxiosError } from "axios";
import {
  useDisconnectGoogleMutation,
  useStartGoogleLinkMutation,
  useUpdateAccountPasswordMutation,
  useUpdateAccountProfileMutation,
} from "../services/mutation/account";
import MyButton from "../components/buttons/MyButton";
import SvgGoogle from "../components/svg-icons/SvgGoogle";

const getErrorMessage = (error: unknown, fallback: string) => {
  const axiosError = error as AxiosError<{
    userErrorMessage?: string;
    message?: string;
    error?: string;
  }>;
  const body = axiosError.response?.data;

  if (body && typeof body === "object") {
    const message = body.userErrorMessage ?? body.message ?? body.error;
    if (typeof message === "string" && message.trim()) return message;
  }

  return fallback;
};

const validatePassword = (password: string) =>
  password.length >= 3 &&
  password.length <= 72 &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /\d/.test(password);

export const AccountSettingsPage = () => {
  const { user, isLoading, refreshUser } = useAuth();
  const [profileError, setProfileError] = useState("");
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const profileMutation = useUpdateAccountProfileMutation();
  const passwordMutation = useUpdateAccountPasswordMutation();
  const googleLinkMutation = useStartGoogleLinkMutation();
  const googleDisconnectMutation = useDisconnectGoogleMutation();
  const { firstName, lastName } = profileForm;
  const { currentPassword, newPassword, confirmPassword } = passwordForm;

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    if (!trimmedFirstName || !trimmedLastName) {
      setProfileError("First and last name cannot be empty.");
      return;
    }
    if (trimmedFirstName.length > 100 || trimmedLastName.length > 100) {
      setProfileError("First and last name must be 100 characters or fewer.");
      return;
    }

    setProfileError("");
    try {
      const updatedProfile = await profileMutation.mutateAsync({
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
      });
      setProfileForm({
        firstName: updatedProfile.firstName,
        lastName: updatedProfile.lastName,
      });
      await refreshUser();
      toastSuccess("Profile saved.");
    } catch (error) {
      setProfileError(getErrorMessage(error, "Could not save your profile."));
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");
    const isChangingPassword = user?.passwordSetByUser ?? false;
    if (isChangingPassword && !currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (!validatePassword(newPassword)) {
      setPasswordError(
        "Password must be 3–72 characters and include a lowercase letter, an uppercase letter, and a number.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(
        "Password confirmation does not match the new password.",
      );
      return;
    }

    try {
      await passwordMutation.mutateAsync({
        ...(user?.passwordSetByUser ? { currentPassword } : {}),
        newPassword,
        confirmPassword,
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      toastSuccess(isChangingPassword ? "Password changed." : "Password set.");
      try {
        await refreshUser();
      } catch {
        setPasswordError(
          "Password saved, but your profile could not be refreshed. Refresh the page to check its current status.",
        );
      }
    } catch (error) {
      setPasswordError(
        getErrorMessage(
          error,
          "Could not save your password. If you already have a password, enter it and try again.",
        ),
      );
    }
  };

  const handleGoogleLink = async () => {
    try {
      await googleLinkMutation.mutateAsync();
    } catch (error) {
      const axiosError = error as AxiosError;
      const message =
        axiosError.response?.status === 409
          ? "Google account linking is already in progress, or this account is already linked."
          : getErrorMessage(
              error,
              "Could not start linking your Google account.",
            );
      toastError(error instanceof Error ? error : new Error(message), message);
    }
  };

  const handleGoogleDisconnect = async () => {
    try {
      await googleDisconnectMutation.mutateAsync();
      await refreshUser();
      toastSuccess("Google account disconnected.");
    } catch (error) {
      const status = (error as AxiosError).response?.status;
      const message =
        status === 409
          ? "Google cannot be disconnected. Set a local password first if this account does not have one yet."
          : getErrorMessage(error, "Could not disconnect your Google account.");
      toastError(error instanceof Error ? error : new Error(message), message);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6" role="status">
        Loading account settings…
      </div>
    );
  }

  if (!user) {
    return (
      <section
        className="mx-auto max-w-3xl p-6"
        aria-labelledby="settings-title"
      >
        <h1 id="settings-title" className="mb-4 text-2xl font-bold">
          Account Settings
        </h1>
        <p className="mb-4 rounded bg-red-100 p-3 text-red-700" role="alert">
          Could not load user data.
        </p>
      </section>
    );
  }

  return (
    <section
      className="mx-auto max-w-3xl space-y-6 p-6"
      aria-labelledby="settings-title"
    >
      <h1 id="settings-title" className="text-2xl font-bold">
        Account Settings
      </h1>

      <form
        onSubmit={handleProfileSubmit}
        className="space-y-4 rounded-lg bg-white p-6 shadow"
      >
        <h2 className="text-xl font-semibold">Profile</h2>
        {profileError && (
          <p className="rounded bg-red-100 p-3 text-red-700" role="alert">
            {profileError}
          </p>
        )}
        <p className="text-sm text-gray-600">{user.email}</p>
        <label className="block text-sm font-medium">
          First name
          <input
            className="mt-1 w-full rounded border px-3 py-2"
            value={firstName}
            maxLength={100}
            onChange={(event) =>
              setProfileForm((form) => ({
                ...form,
                firstName: event.target.value,
              }))
            }
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Last name
          <input
            className="mt-1 w-full rounded border px-3 py-2"
            value={lastName}
            maxLength={100}
            onChange={(event) =>
              setProfileForm((form) => ({
                ...form,
                lastName: event.target.value,
              }))
            }
            required
          />
        </label>
        <MyButton
          type="submit"
          kind="primary"
          className="cursor-pointer"
          disabled={profileMutation.isPending}
        >
          {profileMutation.isPending ? "Saving…" : "Save profile"}
        </MyButton>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-lg bg-white p-6 shadow"
      >
        <h2 className="text-xl font-semibold">
          {user.passwordSetByUser ? "Change password" : "Set password"}
        </h2>
        {passwordError && (
          <p className="rounded bg-red-100 p-3 text-red-700" role="alert">
            {passwordError}
          </p>
        )}
        {user.passwordSetByUser && (
          <label className="block text-sm font-medium">
            Current password
            <input
              type="password"
              autoComplete="current-password"
              className="mt-1 w-full rounded border px-3 py-2"
              value={currentPassword}
              onChange={(event) =>
                setPasswordForm((form) => ({
                  ...form,
                  currentPassword: event.target.value,
                }))
              }
              required
            />
          </label>
        )}
        <label className="block text-sm font-medium">
          New password
          <input
            type="password"
            autoComplete="new-password"
            className="mt-1 w-full rounded border px-3 py-2"
            value={newPassword}
            onChange={(event) =>
              setPasswordForm((form) => ({
                ...form,
                newPassword: event.target.value,
              }))
            }
            required
          />
        </label>
        <label className="block text-sm font-medium">
          Confirm new password
          <input
            type="password"
            autoComplete="new-password"
            className="mt-1 w-full rounded border px-3 py-2"
            value={confirmPassword}
            onChange={(event) =>
              setPasswordForm((form) => ({
                ...form,
                confirmPassword: event.target.value,
              }))
            }
            required
          />
        </label>
        <MyButton
          type="submit"
          kind="primary"
          className="cursor-pointer"
          disabled={passwordMutation.isPending}
        >
          {passwordMutation.isPending
            ? "Saving…"
            : user.passwordSetByUser
              ? "Change password"
              : "Set password"}
        </MyButton>
      </form>

      <section
        className="space-y-3 rounded-lg bg-white p-6 shadow"
        aria-labelledby="google-title"
      >
        <h2
          id="google-title"
          className="flex gap-x-4 items-center text-xl font-semibold"
        >
          <SvgGoogle /> Connected Accounts
        </h2>

        <p>
          {user.googleConnected ? (
            <>
              Google account is connected -{" "}
              {user.googleEmail && (
                <span className="text-gray-500">{user.googleEmail.trim()}</span>
              )}
            </>
          ) : (
            "Google account is not connected."
          )}
        </p>

        {user.googleConnected ? (
          <MyButton
            type="button"
            kind="danger"
            className="cursor-pointer"
            disabled={googleDisconnectMutation.isPending}
            onClick={() => void handleGoogleDisconnect()}
          >
            {googleDisconnectMutation.isPending
              ? "Working…"
              : "Disconnect Google"}
          </MyButton>
        ) : (
          <MyButton
            type="button"
            kind="primary"
            className="cursor-pointer"
            disabled={googleLinkMutation.isPending}
            onClick={() => void handleGoogleLink()}
          >
            {googleLinkMutation.isPending
              ? "Redirecting…"
              : "Connect Google account"}
          </MyButton>
        )}
      </section>
    </section>
  );
};
