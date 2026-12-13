<script setup>
import SchemeTable from "../.vitepress/theme/components/SchemeTable.vue";
import { data } from "../data/schemes.data";
</script>

# Transliteration

`@lankadev/transliteration` converts Latin typing to Sinhala (Singlish) and Tamil (Tanglish). The
engines are deterministic, synchronous and have no dependencies. `@lankadev/react` adds an input
component on top.

::: warning Not yet reviewed by native speakers
The schemes are written for this project and have not been reviewed by native speakers yet. See
[Limitations](../limitations.md).
:::

## Convert a string

```ts
import { transliterate } from "@lankadev/transliteration";

transliterate("mama gedara yanawaa", "singlish-v1"); // "මම ගෙදර යනවා"
transliterate("vaNakkam", "tanglish-v1"); // "வணக்கம்"
transliterate("mama `Facebook` balanawaa", "singlish-v1"); // "මම Facebook බලනවා"
```

Text between backticks stays Latin. Digits, punctuation, spaces, emoji and existing Sinhala or Tamil
pass through unchanged. To ship one language only, import from
`@lankadev/transliteration/sinhala` or `@lankadev/transliteration/tamil`.

## Convert as people type

```tsx
import { TransliterationInput } from "@lankadev/react";

<TransliterationInput
  scheme="singlish-v1"
  value={text}
  onChange={setText}
  toggleKey="Ctrl+Space"
/>;
```

Only the word being typed converts: a space or punctuation ends it, Backspace removes its last Latin
letter, and Escape turns it back into Latin. Native Sinhala and Tamil keyboards (IME composition)
pass through untouched. Each scheme loads on first use; call `preloadTransliteration(scheme)` to
load it earlier. Try it in the [playground](/playground). All props:
[React guide](./react.md#transliteration-input).

## How the schemes work

1. Keys are case-sensitive and matched longest first: `th` beats `t`, and `t` and `T` differ.
2. A consonant on its own carries the inherent `a`: `ka` → `ක`. Another vowel after a consonant
   becomes a vowel sign: `ki` → `කි`.
3. Two consonants in a row get a virama (al-lakuna or pulli) between them: `pansala` → `පන්සල`.
4. A consonant at the end of a word gets a virama: `bath` → `බත්`. Pass
   `{ finalConsonant: "inherent" }` to keep the bare letter.
5. A scheme version never changes its output. Changes ship as a new version (`singlish-v2`).

The full rules and the reasons for each choice: [Singlish v1](../reference/singlish-v1.md) and
[Tanglish v1](../reference/tanglish-v1.md).

## Scheme tables

These tables are generated from `getSchemeTable()` when the site is built, so they always match the
published engines. `‹ZWJ›` marks a zero-width joiner.

### Singlish v1 (`singlish-v1`)

<SchemeTable :rows="data.singlish" lang="si" />

### Tanglish v1 (`tanglish-v1`)

<SchemeTable :rows="data.tanglish" lang="ta" />
