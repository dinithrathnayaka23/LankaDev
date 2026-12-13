# Limitations

LankaDev is pre-release. These are the known gaps, so you can decide whether it fits.

## Not reviewed by native speakers yet

- The Singlish and Tanglish schemes, the golden test words and the Unicode test corpus were written
  by the project and have not been reviewed by native speakers.
- Sample messages in the examples are not reviewed translations.

## Transliteration

- Exact match on the project's own test set is about 97 % for both schemes. That is a development
  number, not a quality claim.
- No dictionary, spelling correction or word suggestions: the output follows the keys typed.
- Wijesekara and Tamil99 keyboard layouts are not supported.
- On Android keyboards that send composition events (such as Gboard), typed Latin passes through
  unconverted.
- Undo (Ctrl/Cmd+Z) does not step back through converted words.

## Formatting

- Output comes from the runtime's `Intl` and CLDR data, so it can differ between Node versions and
  browsers. Recorded output is in [Formatting](./guide/formatting.md).
- `en-LK` numeric dates are month-first (CLDR has no `en-LK` data) and `ta-LK` numbers use lakh
  grouping.
- Formatting only: do money arithmetic with integer cents or a decimal library. There is no
  amount-in-words or cheque wording.

## Unicode

- Without `Intl.Segmenter`, grapheme counting uses a simpler fallback; see
  [Unicode](./guide/unicode.md#fallback-without-intl-segmenter).
- Normalisation fixes known Sinhala sequence problems but does not convert legacy (non-Unicode)
  fonts such as FM Abhaya.

## Out of scope for v1

- Translation, message formats and locale routing (use i18next or next-intl).
- Machine translation or any AI features.
- Sinhala and Tamil calendars, holidays, NIC or phone number validation.
- The Next.js Pages Router.

The full list and open decisions are in the
[scope document](https://github.com/dinithrathnayaka23/LankaDev/blob/main/docs/SCOPE.md).
