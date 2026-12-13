/**
 * `@lankadev/transliteration` — deterministic Singlish → Sinhala and Tanglish → Tamil engines.
 *
 * Pure, synchronous, zero dependencies. This entry includes both schemes; import
 * `@lankadev/transliteration/sinhala` or `@lankadev/transliteration/tamil` to ship only one.
 *
 * @packageDocumentation
 * @module @lankadev/transliteration
 */
import { createIncremental } from "./incremental.js";
import { singlishEngine } from "./schemes/singlish.js";
import { tanglishEngine } from "./schemes/tanglish.js";
import type { Engine } from "./transliterate.js";
import type {
  SchemeTableEntry,
  TransliterateOptions,
  TransliterationScheme,
  Transliterator,
} from "./types.js";

export type {
  SchemeTableEntry,
  TransliterateOptions,
  TransliterationScheme,
  TransliterationState,
  Transliterator,
} from "./types.js";

/** Built-in scheme ids. */
export const TRANSLITERATION_SCHEMES: readonly TransliterationScheme[] = Object.freeze([
  "singlish-v1",
  "tanglish-v1",
]);

const ENGINES: Readonly<Record<string, Engine | undefined>> = Object.freeze({
  "singlish-v1": singlishEngine,
  "tanglish-v1": tanglishEngine,
});

function getEngine(scheme: TransliterationScheme): Engine {
  const engine = Object.hasOwn(ENGINES, scheme) ? ENGINES[scheme] : undefined;
  if (engine) return engine;
  throw new RangeError(
    `Unknown transliteration scheme ${JSON.stringify(scheme)}. Use one of: ${TRANSLITERATION_SCHEMES.join(", ")}.`,
  );
}

/**
 * Converts Latin text typed in a scheme to Sinhala (`singlish-v1`) or Tamil (`tanglish-v1`).
 *
 * Digits, punctuation, spaces, emoji and existing Sinhala/Tamil pass through unchanged. Text inside
 * backticks stays Latin.
 *
 * @throws {RangeError} For an unknown scheme or invalid options.
 *
 * @example
 * ```ts
 * transliterate("aayuboowan, kohomada?", "singlish-v1"); // "ආයුබෝවන්, කොහොමද?"
 * transliterate("vaNakkam", "tanglish-v1"); // "வணக்கம்"
 * transliterate("mama `Facebook` balanawaa", "singlish-v1"); // "මම Facebook බලනවා"
 * ```
 */
export function transliterate(
  input: string,
  scheme: TransliterationScheme,
  options?: TransliterateOptions,
): string {
  return getEngine(scheme).transliterate(input, options);
}

/**
 * Creates an incremental transliterator for live typing. Pure: `feed` and `backspace` return new
 * states and never mutate.
 *
 * @throws {RangeError} For an unknown scheme or invalid options.
 *
 * @example
 * ```ts
 * const t = createTransliterator("singlish-v1");
 * let state = t.empty();
 * for (const key of "mama") state = t.feed(state, key);
 * state.output; // "මම"
 * state = t.backspace(state); // raw "mam", output "මම්"
 * ```
 */
export function createTransliterator(
  scheme: TransliterationScheme,
  options?: TransliterateOptions,
): Transliterator {
  return createIncremental(getEngine(scheme), options);
}

/**
 * Returns the scheme's mapping table (frozen), in definition order, for docs and cheat sheets.
 *
 * @throws {RangeError} For an unknown scheme.
 *
 * @example
 * ```ts
 * getSchemeTable("singlish-v1").filter((row) => row.kind === "vowel");
 * // [{ input: "a", output: "අ", kind: "vowel" }, { input: "aa", output: "ආ", kind: "vowel" }, …]
 * ```
 */
export function getSchemeTable(scheme: TransliterationScheme): readonly SchemeTableEntry[] {
  return getEngine(scheme).table();
}
