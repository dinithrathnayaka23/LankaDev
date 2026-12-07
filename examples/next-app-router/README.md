# LankaDev + Next.js App Router + next-intl

A tri-lingual (English, Sinhala, Tamil) Next.js 16 app. next-intl handles routing and messages.
LankaDev holds the locale, formats values on the server, handles Unicode text and converts
Singlish/Tanglish typing.

Step-by-step setup and the server/client rules:
[docs/guides/nextjs-app-router.md](../../docs/guides/nextjs-app-router.md).

## Run

From the repository root:

```sh
pnpm install
pnpm --filter @lankadev/example-next-app-router... build   # builds the LankaDev packages and the app
pnpm --filter @lankadev/example-next-app-router start      # http://localhost:3000
```

For development, `pnpm --filter @lankadev/example-next-app-router dev`. The build downloads the
Noto Sans Sinhala and Noto Sans Tamil fonts through `next/font/google`, so it needs network access.

## Routes

English has no prefix; Sinhala and Tamil use `/si` and `/ta`.

| Route              | Shows                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `/`                | Messages from next-intl and the locale name from `@lankadev/core`                         |
| `/demo/formatting` | `formatLKR`, `formatNumber`, `formatDate`, `formatRelativeTime`, rendered on the server   |
| `/demo/unicode`    | `detectScript`, grapheme length, `truncate`, `toSearchKey`, normalisation: on the server  |
| `/demo/input`      | `TransliterationInput` in a Client Component                                              |
| `/api/greeting`    | Route handler: `getLocaleFromRequest` picks the locale from the cookie or Accept-Language |

## How it fits together

| File                                                             | Role                                                                   |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [lanka.ts](lanka.ts)                                             | `createLankaConfig` and the URL prefixes: the one list of locales      |
| [i18n/routing.ts](i18n/routing.ts)                               | next-intl routing from that config, sharing the `LANKA_LOCALE` cookie  |
| [i18n/request.ts](i18n/request.ts)                               | Messages for the `[locale]` root param (`next/root-params`)            |
| [proxy.ts](proxy.ts)                                             | next-intl's middleware: prefixes, redirects, detection                 |
| [app/[locale]/layout.tsx](app/[locale]/layout.tsx)               | `<html lang>`, fonts, `NextIntlClientProvider` and `LankaNextProvider` |
| [components/HydrationMarker.tsx](components/HydrationMarker.tsx) | Marks the page once hydrated, for the end-to-end tests                 |
| [messages](messages)                                             | One JSON file per locale                                               |

## End-to-end tests

Playwright runs against the production build in Chromium, Firefox, WebKit and two mobile
viewports (Pixel 7, iPhone 15):

```sh
pnpm --filter @lankadev/example-next-app-router exec playwright install chromium firefox webkit
pnpm --filter @lankadev/example-next-app-router test:e2e
```

Every page load fails the test on a console error, a hydration warning or an uncaught exception.
The suite covers every route in every locale, switching locale (URL, `<html lang>`, text and the
saved cookie), Singlish and Tanglish typing, and the route handler.

The Sinhala and Tamil messages are samples written for this demo and have not been reviewed by
native speakers.
