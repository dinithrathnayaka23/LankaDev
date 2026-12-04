---
"@lankadev/transliteration": minor
---

Add the transliteration engine: `transliterate`, the incremental `createTransliterator` (`feed`, `backspace`, `convertWord`), `getSchemeTable` and `TRANSLITERATION_SCHEMES`, with the self-authored `singlish-v1` and `tanglish-v1` schemes. Options: `finalConsonant` (`"virama"` or `"inherent"`) and `escapeDelimiter` (default `` ` ``, `null` to turn off). The `/sinhala` and `/tamil` subpaths export single-language helpers and bundle only their own scheme. Removes the `PACKAGE_NAME` and `ENTRY_POINT` placeholder exports.
