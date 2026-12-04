import { resolveOptions, type Engine } from "./transliterate.js";
import type { TransliterateOptions, TransliterationState, Transliterator } from "./types.js";

const EMPTY: TransliterationState = Object.freeze({ raw: "", output: "" });

/** Removes the last code point (not UTF-16 unit) of `text`. */
function dropLastCodePoint(text: string): string {
  const last = text.charCodeAt(text.length - 1);
  const isLowSurrogate = last >= 0xdc00 && last <= 0xdfff;
  return text.slice(0, isLowSurrogate && text.length > 1 ? -2 : -1);
}

/**
 * Wraps an engine in the incremental {@link Transliterator} interface.
 *
 * Every step re-derives the output from the whole raw text, so `feed` and `backspace` always agree
 * with `transliterate` (a later key can change earlier output, e.g. `t` → `ට` then `th` → `ත`).
 * Converting 1,000 characters takes well under a millisecond.
 *
 * @internal
 */
export function createIncremental(engine: Engine, options?: TransliterateOptions): Transliterator {
  const resolved = resolveOptions(options);
  const derive = (raw: string): TransliterationState =>
    raw === "" ? EMPTY : Object.freeze({ raw, output: engine.transliterate(raw, resolved) });
  const transliterator: Transliterator = {
    scheme: engine.scheme,
    empty: () => EMPTY,
    feed: (state, chunk) => (chunk === "" ? state : derive(state.raw + chunk)),
    backspace: (state) => (state.raw === "" ? state : derive(dropLastCodePoint(state.raw))),
    convertWord: (raw) => engine.transliterate(raw, resolved),
  };
  return Object.freeze(transliterator);
}
