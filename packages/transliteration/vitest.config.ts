import { defineConfig } from "vitest/config";

// defineConfig (not defineProject): this package also sets coverage thresholds when run on its own.
export default defineConfig({
  test: {
    name: "transliteration",
    environment: "node",
    include: ["src/**/*.test.ts"],
    benchmark: { include: ["src/**/*.bench.ts"] },
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/**/*.bench.ts"],
      reporter: ["text", "lcov"],
      thresholds: {
        lines: 100,
        branches: 100,
        functions: 100,
        statements: 100,
      },
    },
  },
});
