import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const src = join(import.meta.dirname, "..");
const IMPORT = /^\s*(?:import|export)[^"']*from\s+["']([^"']+)["']/gm;

function sources(dir: string): string[] {
  return readdirSync(join(src, dir))
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => join(src, dir, file));
}

function importsOf(file: string): string[] {
  return Array.from(readFileSync(file, "utf8").matchAll(IMPORT), (match) => match[1]!);
}

describe("server entry boundary (ADR-0006)", () => {
  const serverFiles = [...sources("server"), ...sources("shared")];

  it("finds the server and shared sources", () => {
    expect(serverFiles.length).toBeGreaterThanOrEqual(4);
  });

  it.each(serverFiles)("%s imports no client code, React or Next.js", (file) => {
    for (const specifier of importsOf(file)) {
      expect(specifier).not.toMatch(/(^|\/)client(\/|$)|^react|^@lankadev\/react|^next/);
    }
  });

  it.each(serverFiles)('%s has no "use client" directive', (file) => {
    expect(readFileSync(file, "utf8")).not.toMatch(/^["']use client["']/m);
  });
});
