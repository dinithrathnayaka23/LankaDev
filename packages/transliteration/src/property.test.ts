/** Property-based tests (fast-check) over random scheme keys and pass-through characters. */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  createTransliterator,
  getSchemeTable,
  transliterate,
  type TransliterationScheme,
} from "./index.js";

const SCHEMES: readonly TransliterationScheme[] = ["singlish-v1", "tanglish-v1"];

/** Characters that never appear in a scheme key, the escape delimiter or any output. */
const PASS_THROUGH = [" ", "\n", "0", "7", ".", ",", "!", "?", "-", "(", ")", "👍", "é", "中"];

const keysOf = (scheme: TransliterationScheme) => [
  ...new Set(getSchemeTable(scheme).map((row) => row.input)),
];

for (const scheme of SCHEMES) {
  const keys = keysOf(scheme);
  const keyArb = fc.constantFrom(...keys);
  const pieceArb = fc.oneof(keyArb, fc.constantFrom(...PASS_THROUGH));
  const textArb = fc.array(pieceArb, { maxLength: 30 }).map((parts) => parts.join(""));
  const t = createTransliterator(scheme);

  describe(scheme, () => {
    it("outputs no Latin letters for pure-scheme input", () => {
      fc.assert(
        fc.property(fc.array(keyArb, { minLength: 1, maxLength: 20 }), (parts) => {
          expect(transliterate(parts.join(""), scheme)).not.toMatch(/[A-Za-z]/);
        }),
      );
    });

    it("preserves non-scheme characters in order", () => {
      const passSet = new Set(PASS_THROUGH);
      const keep = (text: string) =>
        Array.from(text)
          .filter((char) => passSet.has(char))
          .join("");
      fc.assert(
        fc.property(textArb, (text) => {
          expect(keep(transliterate(text, scheme))).toBe(keep(text));
        }),
      );
    });

    it("feeding characters one by one equals converting the whole string", () => {
      fc.assert(
        fc.property(textArb, (text) => {
          let state = t.empty();
          for (const char of text) state = t.feed(state, char);
          expect(state.output).toBe(transliterate(text, scheme));
          expect(state.raw).toBe(text);
        }),
      );
    });

    it("backspace undoes feeding one character", () => {
      fc.assert(
        fc.property(
          textArb,
          fc.constantFrom(...keys.map((k) => k.charAt(0)), ...PASS_THROUGH),
          (text, char) => {
            const state = t.feed(t.empty(), text);
            expect(t.backspace(t.feed(state, char))).toEqual(state);
          },
        ),
      );
    });

    it("keeps escaped text Latin", () => {
      fc.assert(
        fc.property(textArb, fc.stringMatching(/^[A-Za-z0-9 .]{1,12}$/), (text, latin) => {
          expect(transliterate(`${text} \`${latin}\``, scheme).endsWith(` ${latin}`)).toBe(true);
        }),
      );
    });
  });
}
