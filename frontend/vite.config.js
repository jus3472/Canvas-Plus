import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  test: {
    // Use jsdom so React components can render in a browser-like environment.
    environment: "jsdom",

    // Load shared test helpers before each test file runs.
    setupFiles: "./src/test/setup.js",
  },
  server: {
    proxy: {
      "/api": {
        target: "http://backend:8080",
        changeOrigin: true,
      },
      "/courses": {
        target: "http://backend:8080",
        changeOrigin: true,
      },
    },
  },
  // `vite preview` is used in Docker; mirror dev proxy so API calls keep working.
  preview: {
    proxy: {
      "/api": {
        target: "http://backend:8080",
        changeOrigin: true,
      },
      "/courses": {
        target: "http://backend:8080",
        changeOrigin: true,
      },
    },
  },
});
