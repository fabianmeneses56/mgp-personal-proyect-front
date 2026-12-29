import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  // "" loads every variable, not only VITE_*: API_PROXY_TARGET is used here
  // and must not reach the bundle.
  const env = loadEnv(mode, import.meta.dirname, "");

  return {
    plugins: [react()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      // Same-origin requests in development, so the backend needs no CORS setup.
      proxy: env.API_PROXY_TARGET
        ? { "/api": { target: env.API_PROXY_TARGET, changeOrigin: true } }
        : undefined,
    },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      // Fixed, west of UTC: catches dates that shift a day when parsed as UTC.
      env: {
        TZ: "America/Bogota",
        VITE_API_URL: "/api",
        VITE_BUCKET_URL: "https://bucket.test",
      },
      restoreMocks: true,
    },
  };
});
