/**
 * `@lankadev/transliteration/tamil` — Tanglish → Tamil only (`tanglish-v1`).
 * Does not include the Sinhala scheme.
 *
 * @packageDocumentation
 * @module @lankadev/transliteration/tamil
 */
import { createIncremental } from "../incremental.js";
import { tanglishEngine } from "../schemes/tanglish.js";
import type { SchemeTableEntry, TransliterateOptions, Transliterator } from "../types.js";

export type {
  SchemeTableEntry,
  TransliterateOptions,
  TransliterationState,
  Transliterator,
} from "../types.js";

/** Scheme used by this entry point. */
export const TANGLISH_SCHEME = "tanglish-v1";

/**
 * Converts Tanglish to Tamil. Same as `transliterate(input, "tanglish-v1", options)`.
 *
 * @throws {RangeError} For invalid options.
 *
 * @example
 * ```ts
 * transliterateTanglish("vaNakkam"); // "வணக்கம்"
 * ```
 */
export function transliterateTanglish(input: string, options?: TransliterateOptions): string {
  return tanglishEngine.transliterate(input, options);
}

/**
 * Incremental Tanglish transliterator for live typing.
 *
 * @example
 * ```ts
 * const t = createTanglishTransliterator();
 * t.feed(t.empty(), "naan").output; // "நான்"
 * ```
 */
export function createTanglishTransliterator(options?: TransliterateOptions): Transliterator {
  return createIncremental(tanglishEngine, options);
}

/** Tanglish v1 mapping table. */
export function getTanglishTable(): readonly SchemeTableEntry[] {
  return tanglishEngine.table();
}
