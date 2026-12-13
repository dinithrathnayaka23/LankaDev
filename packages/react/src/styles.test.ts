// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import packageJson from "../package.json" with { type: "json" };

const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

describe("styles.css", () => {
  it("defines the four variables on :root", () => {
    for (const name of [
      "--lanka-font-sinhala",
      "--lanka-font-tamil",
      "--lanka-line-height-sinhala",
      "--lanka-line-height-tamil",
    ]) {
      expect(css).toMatch(new RegExp(`${name}:`));
    }
  });

  it("puts Noto first and ends each font stack with sans-serif", () => {
    expect(css).toMatch(/--lanka-font-sinhala:\s*"Noto Sans Sinhala",[^;]*sans-serif;/);
    expect(css).toMatch(/--lanka-font-tamil:\s*"Noto Sans Tamil",[^;]*sans-serif;/);
  });

  it("applies the variables with :lang(si) and :lang(ta) only", () => {
    expect(css).toMatch(
      /:lang\(si\) \{\s*font-family: var\(--lanka-font-sinhala\);\s*line-height: var\(--lanka-line-height-sinhala\);\s*\}/,
    );
    expect(css).toMatch(
      /:lang\(ta\) \{\s*font-family: var\(--lanka-font-tamil\);\s*line-height: var\(--lanka-line-height-tamil\);\s*\}/,
    );
    const selectors = Array.from(
      css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g),
      (m) => m[1]!.trim(),
    );
    expect(selectors).toEqual([":root", ":lang(si)", ":lang(ta)"]);
  });

  it("is exported, published and marked as a side effect", () => {
    expect(packageJson.exports["./styles.css"]).toBe("./styles.css");
    expect(packageJson.files).toContain("styles.css");
    expect(packageJson.sideEffects).toEqual(["*.css"]);
  });
});
