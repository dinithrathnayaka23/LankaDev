# Tanglish v1 (`tanglish-v1`)

How Latin keys map to Tamil in `@lankadev/transliteration`. The table is designed for natural
typing, with context rules for ந / ன / ண and the ற clusters. It was written for this project from
scratch; no table or code was copied from another engine
([ADR-0004](../adr/0004-transliteration-scheme-and-engine.md)).

`tanglish-v1` is frozen once released. Changes go into a new scheme (`tanglish-v2`).

## How it works

1. **Longest match, case-sensitive.** `th` beats `t`, `ndr` beats `nd`. `n` and `N`, `l` and `L`,
   `r` and `R` are different keys.
2. **Inherent `a`.** `ka` → `க`; other vowels become signs: `kaa` → `கா`, `kai` → `கை`.
3. **Consonant clusters** get pulli (`்`): `appaa` → `அப்பா`.
4. **End of word.** A consonant with no vowel after it gets pulli: `naan` → `நான்`. Pass
   `finalConsonant: "inherent"` to keep the bare letter.
5. **Vowels at the start of a word** are independent letters: `amma` → `அம்ம`.
6. **Everything else passes through** and ends the word: spaces, digits, punctuation, emoji,
   existing Tamil, and Latin letters that are not keys (`x`, `F`, `Q`, …).

## Vowels

| Type            | Letter | Sign (on க)  |
| --------------- | ------ | ------------ |
| `a`             | அ      | க (inherent) |
| `aa`, `A`       | ஆ      | கா           |
| `i`             | இ      | கி           |
| `ii`, `ee`, `I` | ஈ      | கீ            |
| `u`             | உ      | கு           |
| `uu`, `oo`, `U` | ஊ      | கூ           |
| `e`             | எ      | கெ           |
| `E`, `ae`       | ஏ      | கே           |
| `ai`            | ஐ      | கை           |
| `o`             | ஒ      | கொ           |
| `O`             | ஓ      | கோ           |
| `au`            | ஔ      | கௌ           |

## Consonants

`n` has two forms: ந at the start of a word, ன elsewhere.

| Type               | Letter                        |
| ------------------ | ----------------------------- |
| `k`, `g`, `G`      | க                             |
| `c`, `ch`, `s`     | ச                             |
| `j`                | ஜ                             |
| `t`, `T`, `d`, `D` | ட                             |
| `N`                | ண                             |
| `th`, `dh`         | த                             |
| `n`                | ந (word start), ன (elsewhere) |
| `nh`               | ந                             |
| `nG`               | ங                             |
| `gn`               | ஞ                             |
| `p`, `b`           | ப                             |
| `m`                | ம                             |
| `y`                | ய                             |
| `r`                | ர                             |
| `R`                | ற                             |
| `l`                | ல                             |
| `L`                | ள                             |
| `zh`, `z`          | ழ                             |
| `v`, `w`           | வ                             |
| `S`                | ஸ                             |
| `sh`               | ஷ                             |
| `h`                | ஹ                             |

## Clusters and aytham

| Type         | Output |
| ------------ | ------ |
| `nth`, `ndh` | ந்த     |
| `nd`, `nt`   | ண்ட     |
| `ndr`, `nr`  | ன்ற     |
| `ng`, `nk`   | ங்க     |
| `nj`, `nch`  | ஞ்ச     |
| `tr`         | ற்ற     |
| `ksh`        | க்ஷ     |
| `f`          | ஃப     |
| `sri`        | ஸ்ரீ     |

| Type | Output |
| ---- | ------ |
| `q`  | ஃ      |

## Ambiguity decisions

| Sound / letter | Decision                                                       | Why                                                                                                                    |
| -------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| ந / ன / ண      | `n` = ந at word start, ன elsewhere; `N` = ண; `nh` = ந anywhere | Matches Tamil spelling in almost all native words (`naan`, `avan`).                                                    |
| ந in compounds | `nh`                                                           | `kiLinhochchi` → `கிளிநொச்சி`.                                                                                          |
| `nth`, `ndh`   | ந்த                                                             | `ainthu` → `ஐந்து`.                                                                                                     |
| `nd`, `nt`     | ண்ட                                                             | `kaNdi` / `kandi` → `கண்டி`, `vandi` → `வண்டி`.                                                                          |
| `ndr`, `nr`    | ன்ற                                                             | `nandri` / `nanri` → `நன்றி`, `ondru` → `ஒன்று`.                                                                         |
| `tr`           | ற்ற                                                             | `kaatru` → `காற்று`, `nEtru` → `நேற்று`.                                                                                 |
| `ng`, `nk`     | ங்க                                                             | `ilangai` → `இலங்கை`, `thangai` → `தங்கை`. Lone ங is `nG`.                                                               |
| `nj`, `nch`    | ஞ்ச                                                             | `konjam` → `கொஞ்சம்`. Lone ஞ is `gn` (`gnaanam` → `ஞானம்`).                                                               |
| ட              | `t`, `T`, `d`, `D`                                             | Tamil has no separate voiced letter; `d` is how people type ட (`eppadi`).                                              |
| த              | `th`, `dh`                                                     | `thamizh`, `mathurai`.                                                                                                 |
| க, ச, ப        | `k`/`g`/`G`, `ch`/`c`/`s`, `p`/`b`                             | Voiced and unvoiced spellings both map to the one Tamil letter. `G` is a key so `gnG` cannot leave a Latin `G` (`ஞ்க்`). |
| ழ              | `zh`, `z`                                                      | `thamizh`, `thamiz`.                                                                                                   |
| ற              | `R`                                                            | `aaRu` → `ஆறு`.                                                                                                        |
| Long vowels    | `aa`/`A`, `ii`/`ee`/`I`, `uu`/`oo`/`U`, `E`/`ae`, `O`          | `ee` and `oo` are the natural spellings of ஈ and ஊ (`veedu`, `poo`).                                                   |
| Short e / o    | `e`, `o`; long ஏ / ஓ need `E` / `O`                            | Keeps `ee`/`oo` free for ஈ / ஊ.                                                                                        |
| Grantha        | `j` ஜ, `S` ஸ, `sh` ஷ, `h` ஹ, `ksh` க்ஷ, `sri` ஸ்ரீ                | `s` stays ச, the native letter.                                                                                        |
| `f`            | ஃப                                                             | The usual Tamil spelling of /f/.                                                                                       |
| Aytham ஃ       | `q`                                                            | `aqthu` → `அஃது`.                                                                                                      |

## Escaping Latin text

Text between backticks stays Latin: ``naan `Facebook` paarkkiREn`` → `நான் Facebook பார்க்கிறேன்`.
Two backticks in a row produce one backtick. Change the delimiter with `escapeDelimiter`, or pass
`null` to turn escaping off.

## Known limits

- Medial ண and ந need `N` / `nh`: `vanakkam` → `வனக்கம்` (type `vaNakkam`), `thanneer` →
  `தன்னீர்` (type `thaNNeer`).
- `t` is ட, so English-style `tamil` → `டமில்` (type `thamizh`).
- Long `ee`/`oo` are ஈ/ஊ, so `inge` → `இங்கெ` (type `ingE`).
- `nk`/`ng` always give ங்க, so `நான்கு` cannot be typed as `naanku`.
- The golden fixtures track these in the `natural-spelling` category. Rules are deterministic; there
  is no dictionary in v1.
