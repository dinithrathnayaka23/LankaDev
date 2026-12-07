# @lankadev/next

Next.js App Router helpers for English (`en-LK`), Sinhala (`si-LK`) and Tamil (`ta-LK`) apps:
server-side locale detection, locale-aware paths and a client provider that keeps the server and
client render the same.

No routing or translation is included: use next-intl (or your own routing) for that. The guide
[docs/guides/nextjs-app-router.md](../../docs/guides/nextjs-app-router.md) shows the full setup,
and [examples/next-app-router](../../examples/next-app-router) is a working app.

> **Status:** pre-release.

## Install

```sh
npm install @lankadev/next @lankadev/react @lankadev/core
```

Peer dependencies: `next` (^15.0.0 || ^16.0.0), `react` (^18.3.0 || ^19.0.0), `react-dom` (^18.3.0 || ^19.0.0).

## Two entry points

| Import                  | Use in                                                | Contents                                                                               |
| ----------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `@lankadev/next/server` | Server Components, route handlers, middleware / proxy | `getLocaleFromRequest`, `LANKA_LOCALE_COOKIE`, `localizePathname`, `getPathnameLocale` |
| `@lankadev/next/client` | Client Components and layouts (marked `"use client"`) | `LankaNextProvider`, plus the same cookie name and path helpers                        |

The server entry never imports React or client code, so it is safe in middleware.

## `LankaNextProvider`

`LankaProvider` in controlled mode. The locale comes from the route, so there is no hydration
mismatch. When the user picks a locale (for example in `LanguageSwitcher`), it saves the choice
in the `LANKA_LOCALE` cookie and calls `router.replace` with the same path for the new locale,
keeping the query and hash.

```tsx
// app/[locale]/layout.tsx
import { LankaNextProvider } from "@lankadev/next/client";
import { LanguageSwitcher } from "@lankadev/react";

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params; // validate it against your config first
  return (
    <html lang={locale}>
      <body>
        <LankaNextProvider
          config={lankaConfig}
          locale={locale}
          localePrefix="as-needed"
          prefixes={{ "si-LK": "/si", "ta-LK": "/ta" }}
        >
          <LanguageSwitcher />
          {children}
        </LankaNextProvider>
      </body>
    </html>
  );
}
```

| Prop             | Default             | Meaning                                                                                          |
| ---------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| `config`         | (required)          | Result of `createLankaConfig`.                                                                   |
| `locale`         | (required)          | Active locale from the route.                                                                    |
| `localePrefix`   | `"always"`          | `"always"`, `"as-needed"` (no prefix for `defaultLocale`) or `"never"` (refresh, no URL change). |
| `prefixes`       | `/${locale}`        | URL prefix per locale, such as `{ "si-LK": "/si" }`.                                             |
| `cookieName`     | `"LANKA_LOCALE"`    | Cookie that saves the choice. `false` writes none.                                               |
| `cookieMaxAge`   | one year            | Cookie lifetime in seconds.                                                                      |
| `onLocaleChange` | built-in navigation | Replaces the navigation, for example with next-intl's `router.replace(pathname, { locale })`.    |
| `syncHtmlLang`   | `true`              | Set `<html lang>` after mount and on change.                                                     |

Use the same `localePrefix` and `prefixes` as your routing (next-intl's `defineRouting`).

## `getLocaleFromRequest`

Picks a locale where the URL has none: the saved cookie, then `Accept-Language`, then
`config.fallbackLocale`. Accepts `NextRequest`, `Request` or the `next/headers` values. Never
throws.

```ts
// app/api/greeting/route.ts
import { getLocaleFromRequest } from "@lankadev/next/server";

export function GET(request: NextRequest) {
  const locale = getLocaleFromRequest(lankaConfig, request);
  // …
}
```

Options: `cookieName` (default `"LANKA_LOCALE"`).

## Path helpers

```ts
const options = {
  localePrefix: "as-needed",
  prefixes: { "si-LK": "/si", "ta-LK": "/ta" },
} as const;

localizePathname(lankaConfig, "/si/demo", "ta-LK", options); // "/ta/demo"
localizePathname(lankaConfig, "/si/demo", "en-LK", options); // "/demo"
getPathnameLocale(lankaConfig, "/ta/demo", options); // "ta-LK"
```

`localizePathname` throws a `RangeError` for a locale that is not in `config.locales`.

## With next-intl

Set next-intl's cookie name to `LANKA_LOCALE_COOKIE`, so both libraries read and write one cookie:

```ts
defineRouting({
  locales: lankaConfig.locales,
  defaultLocale: lankaConfig.defaultLocale,
  localePrefix: { mode: "as-needed", prefixes: { "si-LK": "/si", "ta-LK": "/ta" } },
  localeCookie: { name: LANKA_LOCALE_COOKIE },
});
```

There is no LankaDev middleware: next-intl's middleware already handles prefixes, redirects and
detection (ADR-0002).

## License

MIT
