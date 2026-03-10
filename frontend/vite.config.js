import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Vite dev server config.
 *
 * The proxy lets the React app call /api/v1/... without hardcoding the
 * Spring Boot origin in the frontend code.
 */
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});