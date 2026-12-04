import { longestMatch, type TrieNode } from "./trie.js";

/** A scheme key resolved to what it produces. @internal */
export type Token =
  | { readonly kind: "vowel"; readonly letter: string; readonly sign: string }
  | {
      readonly kind: "consonant";
      readonly output: string;
      /** Form used at the start of a word (Tanglish `n` → ந). */
      readonly initial: string;
      readonly noViramaBefore: boolean;
    }
  | { readonly kind: "syllable"; readonly output: string }
  | { readonly kind: "special"; readonly output: string };

/** Tokenizer output. `text` segments (non-scheme characters, escaped text) end a word. @internal */
export type Segment =
  | { readonly type: "token"; readonly token: Token }
  | { readonly type: "text"; readonly text: string };

/**
 * Splits `input` into scheme tokens (greedy longest match) and pass-through text.
 *
 * - Text between two `escapeDelimiter`s is one `text` segment, without the delimiters. An unclosed
 *   delimiter escapes the rest of the input. Two delimiters in a row give one literal delimiter.
 * - Any character that does not start a scheme key (digits, punctuation, spaces, emoji, existing
 *   Sinhala/Tamil, unmapped Latin letters) passes through unchanged.
 *
 * @internal
 */
export function tokenize(
  input: string,
  trie: TrieNode<Token>,
  escapeDelimiter: string | null,
): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  while (i < input.length) {
    if (escapeDelimiter !== null && input.startsWith(escapeDelimiter, i)) {
      const open = i + escapeDelimiter.length;
      const close = input.indexOf(escapeDelimiter, open);
      const end = close === -1 ? input.length : close;
      const text = input.slice(open, end);
      segments.push({ type: "text", text: text === "" && close !== -1 ? escapeDelimiter : text });
      i = close === -1 ? input.length : close + escapeDelimiter.length;
      continue;
    }
    const match = longestMatch(trie, input, i);
    if (match === undefined) {
      segments.push({ type: "text", text: input.charAt(i) });
      i += 1;
    } else {
      segments.push({ type: "token", token: match.value });
      i += match.length;
    }
  }
  return segments;
}
