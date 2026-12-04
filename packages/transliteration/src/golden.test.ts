/**
 * Golden fixtures (fixtures/language-corpus/transliteration): exact match.
 *
 * Every category must match exactly, except `natural-spelling`: those are spellings people type
 * that the scheme converts differently by design (see docs/transliteration). They count toward the
 * overall rate, which must stay at or above the 90 % M6 quality bar.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { transliterate, type TransliterationScheme } from "./index.js";

interface GoldenEntry {
  input: string;
  expected: string;
  category: string;
  reviewedBy: string | null;
}

const KNOWN_GAPS = "natural-spelling";
const QUALITY_BAR = 0.9;

function load(name: string): GoldenEntry[] {
  const url = new URL(
    `../../../fixtures/language-corpus/transliteration/${name}.json`,
    import.meta.url,
  );
  return JSON.parse(readFileSync(url, "utf8")) as GoldenEntry[];
}

describe.each([
  ["singlish", "singlish-v1"],
  ["tanglish", "tanglish-v1"],
] as const)("%s golden fixtures", (name, scheme: TransliterationScheme) => {
  const entries = load(name);

  it("has at least 150 entries with the documented shape", () => {
    expect(entries.length).toBeGreaterThanOrEqual(150);
    for (const entry of entries) {
      expect(typeof entry.input).toBe("string");
      expect(typeof entry.expected).toBe("string");
      expect(entry.category).toMatch(/^[a-z-]+$/);
      expect(entry.reviewedBy === null || typeof entry.reviewedBy === "string").toBe(true);
    }
  });

  it.each(
    entries
      .filter((entry) => entry.category !== KNOWN_GAPS)
      .map((entry) => [entry.category, JSON.stringify(entry.input), entry] as const),
  )("%s %s", (_category, _label, entry) => {
    expect(transliterate(entry.input, scheme)).toBe(entry.expected);
  });

  it(`meets the ${QUALITY_BAR * 100} % exact-match bar overall`, () => {
    const exact = entries.filter((entry) => transliterate(entry.input, scheme) === entry.expected);
    expect(exact.length / entries.length).toBeGreaterThanOrEqual(QUALITY_BAR);
  });
});
