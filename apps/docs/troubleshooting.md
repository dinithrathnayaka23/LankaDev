# Troubleshooting

## `LankaProviderMissingError: useLanka() must be used inside <LankaProvider>`

A component called `useLanka`, `useLocale`, `useLanguageSwitcher` or rendered `LanguageSwitcher`
outside the provider. Move `LankaProvider` (or `LankaNextProvider` in Next.js) above it. In Next.js,
the provider goes in `app/[locale]/layout.tsx`.

## Hydration mismatch in Next.js

The server and the browser rendered different text. Usually one of these:

- **The locale differs.** Pass the route locale to `LankaNextProvider`, and render `<html lang>` on
  the server. Never pick the locale from `navigator.language`, `window` or cookies during render.
- **The time differs.** `formatDate(new Date())` or `formatRelativeTime` in a component rendered on
  both sides can cross a second or a day. Use a fixed value, or format in an effect.
- **`Intl` data differs.** Node and the browser can have different CLDR versions, so a formatted
  value can differ by a space or a symbol. Format on one side only: in a Server Component, or in a
  Client Component after mount. Recorded differences are in [Formatting](./guide/formatting.md).

The [Next.js guide](./guide/nextjs.md#server-and-client-boundary-rules) lists the rules.

## Typing stays Latin in `TransliterationInput`

- **The scheme is still loading.** Each scheme is a separate chunk loaded on first use. Call
  `preloadTransliteration("singlish-v1")` when the page opens.
- **Conversion is off.** With `toggleKey`, the key turns conversion off and on. Check `enabled`.
- **The keyboard sends composition events.** Android keyboards such as Gboard send Latin words as
  IME composition, which passes through on purpose. Use `pasteMode="transliterate"` or a native
  Sinhala or Tamil keyboard there.
- **The text is between backticks.** Backticks keep text Latin.

## Sinhala or Tamil shows as boxes, or the line spacing looks cramped

The device has no font for the script, or the CSS does not reach the text. Import
`@lankadev/react/styles.css`, make sure the element (or `<html>`) has `lang="si"` or `lang="ta"`,
and load Noto Sans Sinhala and Noto Sans Tamil. See [Typography](./guide/typography.md).

## A `ta-LK` number shows `12,34,567`

That is CLDR's Indian-style (lakh) grouping for `ta-LK`. Whether Sri Lankan Tamil users expect it is
an open question. To force Western grouping, format with `en-LK` for numbers only. See
[Formatting](./guide/formatting.md).

## An `en-LK` date is month-first

CLDR has no `en-LK` date data, so it falls back to `en` (month-first numeric dates). Use
`dateStyle: "long"` or `"full"` for unambiguous dates. See [Formatting](./guide/formatting.md).

## `RangeError: Unknown transliteration scheme`

The scheme name is wrong. The schemes are `"singlish-v1"` and `"tanglish-v1"`.

## Jest and other CommonJS tools

The CommonJS build of `@lankadev/react` loads scheme data with a lazy `require()` instead of
`import()`, so Jest works without `--experimental-vm-modules`.
