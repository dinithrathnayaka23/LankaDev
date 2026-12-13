# FAQ

## Is LankaDev a translation library?

No. It holds the active locale and formats values, handles Sinhala and Tamil text and converts
typing. Translate your messages with i18next, next-intl, react-intl or similar; the guides show
[i18next](./guide/i18next.md) and [next-intl](./guide/nextjs.md).

## Why `en-LK`, `si-LK` and `ta-LK` and not `en`, `si`, `ta`?

The region picks Sri Lankan conventions: LKR, the `Asia/Colombo` time zone and Sri Lankan Tamil
rather than Indian Tamil. `resolveLocale` still accepts `si`, `ta`, `en-US` and similar and maps
them to the configured locales.

## Does it work without React?

Yes. `@lankadev/core`, `@lankadev/unicode` and `@lankadev/transliteration` have no dependencies and
no DOM access. They run in Node, Deno, Bun, workers and browsers.

## Does it send data anywhere?

No. There are no network calls and no telemetry. The transliteration tables ship inside the
package.

## Which Singlish convention does it follow?

The common one most people already type: inherent `a`, `aa` = ා, `th` = ත, `t` = ට, `d` = ද,
`D` = ඩ. The table was written for this project; see [Singlish v1](./reference/singlish-v1.md).

## Can I add my own scheme?

Not in v1. Schemes are versioned data inside the package, so their output never changes. Open an
issue with the mapping you need.

## Does `TransliterationInput` break Sinhala or Tamil keyboards?

No. Input from a native keyboard (IME composition) passes through unchanged. Only Latin letters
typed directly are converted.

## Which versions are supported?

Node.js 22, 24 and 26; React 18.3 and 19; Next.js 15 and 16 (App Router); the last two versions of
Chrome, Edge, Firefox and Safari, and iOS Safari 16 or later.

## Why does `string.length` differ from what I see?

JavaScript counts UTF-16 code units. `ශ්‍රී` is five code units but one character. Use
`graphemeLength` and `truncate` from `@lankadev/unicode`; see [Unicode](./guide/unicode.md).
