import type { TransliterationScheme } from "@lankadev/transliteration";
import type { ConvertWord } from "./editor.js";

const loaded = new Map<TransliterationScheme, ConvertWord>();
const loading = new Map<TransliterationScheme, Promise<ConvertWord>>();

/** BCP 47 language of each scheme's output, for the field's `lang` attribute. @internal */
export const SCHEME_LANG: Readonly<Record<TransliterationScheme, string>> = Object.freeze({
  "singlish-v1": "si",
  "tanglish-v1": "ta",
});

// One dynamic import per scheme, so bundlers split each language into its own chunk.
function importScheme(scheme: TransliterationScheme): Promise<ConvertWord> {
  switch (scheme) {
    case "singlish-v1":
      return import("@lankadev/transliteration/sinhala").then((m) => {
        const transliterator = m.createSinglishTransliterator();
        return (raw) => transliterator.convertWord(raw);
      });
    case "tanglish-v1":
      return import("@lankadev/transliteration/tamil").then((m) => {
        const transliterator = m.createTanglishTransliterator();
        return (raw) => transliterator.convertWord(raw);
      });
    default:
      return Promise.reject(
        new RangeError(`Unknown transliteration scheme ${JSON.stringify(scheme)}.`),
      );
  }
}

/** The scheme's converter if it has loaded, else `undefined`. @internal */
export function getLoadedConverter(scheme: TransliterationScheme): ConvertWord | undefined {
  return loaded.get(scheme);
}

/**
 * Loads a scheme's engine ahead of time. `TransliterationInput` and `useTransliteration` load it
 * on mount; until it arrives, typed letters stay Latin and convert on the next key. Call this early
 * (for example when a form opens) to avoid that. Safe to call many times.
 *
 * @throws {RangeError} (rejects) For an unknown scheme.
 *
 * @example
 * ```ts
 * void preloadTransliteration("singlish-v1");
 * ```
 */
export function preloadTransliteration(scheme: TransliterationScheme): Promise<void> {
  if (loaded.has(scheme)) return Promise.resolve();
  let promise = loading.get(scheme);
  if (promise === undefined) {
    promise = importScheme(scheme).then(
      (convert) => {
        loaded.set(scheme, convert);
        loading.delete(scheme);
        return convert;
      },
      (error: unknown) => {
        loading.delete(scheme);
        throw error;
      },
    );
    loading.set(scheme, promise);
  }
  return promise.then(() => undefined);
}
