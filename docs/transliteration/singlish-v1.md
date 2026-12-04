# Singlish v1 (`singlish-v1`)

How Latin keys map to Sinhala in `@lankadev/transliteration`. The table follows the convention most
Sri Lankans already type (inherent `a`, `aa` = ා, `th` = ත, `t` = ට, `d` = ද, `D` = ඩ). It was
written for this project from scratch; no table or code was copied from another engine
([ADR-0004](../adr/0004-transliteration-scheme-and-engine.md)).

`singlish-v1` is frozen once released. Changes go into a new scheme (`singlish-v2`).

## How it works

1. **Longest match, case-sensitive.** The input is split into the longest keys that exist in the
   table: `th` beats `t`, `aa` beats `a`. `t` and `T`, `n` and `N` are different keys.
2. **Inherent `a`.** A consonant on its own carries `a`: `ka` → `ක`. Other vowels after a consonant
   become vowel signs: `kaa` → `කා`, `ki` → `කි`.
3. **Consonant clusters.** A consonant followed by another consonant gets al-lakuna (`්`):
   `pansala` → `පන්සල`.
4. **Yansaya and rakaransaya.** When the second consonant is `ය` or `ර`, a ZWJ is added so the
   conjunct form is used: `vidyaalaya` → `විද්‍යාලය`, `prashnaya` → `ප්‍රශ්නය`, `shrii` → `ශ්‍රී`.
   After `ර` or `ය` the al-lakuna stays plain: `kaaryaalaya` → `කාර්යාලය`, `ayyaa` → `අය්යා`.
5. **End of word.** A consonant with no vowel after it gets al-lakuna: `bath` → `බත්`. Pass
   `finalConsonant: "inherent"` to keep the bare letter (`බත`).
6. **Vowels at the start of a word** (or after another vowel) are independent letters: `amma` →
   `අම්ම`, `ae` → `ඇ`.
7. **Everything else passes through** and ends the word: spaces, digits, punctuation, emoji,
   existing Sinhala, and Latin letters that are not keys (`q`, `x`, `z` on its own, `E`, `I`, `O`,
   `U`, `V`, `W`, …).

## Vowels

The first column is the independent letter (start of a word); the second is the sign used after a
consonant, shown on `ක`.

| Type        | Letter | Sign (on ක)  |
| ----------- | ------ | ------------ |
| `a`         | අ      | ක (inherent) |
| `aa`        | ආ      | කා           |
| `A`, `ae`   | ඇ      | කැ           |
| `AA`, `aee` | ඈ      | කෑ           |
| `i`         | ඉ      | කි            |
| `ii`        | ඊ      | කී            |
| `u`         | උ      | කු            |
| `uu`        | ඌ      | කූ            |
| `e`         | එ      | කෙ           |
| `ee`        | ඒ      | කේ           |
| `ai`        | ඓ      | කෛ           |
| `o`         | ඔ      | කො           |
| `oo`        | ඕ      | කෝ           |
| `au`        | ඖ      | කෞ           |
| `Ru`        | ඍ      | කෘ           |
| `Ruu`       | ඎ      | කෲ           |

## Consonants

| Type       | Letter |
| ---------- | ------ |
| `k`        | ක      |
| `kh`, `K`  | ඛ      |
| `g`        | ග      |
| `gh`, `G`  | ඝ      |
| `c`, `ch`  | ච      |
| `chh`, `C` | ඡ      |
| `j`        | ජ      |
| `jh`, `J`  | ඣ      |
| `t`        | ට      |
| `T`        | ඨ      |
| `D`        | ඩ      |
| `Dh`       | ඪ      |
| `th`       | ත      |
| `Th`       | ථ      |
| `d`        | ද      |
| `dh`       | ධ      |
| `n`        | න      |
| `N`        | ණ      |
| `p`        | ප      |
| `ph`, `P`  | ඵ      |
| `f`        | ෆ      |
| `b`        | බ      |
| `bh`, `B`  | භ      |
| `m`        | ම      |
| `y`        | ය      |
| `r`        | ර      |
| `l`        | ල      |
| `L`        | ළ      |
| `w`, `v`   | ව      |
| `s`        | ස      |
| `sh`       | ශ      |
| `Sh`, `S`  | ෂ      |
| `h`        | හ      |
| `gN`       | ඥ      |
| `zn`       | ඤ      |
| `zN`       | ඞ      |
| `zg`       | ඟ      |
| `zj`       | ඦ      |
| `zD`       | ඬ      |
| `zd`       | ඳ      |
| `zb`       | ඹ      |

