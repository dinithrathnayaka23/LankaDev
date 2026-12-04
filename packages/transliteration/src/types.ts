/** Built-in transliteration schemes. Versioned: a scheme's mappings never change once released. */
export type TransliterationScheme = "singlish-v1" | "tanglish-v1";

/** Options for `transliterate` and `createTransliterator`. */
export interface TransliterateOptions {
  /**
   * What to do with a consonant at the end of a word (no vowel typed after it).
   * `"virama"` (default): add al-lakuna / pulli, so `bath` → `බත්`. `"inherent"`: leave the bare
   * letter with its inherent `a`, so `bath` → `බත`.
   */
  finalConsonant?: "virama" | "inherent";
  /**
   * Text between two delimiters stays Latin: ``mama `Facebook` balanawaa`` → `මම Facebook බලනවා`.
   * Two delimiters in a row produce one literal delimiter. Default `` "`" ``; `null` disables escaping.
   */
  escapeDelimiter?: string | null;
}

/** One row of a scheme's mapping table, for docs and cheat sheets. */
export interface SchemeTableEntry {
  /** What the user types (case-sensitive). */
  readonly input: string;
  /** What it produces. */
  readonly output: string;
  /**
   * `vowel` (independent letter, used at the start of a word), `vowel-sign` (after a consonant),
   * `consonant`, `consonant-initial` (form used at the start of a word), `cluster` or `special`.
   */
  readonly kind: "vowel" | "vowel-sign" | "consonant" | "consonant-initial" | "cluster" | "special";
}

/** Immutable state of a live-typing session: what was typed and what it converts to. */
export interface TransliterationState {
  /** Latin text typed so far. */
  readonly raw: string;
  /** Converted text for `raw`. Always equal to `transliterate(raw, scheme, options)`. */
  readonly output: string;
}

/** Incremental, pure transliterator for live typing. Every method returns a new state. */
export interface Transliterator {
  /** Scheme this transliterator uses. */
  readonly scheme: TransliterationScheme;
  /** Returns an empty state. */
  empty(): TransliterationState;
  /** Appends `chunk` (one key or a pasted string) and re-derives the output. */
  feed(state: TransliterationState, chunk: string): TransliterationState;
  /** Removes the last typed character (code point) and re-derives the output. */
  backspace(state: TransliterationState): TransliterationState;
  /** Converts one word or phrase with this transliterator's options. */
  convertWord(raw: string): string;
}

/** Shape of a scheme data file (`src/schemes/*.json`). @internal */
export interface SchemeDefinition {
  readonly id: TransliterationScheme;
  readonly script: "sinhala" | "tamil";
  /** Al-lakuna (U+0DCA) or pulli (U+0BCD). */
  readonly virama: string;
  /** Consonants that join the previous consonant with virama + ZWJ (Sinhala yansaya, rakaransaya). */
  readonly joiners: readonly string[];
  readonly vowels: Readonly<Record<string, { readonly letter: string; readonly sign: string }>>;
  readonly consonants: Readonly<
    Record<string, string | { readonly output: string; readonly initial: string }>
  >;
  readonly specials: Readonly<Record<string, string>>;
  readonly clusters: Readonly<
    Record<
      string,
      {
        readonly output: string;
        /** `"consonant"` (default): ends in a consonant that takes vowel signs. `"syllable"`: complete. */
        readonly ends?: "consonant" | "syllable";
        /** Do not add a virama to a consonant before this cluster (it keeps its inherent `a`). */
        readonly noViramaBefore?: boolean;
      }
    >
  >;
}
