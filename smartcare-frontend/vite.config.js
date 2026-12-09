import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: {
    port: 5173,
    // The browser always calls /api/... ; in development Vite forwards it to the
    // Spring Cloud Gateway, in Docker nginx does the same. No CORS problems.
    proxy: {
      "/api": {
        target: process.env.VITE_DEV_PROXY || "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
  build: { sourcemap: false, chunkSizeWarningLimit: 700 },
  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: "./src/test/setup.js",
    css: false,
  },
});