## Anusvara, visarga and automatic anusvara

| Type | Output |
| ---- | ------ |
| `M`  | ං      |
| `H`  | ඃ      |

| Type | Output |
| ---- | ------ |
| `nk` | ංක     |
| `ng` | ංග     |
| `nh` | ංහ     |

`nk`, `ng` and `nh` produce the anusvara because Sinhala uses `ංක`, `ංග` and `ංහ` far more often
than `න්ක`, `න්ග` and `න්හ` (`lankaawa` → `ලංකාව`, `sangiithaya` → `සංගීතය`, `sinhala` → `සිංහල`).
A consonant before them keeps its inherent `a`.

## Ambiguity decisions

| Sound / letter         | Decision                                       | Why                                                                                |
| ---------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| ත vs ථ                 | `th` = ත, `Th` = ථ                             | ත is far more common.                                                              |
| ට vs ඨ                 | `t` = ට, `T` = ඨ                               | Same convention as most keyboards.                                                 |
| ද vs ඩ                 | `d` = ද, `D` = ඩ                               | ද is more common; `D` is the usual capital for the retroflex.                      |
| ධ, ඪ                   | `dh` = ධ, `Dh` = ඪ                             | Aspirate = `h` suffix throughout.                                                  |
| Aspirates              | `kh gh chh jh ph bh` or capitals `K G C J P B` | Both styles are common; both are accepted.                                         |
| ශ vs ෂ                 | `sh` = ශ, `Sh` / `S` = ෂ                       | ශ is more common (`shrii`, `prashnaya`).                                           |
| ඇ / ඈ                  | `A` / `AA`, also `ae` / `aee`                  | `ae` is the most natural spelling of ඇ (`kaema`).                                  |
| ඒ, ඕ, ඊ, ඌ             | `ee`, `oo`, `ii`, `uu`                         | Doubling = long vowel, consistently.                                               |
| ඓ                      | `ai`                                           | So `ayiyaa` must be typed with `yi` to get `අයියා`.                                 |
| Vocalic ඍ / ෘ          | `Ru`, `Ruu`                                    | `ru` must stay `රු` (`guru` → `ගුරු`).                                                |
| ඤ, ඥ, ඞ                | `zn`, `gN`, `zN`                               | Rare letters; `gn` stays `ග්න` (`agni` → `අග්නි`).                                    |
| Prenasalised ඟ ඦ ඬ ඳ ඹ | `zg zj zD zd zb`                               | `nd`, `mb` must stay `න්ද`, `ම්බ`. Type `hazda` for `හඳ`.                            |
| ව                      | `w` and `v`                                    | Both are common.                                                                   |
| Repaya (`ර්‍ම`)         | Not automatic: `dharmaya` → `ධර්මය`             | Both spellings are in use; explicit al-lakuna is never wrong. Needs native review. |
| Vocalic ඏ / ඐ, ෳ       | Not supported                                  | Very rare; type the Sinhala letter directly.                                       |

## Escaping Latin text

Text between backticks stays Latin: ``mama `Facebook` balanawaa`` → `මම Facebook බලනවා`. Two
backticks in a row produce one backtick. An unclosed backtick keeps the rest of the text Latin. Change
the delimiter with `escapeDelimiter`, or pass `null` to turn escaping off.

## Known limits

- Sentence-initial capitals change meaning: `Mama` starts with the anusvara key `M`. Type
  lowercase.
- Natural spellings that collide with the table convert differently, e.g. `aiyaa` → `ඓයා`, `handa`
  → `හන්ද`, `kaema` → `කැම`. The golden fixtures track these in the `natural-spelling` category.
- Rules are deterministic; there is no dictionary or suggestion list in v1.
