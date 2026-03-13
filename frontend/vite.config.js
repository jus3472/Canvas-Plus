// This file configures the Vite development server.
// The important part here is the proxy.
// It lets the React frontend call /api/... and have Vite forward that request
// to the Spring Boot backend running on port 8080.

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
        // Any request that starts with /api goes to Spring Boot instead of Vite.
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});