# @lankadev/transliteration

Deterministic Singlish-to-Sinhala and Tanglish-to-Tamil transliteration engines. Framework-agnostic,
synchronous, zero dependencies, no network calls.

> **Status:** pre-release. The schemes are self-authored and **not yet reviewed by native speakers**.
> On the self-authored golden set, exact match is 96.9 % (Singlish) and 97.1 % (Tanglish). Treat
> these as development numbers, not a quality claim, until review is done.

## Install

```sh
npm install @lankadev/transliteration
```

## Quick start

```ts
import { transliterate } from "@lankadev/transliteration";

transliterate("mama gedara yanawaa", "singlish-v1"); // "මම ගෙදර යනවා"
transliterate("vaNakkam", "tanglish-v1"); // "வணக்கம்"

// Ship one language only:
import { transliterateSinglish } from "@lankadev/transliteration/sinhala";
import { transliterateTanglish } from "@lankadev/transliteration/tamil";
```

## Schemes

| Scheme        | Script  | Reference                                                                        |
| ------------- | ------- | -------------------------------------------------------------------------------- |
| `singlish-v1` | Sinhala | [docs/transliteration/singlish-v1.md](../../docs/transliteration/singlish-v1.md) |
| `tanglish-v1` | Tamil   | [docs/transliteration/tanglish-v1.md](../../docs/transliteration/tanglish-v1.md) |

Keys are case-sensitive (`t` → ට, `th` → ත, `T` → ඨ). The input is matched greedily, longest key
first. A consonant takes the inherent `a`. Another vowel after a consonant becomes a vowel sign. Two
consonants in a row get a virama (al-lakuna / pulli) between them. A scheme version never changes
its output: changes ship as a new version (`singlish-v2`).

## API

### `transliterate(input, scheme, options?)`

Converts a whole string. Characters that are not scheme keys (digits, punctuation, spaces, emoji,
existing Sinhala or Tamil) pass through unchanged and end the current word.

| Option            | Default    | Meaning                                                                                                                 |
| ----------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `finalConsonant`  | `"virama"` | A word-final consonant gets a virama (`bath` → `බත්`). `"inherent"` keeps the `a` (`බත`).                                |
| `escapeDelimiter` | ``"`"``    | Text between two delimiters stays Latin. Two delimiters together give one literal delimiter. `null` turns escaping off. |

```ts
transliterate("mama `Facebook` balanawaa", "singlish-v1"); // "මම Facebook බලනවා"
```

An unclosed delimiter keeps the rest of the input Latin. Throws `RangeError` for an unknown scheme,
an unknown `finalConsonant` or an empty `escapeDelimiter`.

### `createTransliterator(scheme, options?)`

An incremental API for live typing. States are frozen; nothing is mutated.

```ts
const t = createTransliterator("singlish-v1");
let state = t.empty(); // { raw: "", output: "" }
state = t.feed(state, "t"); // output "ට්"
state = t.feed(state, "h"); // output "ත්" (a later key can change earlier output)
state = t.feed(state, "a"); // output "ත"
state = t.backspace(state); // removes the last code point, output "ත්"
t.convertWord("kiri"); // "කිරි"
```

`feed(state, x)` always gives the same output as `transliterate(state.raw + x)`, and
`backspace(feed(state, x))` gives back `state` for a single character `x`.

### `getSchemeTable(scheme)`

Returns a frozen array of `{ input, output, kind }` rows, for cheat sheets and docs. `kind` is one of
`vowel`, `vowel-sign`, `consonant`, `consonant-initial`, `cluster` or `special`.

### Subpath entries

| Entry                               | Exports                                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------- |
| `@lankadev/transliteration`         | `transliterate`, `createTransliterator`, `getSchemeTable`, `TRANSLITERATION_SCHEMES`           |
| `@lankadev/transliteration/sinhala` | `transliterateSinglish`, `createSinglishTransliterator`, `getSinglishTable`, `SINGLISH_SCHEME` |
| `@lankadev/transliteration/tamil`   | `transliterateTanglish`, `createTanglishTransliterator`, `getTanglishTable`, `TANGLISH_SCHEME` |

Each subpath bundles only its own scheme data.

## Quality

The golden fixtures are in
[fixtures/language-corpus/transliteration](../../fixtures/language-corpus/transliteration). Every
category except `natural-spelling` must match exactly. `natural-spelling` holds common ways people
type that the scheme converts differently, for example `kaema` for `kaeema` (කෑම).

```sh
pnpm --filter @lankadev/transliteration build
pnpm --filter @lankadev/transliteration report --verbose
```

## Performance

On Node, converting 1,000 characters takes about 0.06 ms (mean) and under 0.2 ms (p99). Run
`pnpm --filter @lankadev/transliteration bench` to measure on your machine.

## License

MIT. The scheme tables are self-authored; see [src/schemes/PROVENANCE.md](src/schemes/PROVENANCE.md).
