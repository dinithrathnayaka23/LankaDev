/**
 * `@lankadev/transliteration/sinhala` — Singlish → Sinhala only (`singlish-v1`).
 * Does not include the Tamil scheme.
 *
 * @packageDocumentation
 * @module @lankadev/transliteration/sinhala
 */
import { createIncremental } from "../incremental.js";
import { singlishEngine } from "../schemes/singlish.js";
import type { SchemeTableEntry, TransliterateOptions, Transliterator } from "../types.js";

export type {
  SchemeTableEntry,
  TransliterateOptions,
  TransliterationState,
  Transliterator,
} from "../types.js";

/** Scheme used by this entry point. */
export const SINGLISH_SCHEME = "singlish-v1";

/**
 * Converts Singlish to Sinhala. Same as `transliterate(input, "singlish-v1", options)`.
 *
 * @throws {RangeError} For invalid options.
 *
 * @example
 * ```ts
 * transliterateSinglish("shrii laMkaawa"); // "ශ්‍රී ලංකාව"
 * ```
 */
export function transliterateSinglish(input: string, options?: TransliterateOptions): string {
  return singlishEngine.transliterate(input, options);
}

/**
 * Incremental Singlish transliterator for live typing.
 *
 * @example
 * ```ts
 * const t = createSinglishTransliterator();
 * t.feed(t.empty(), "kiri").output; // "කිරි"
 * ```
 */
export function createSinglishTransliterator(options?: TransliterateOptions): Transliterator {
  return createIncremental(singlishEngine, options);
}

/** Singlish v1 mapping table. */
export function getSinglishTable(): readonly SchemeTableEntry[] {
  return singlishEngine.table();
}
