import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backendTarget = env.VITE_DEV_BACKEND_TARGET || "http://localhost:8080";
  const websocketTarget = backendTarget.replace(/^http/, "ws");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 3000,
      proxy: {
        "/api": { target: backendTarget, changeOrigin: true },
        "/oauth2": { target: backendTarget, changeOrigin: true },
        "/login/oauth2": { target: backendTarget, changeOrigin: true },
        "/ws": { target: websocketTarget, ws: true, changeOrigin: true },
      },
    },
  };
});
