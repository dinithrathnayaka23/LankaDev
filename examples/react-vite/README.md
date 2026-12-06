# LankaDev + Vite + React + i18next

A tri-lingual (English, Sinhala, Tamil) React app. i18next translates the messages. LankaDev holds
the locale, formats values, handles Unicode text and converts Singlish/Tanglish typing.

Step-by-step setup: [docs/guides/i18next.md](../../docs/guides/i18next.md).

## Run

From the repository root:

```sh
pnpm install
pnpm --filter @lankadev/example-react-vite... build   # builds the LankaDev packages and the app
pnpm --filter @lankadev/example-react-vite dev
```

Other scripts: `test` (smoke test), `typecheck`, `build`, `preview`.

## Pages

| Page            | Shows                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------- |
| Home            | Messages from i18next and the active locale from `useLanka`                                 |
| Formatting      | `formatLKR`, `formatNumber`, `formatDate`, `formatRelativeTime` for the active locale       |
| Unicode         | `detectScript`, grapheme length vs `string.length`, `truncate`, `toSearchKey`               |
| Transliteration | `TransliterationInput` as a textarea, Singlish or Tanglish, `Ctrl+Space` turns it on or off |

## How it fits together

| File                                                   | Role                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------- |
| [src/lanka.ts](src/lanka.ts)                           | `createLankaConfig`: the one list of locales                  |
| [src/i18n.ts](src/i18n.ts)                             | i18next set up from that config, with bundled messages        |
| [src/LankaI18nProvider.tsx](src/LankaI18nProvider.tsx) | `LankaProvider` in controlled mode, following `i18n.language` |
| [src/locales](src/locales)                             | `common.json` per locale                                      |
| [src/i18next.d.ts](src/i18next.d.ts)                   | Type-checked translation keys                                 |

The Sinhala and Tamil messages are samples written for this demo and have not been reviewed by
native speakers.
