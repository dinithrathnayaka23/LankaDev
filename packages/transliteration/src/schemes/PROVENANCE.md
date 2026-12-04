# Scheme data: provenance

| File               | Scheme        | Source                                    | License |
| ------------------ | ------------- | ----------------------------------------- | ------- |
| `singlish-v1.json` | `singlish-v1` | Self-authored for LankaDev (M6, Dec 2026) | MIT     |
| `tanglish-v1.json` | `tanglish-v1` | Self-authored for LankaDev (M6, Dec 2026) | MIT     |

Both tables were written from scratch from the Unicode Sinhala and Tamil charts and the typing
conventions described in [ADR-0004](../../../../docs/adr/0004-transliteration-scheme-and-engine.md).
No mapping table, rule list or code was copied from any other transliteration engine, keyboard or
dictionary. Conventions themselves (for example "`th` means ත") are not copyrightable; the tables,
their ordering and the context rules are original.

The documented, human-readable versions are
[docs/transliteration/singlish-v1.md](../../../../docs/transliteration/singlish-v1.md) and
[docs/transliteration/tanglish-v1.md](../../../../docs/transliteration/tanglish-v1.md).

## File format

| Field        | Meaning                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------- |
| `id`         | Scheme id. A released scheme never changes; new behaviour means a new id (`singlish-v2`).     |
| `script`     | `sinhala` or `tamil`.                                                                         |
| `virama`     | Al-lakuna `U+0DCA` or pulli `U+0BCD`, added between consonants and at the end of a word.      |
| `joiners`    | Consonants joined to the previous consonant with virama + ZWJ (Sinhala yansaya, rakaransaya). |
| `vowels`     | Key → `{ letter, sign }`: independent vowel and dependent vowel sign (`""` = inherent `a`).   |
| `consonants` | Key → letter, or `{ output, initial }` when the word-initial form differs (Tanglish `n`).     |
| `specials`   | Key → mark added without a virama (anusvara, visarga, aytham).                                |
| `clusters`   | Key → `{ output, ends?, noViramaBefore? }` for multi-letter outputs (`ndr` → ன்ற).             |
