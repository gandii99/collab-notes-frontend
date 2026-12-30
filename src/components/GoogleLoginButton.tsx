import { authAPI } from "../shared/auth/api";

export const GoogleLoginButton = () => (
  <button
    type="button"
    onClick={authAPI.startGoogleLogin}
    className="w-full border border-gray-300 bg-white text-gray-800 py-2 rounded-lg hover:bg-gray-50"
  >
    Continue with Google
  </button>
);
