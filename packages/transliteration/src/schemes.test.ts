/** Checks the scheme data files and that the docs list every key. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import singlish from "./schemes/singlish-v1.json";
import tanglish from "./schemes/tanglish-v1.json";
import type { SchemeDefinition } from "./types.js";

const schemes: [SchemeDefinition, RegExp][] = [
  [singlish as unknown as SchemeDefinition, /^[\u{0D80}-\u{0DFF}]*$/u],
  [tanglish as unknown as SchemeDefinition, /^[\u{0B80}-\u{0BFF}]*$/u],
];

function allOutputs(scheme: SchemeDefinition): string[] {
  return [
    scheme.virama,
    ...scheme.joiners,
    ...Object.values(scheme.vowels).flatMap((v) => [v.letter, v.sign]),
    ...Object.values(scheme.consonants).flatMap((c) =>
      typeof c === "string" ? [c] : [c.output, c.initial],
    ),
    ...Object.values(scheme.specials),
    ...Object.values(scheme.clusters).map((c) => c.output),
  ];
}

function allKeys(scheme: SchemeDefinition): string[] {
  return [scheme.vowels, scheme.consonants, scheme.specials, scheme.clusters].flatMap((group) =>
    Object.keys(group),
  );
}

describe.each(schemes)("$id", (scheme, scriptOnly) => {
  it("only outputs code points of its own script, already in NFC", () => {
    for (const output of allOutputs(scheme)) {
      expect(output, output).toMatch(scriptOnly);
      expect(output.normalize("NFC")).toBe(output);
    }
  });

  it("uses ASCII keys, each defined once across sections", () => {
    const keys = allKeys(scheme);
    expect(new Set(keys).size).toBe(keys.length);
    for (const key of keys) expect(key).toMatch(/^[A-Za-z]+$/);
  });

  it("never leaves Latin when longest match splits a key", () => {
    // If `gn` matches first in `gnG`, the tail `G` must itself be a key. So every letter after
    // the first in any key must be a key on its own.
    const keys = new Set(allKeys(scheme));
    for (const key of keys) {
      for (const letter of key.slice(1)) expect(keys.has(letter), `${letter} in ${key}`).toBe(true);
    }
  });

  it("uses the script's virama and single-letter joiners", () => {
    expect(scheme.virama).toBe(scheme.script === "sinhala" ? "\u{0DCA}" : "\u{0BCD}");
    for (const joiner of scheme.joiners) expect(Array.from(joiner)).toHaveLength(1);
  });

  it("is fully documented in docs/transliteration", () => {
    const doc = readFileSync(
      new URL(`../../../docs/transliteration/${scheme.id}.md`, import.meta.url),
      "utf8",
    );
    for (const key of allKeys(scheme)) expect(doc, key).toContain(`\`${key}\``);
  });
});
