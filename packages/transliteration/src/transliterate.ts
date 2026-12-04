import { compose, type ComposeScheme } from "./compose.js";
import { tokenize, type Token } from "./tokenize.js";
import { buildTrie, type TrieNode } from "./trie.js";
import type {
  SchemeDefinition,
  SchemeTableEntry,
  TransliterateOptions,
  TransliterationScheme,
} from "./types.js";

/** A compiled scheme: converts text and lists its mapping table. @internal */
export interface Engine {
  readonly scheme: TransliterationScheme;
  transliterate(input: string, options?: TransliterateOptions): string;
  table(): readonly SchemeTableEntry[];
}

interface ResolvedOptions {
  readonly finalConsonant: "virama" | "inherent";
  readonly escapeDelimiter: string | null;
}

const FINAL_CONSONANT_MODES: ReadonlySet<string> = new Set(["virama", "inherent"]);

/** Applies defaults and validates options. @internal */
export function resolveOptions(options: TransliterateOptions = {}): ResolvedOptions {
  const { finalConsonant = "virama", escapeDelimiter = "`" } = options;
  // Checked at runtime too: JavaScript callers can pass anything.
  if (!FINAL_CONSONANT_MODES.has(finalConsonant)) {
    throw new RangeError(
      `finalConsonant must be "virama" or "inherent", got ${JSON.stringify(finalConsonant)}`,
    );
  }
  if (escapeDelimiter === "") {
    throw new RangeError("escapeDelimiter must be a non-empty string or null");
  }
  return { finalConsonant, escapeDelimiter };
}

function compileTokens(definition: SchemeDefinition): (readonly [string, Token])[] {
  const tokens: (readonly [string, Token])[] = [];
  for (const [key, { letter, sign }] of Object.entries(definition.vowels)) {
    tokens.push([key, { kind: "vowel", letter, sign }]);
  }
  for (const [key, entry] of Object.entries(definition.consonants)) {
    const { output, initial } =
      typeof entry === "string" ? { output: entry, initial: entry } : entry;
    tokens.push([key, { kind: "consonant", output, initial, noViramaBefore: false }]);
  }
  for (const [key, output] of Object.entries(definition.specials)) {
    tokens.push([key, { kind: "special", output }]);
  }
  for (const [key, { output, ends = "consonant", noViramaBefore = false }] of Object.entries(
    definition.clusters,
  )) {
    tokens.push([
      key,
      ends === "syllable"
        ? { kind: "syllable", output }
        : { kind: "consonant", output, initial: output, noViramaBefore },
    ]);
  }
  return tokens;
}

function buildTable(definition: SchemeDefinition): readonly SchemeTableEntry[] {
  const rows: SchemeTableEntry[] = [];
  for (const [input, { letter, sign }] of Object.entries(definition.vowels)) {
    rows.push({ input, output: letter, kind: "vowel" });
    if (sign !== "") rows.push({ input, output: sign, kind: "vowel-sign" });
  }
  for (const [input, entry] of Object.entries(definition.consonants)) {
    if (typeof entry === "string") {
      rows.push({ input, output: entry, kind: "consonant" });
    } else {
      rows.push({ input, output: entry.output, kind: "consonant" });
      rows.push({ input, output: entry.initial, kind: "consonant-initial" });
    }
  }
  for (const [input, { output }] of Object.entries(definition.clusters)) {
    rows.push({ input, output, kind: "cluster" });
  }
  for (const [input, output] of Object.entries(definition.specials)) {
    rows.push({ input, output, kind: "special" });
  }
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

/**
 * Compiles a scheme definition. The trie and table are built on first use, so importing a scheme
 * costs nothing until it is used.
 *
 * @internal
 */
export function createEngine(definition: SchemeDefinition): Engine {
  let compiled: { trie: TrieNode<Token>; compose: ComposeScheme } | undefined;
  let table: readonly SchemeTableEntry[] | undefined;
  return {
    scheme: definition.id,
    transliterate(input, options) {
      const { finalConsonant, escapeDelimiter } = resolveOptions(options);
      compiled ??= {
        trie: buildTrie(compileTokens(definition)),
        compose: { virama: definition.virama, joiners: new Set(definition.joiners) },
      };
      return compose(
        tokenize(input, compiled.trie, escapeDelimiter),
        compiled.compose,
        finalConsonant,
      );
    },
    table() {
      table ??= buildTable(definition);
      return table;
    },
  };
}
