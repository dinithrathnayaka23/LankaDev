import { defineConfig } from "tsup";

export default defineConfig([
  {
    // Client entries: keep the "use client" directive at the top of every output file
    // so React Server Components treat them as client modules (ADR-0006).
    entry: {
      index: "src/index.ts",
    },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: false, // dist is wiped by the "build" script; parallel configs must not race on it
    target: "es2022",
    platform: "neutral",
    tsconfig: "tsconfig.lib.json",
    banner: { js: '"use client";' },
    // The CJS build turns the per-scheme `import()` into a lazy `require()`, so CJS hosts (Jest
    // without --experimental-vm-modules) can load it. The ESM build keeps `import()` for code splitting.
    esbuildOptions(options, { format }) {
      if (format === "cjs") options.supported = { ...options.supported, "dynamic-import": false };
    },
  },
]);
