import { authAPI } from "../shared/auth/api";
import SvgGoogle from "./svg-icons/SvgGoogle";

export const GoogleLoginButton = () => (
  <button
    type="button"
    onClick={authAPI.startGoogleLogin}
    className="cursor-pointer w-full flex justify-center items-center gap-x-4 px-5 border border-gray-300 bg-white text-gray-800 py-2 rounded-lg hover:bg-gray-50"
  >
    <SvgGoogle />
    Continue with Google
  </button>
);
