import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const allowedHosts = ["cs506x33.cs.wisc.edu"];

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
  server: {
    host: "0.0.0.0",
    allowedHosts,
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
  preview: {
    host: "0.0.0.0",
    allowedHosts,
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
