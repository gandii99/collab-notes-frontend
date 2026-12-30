import React, { useState } from "react";
import { useAuth } from "../shared/auth/useAuth";
import { useNavigate } from "react-router-dom";
import { toastError, toastSuccess } from "../shared/toastHelpers";
import { GoogleLoginButton } from "../components/GoogleLoginButton";

export const LoginPage = () => {
  const { isLoading, login } = useAuth();
  const navigation = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  //   const [loading, setLoading] = useState(false);
  console.log("LoginPage");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    login({
      credentials: { email, password },
      onSuccess: () => {
        toastSuccess("Zalogowano pomyślnie!");
        navigation("/notes", { replace: true });
      },
      onError: (error) => {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Logowanie nie powiodło się!";

        toastError(error, errorMessage);
        setError("Sprawdź, czy adres e-mail i hasło są poprawne");
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center pt-24">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-1 text-sm text-gray-600">
            I don't have an account?{" "}
            <a
              href="/signup"
              className="text-blue-500 font-semibold hover:underline"
            >
              Sign Up
            </a>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
        <div className="my-4 flex items-center gap-3 text-sm text-gray-500">
          <span className="h-px flex-1 bg-gray-200" />
          or
          <span className="h-px flex-1 bg-gray-200" />
        </div>
        <GoogleLoginButton />
      </div>
    </div>
  );
};
