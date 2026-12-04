import type { Segment } from "./tokenize.js";

const ZWJ = "\u{200D}";

/** Script-specific data the composer needs. @internal */
export interface ComposeScheme {
  readonly virama: string;
  readonly joiners: ReadonlySet<string>;
}

/**
 * Turns tokens into Sinhala or Tamil text with a two-state machine (`START`, `AFTER_CONSONANT`):
 *
 * - consonant after consonant: virama between them; virama + ZWJ when the second consonant is a
 *   joiner (Sinhala `ය` yansaya, `ර` rakaransaya), unless the first consonant is a joiner too;
 * - vowel after consonant: vowel sign (inherent `a` adds nothing); vowel otherwise: independent vowel;
 * - special (anusvara, visarga, aytham) after consonant: the consonant keeps its inherent `a`;
 * - end of word after consonant: virama when `finalConsonant` is `"virama"`.
 *
 * A `text` segment ends the current word and is copied unchanged.
 *
 * @internal
 */
export function compose(
  segments: readonly Segment[],
  scheme: ComposeScheme,
  finalConsonant: "virama" | "inherent",
): string {
  let output = "";
  let afterConsonant = false;
  let lastConsonant = "";
  let atWordStart = true;

  for (const segment of segments) {
    if (segment.type === "text") {
      if (afterConsonant && finalConsonant === "virama") output += scheme.virama;
      afterConsonant = false;
      atWordStart = true;
      output += segment.text;
      continue;
    }
    const token = segment.token;
    switch (token.kind) {
      case "vowel":
        output += afterConsonant ? token.sign : token.letter;
        afterConsonant = false;
        break;
      case "consonant": {
        const consonant = atWordStart ? token.initial : token.output;
        if (afterConsonant && !token.noViramaBefore) {
          output += scheme.virama;
          if (scheme.joiners.has(consonant) && !scheme.joiners.has(lastConsonant)) output += ZWJ;
        }
        output += consonant;
        afterConsonant = true;
        lastConsonant = consonant.slice(-1);
        break;
      }
      case "syllable":
        if (afterConsonant) output += scheme.virama;
        output += token.output;
        afterConsonant = false;
        break;
      case "special":
        output += token.output;
        afterConsonant = false;
        break;
    }
    atWordStart = false;
  }
  if (afterConsonant && finalConsonant === "virama") output += scheme.virama;
  return output;
}
