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
      setProfileError("Imię i nazwisko nie mogą być puste.");
      return;
    }
    if (trimmedFirstName.length > 100 || trimmedLastName.length > 100) {
      setProfileError("Imię i nazwisko mogą mieć maksymalnie 100 znaków.");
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
      toastSuccess("Profil został zapisany.");
    } catch (error) {
      setProfileError(getErrorMessage(error, "Nie udało się zapisać profilu."));
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");
    const isChangingPassword = user?.passwordSetByUser ?? false;
    if (isChangingPassword && !currentPassword) {
      setPasswordError("Wpisz aktualne hasło.");
      return;
    }
    if (!validatePassword(newPassword)) {
      setPasswordError(
        "Hasło musi mieć 3–72 znaki oraz zawierać małą i wielką literę i cyfrę.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Potwierdzenie hasła nie jest zgodne z nowym hasłem.");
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
      toastSuccess(
        isChangingPassword ? "Hasło zostało zmienione" : "Hasło zostało ustawione",
      );
      try {
        await refreshUser();
      } catch {
        setPasswordError(
          "Hasło zostało zapisane, ale nie udało się odświeżyć profilu. Odśwież stronę, aby sprawdzić aktualny stan.",
        );
      }
    } catch (error) {
      setPasswordError(
        getErrorMessage(
          error,
          "Nie udało się zapisać hasła. Jeśli hasło było już ustawione, podaj jego obecne hasło i spróbuj ponownie.",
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
          ? "Łączenie konta Google jest już aktywne albo konto jest już połączone."
          : getErrorMessage(
              error,
              "Nie udało się rozpocząć łączenia konta Google.",
            );
      toastError(error instanceof Error ? error : new Error(message), message);
    }
  };

  const handleGoogleDisconnect = async () => {
    try {
      await googleDisconnectMutation.mutateAsync();
      await refreshUser();
      toastSuccess("Konto Google zostało odłączone.");
    } catch (error) {
      const status = (error as AxiosError).response?.status;
      const message =
        status === 409
          ? "Nie można odłączyć Google. Ustaw najpierw hasło lokalne, jeśli konto jeszcze go nie ma."
          : getErrorMessage(error, "Nie udało się odłączyć konta Google.");
      toastError(error instanceof Error ? error : new Error(message), message);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6" role="status">
        Ładowanie ustawień konta…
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
          Nie udało się załadować danych użytkownika.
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
        <h2 className="text-xl font-semibold">Profil</h2>
        {profileError && (
          <p className="rounded bg-red-100 p-3 text-red-700" role="alert">
            {profileError}
          </p>
        )}
        <p className="text-sm text-gray-600">{user.email}</p>
        <label className="block text-sm font-medium">
          Imię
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
          Nazwisko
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
        <button
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={profileMutation.isPending}
        >
          {profileMutation.isPending ? "Zapisywanie…" : "Zapisz profil"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-4 rounded-lg bg-white p-6 shadow"
      >
        <h2 className="text-xl font-semibold">
          {user.passwordSetByUser ? "Zmień hasło" : "Ustaw hasło"}
        </h2>
        {passwordError && (
          <p className="rounded bg-red-100 p-3 text-red-700" role="alert">
            {passwordError}
          </p>
        )}
        {user.passwordSetByUser && (
          <label className="block text-sm font-medium">
            Aktualne hasło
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
          Nowe hasło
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
          Potwierdź nowe hasło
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
        <button
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={passwordMutation.isPending}
        >
          {passwordMutation.isPending
            ? "Zapisywanie…"
            : user.passwordSetByUser
              ? "Zmień hasło"
              : "Ustaw hasło"}
        </button>
      </form>

      <section
        className="space-y-3 rounded-lg bg-white p-6 shadow"
        aria-labelledby="google-title"
      >
        <h2 id="google-title" className="text-xl font-semibold">
          Connected Accounts
        </h2>
        <p>
          {user.googleConnected
            ? "Konto Google jest połączone."
            : "Konto Google nie jest połączone."}
        </p>
        {user.googleConnected && user.googleEmail?.trim() && (
          <p className="text-sm text-gray-600">
            Adres e-mail Google: {user.googleEmail}
          </p>
        )}
        {user.googleConnected ? (
          <button
            type="button"
            className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
            disabled={googleDisconnectMutation.isPending}
            onClick={() => void handleGoogleDisconnect()}
          >
            {googleDisconnectMutation.isPending ? "Przetwarzanie…" : "Odłącz Google"}
          </button>
        ) : (
          <button
            type="button"
            className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
            disabled={googleLinkMutation.isPending}
            onClick={() => void handleGoogleLink()}
          >
            {googleLinkMutation.isPending ? "Przekierowywanie…" : "Połącz konto Google"}
          </button>
        )}
      </section>
    </section>
  );
};
