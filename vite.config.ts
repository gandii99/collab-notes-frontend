import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://192.168.55.12:8080",
        changeOrigin: true,
      },
      "/ws": {
        target: "ws://192.168.55.12:8080",
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
