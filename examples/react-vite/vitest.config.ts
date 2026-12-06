import { defineConfig } from "vitest/config";

// Kept apart from vite.config.ts: the smoke test needs no Vite plugins.
export default defineConfig({
  test: {
    name: "example-react-vite",
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
  },
});
