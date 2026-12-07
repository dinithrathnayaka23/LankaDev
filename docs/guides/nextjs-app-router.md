# LankaDev with the Next.js App Router and next-intl

This guide sets up a Next.js 16 App Router app with English, Sinhala and Tamil routes. next-intl
owns routing and messages; LankaDev holds the locale in React, formats LKR, numbers and dates,
handles Sinhala and Tamil text and provides a language switcher and a Singlish/Tanglish input.

A complete version is in [examples/next-app-router](../../examples/next-app-router). Its
Playwright suite checks every route for console errors and hydration warnings.

> **Status:** the LankaDev packages are pre-release and not yet on npm. Until they are, run the
> example inside this repository (see its README).

## 1. Install

```sh
npx create-next-app@latest my-app --ts --app --no-src-dir
cd my-app
npm install @lankadev/core @lankadev/react @lankadev/next @lankadev/unicode next-intl
```

## 2. One locale list

`lanka.ts`:

```ts
import { createLankaConfig } from "@lankadev/core";

export const lankaConfig = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

/** Short URL prefixes: `/` for English, `/si` and `/ta`. */
export const localePrefixes = { "si-LK": "/si", "ta-LK": "/ta" } as const;
```

## 3. next-intl routing, request config and proxy

`i18n/routing.ts`:

```ts
import { LANKA_LOCALE_COOKIE } from "@lankadev/next/server";
import { defineRouting } from "next-intl/routing";
import { lankaConfig, localePrefixes } from "../lanka";

export const routing = defineRouting({
  locales: lankaConfig.locales,
  defaultLocale: lankaConfig.defaultLocale,
  localePrefix: { mode: "as-needed", prefixes: localePrefixes },
  localeCookie: { name: LANKA_LOCALE_COOKIE }, // one cookie for both libraries
});
```

`i18n/navigation.ts`:

```ts
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link } = createNavigation(routing);
```

`i18n/request.ts` (uses `next/root-params`, Next.js 16.3 or later):

```ts
import { hasLocale, type Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: override }) => {
  const requested = override ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, requested)) notFound();
  const messages = (await import(`../messages/${requested}.json`)) as { default: Messages };
  return { locale: requested, messages: messages.default };
});
```

`proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts`; on Next.js 15 use `middleware.ts`):

```ts
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = { matcher: "/((?!api|_next|_vercel|.*\\..*).*)" };
```

`next.config.ts`:

```ts
import createNextIntlPlugin from "next-intl/plugin";

export default createNextIntlPlugin("./i18n/request.ts")({});
```

Put messages in `messages/en-LK.json`, `messages/si-LK.json` and `messages/ta-LK.json`.

## 4. The locale layout

`app/[locale]/layout.tsx` is the root layout. It sets `<html lang>` on the server and wraps the
app in next-intl's provider and `LankaNextProvider`.

```tsx
import { LankaNextProvider } from "@lankadev/next/client";
import { LanguageSwitcher } from "@lankadev/react";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import { notFound } from "next/navigation";
import { routing } from "../../i18n/routing";
import { lankaConfig, localePrefixes } from "../../lanka";

const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], variable: "--font-sinhala" });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return (
    <html lang={locale} className={`${sinhala.variable} ${tamil.variable}`}>
      <body>
        <NextIntlClientProvider>
          <LankaNextProvider
            config={lankaConfig}
            locale={locale}
            localePrefix="as-needed"
            prefixes={localePrefixes}
          >
            <LanguageSwitcher />
            {children}
          </LankaNextProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

`next/font` downloads the Noto fonts at build time and serves them from your app; LankaDev ships
no fonts. Use the variables in CSS, for example
`:lang(si) { font-family: var(--font-sinhala), sans-serif; }`.

Picking a language in `LanguageSwitcher` saves it in the `LANKA_LOCALE` cookie and replaces the
URL (`/demo` to `/si/demo`), keeping the query and hash. `prefixes` and `localePrefix` must match
the routing in step 3.

## 5. Pages

Server Components format with the route locale. No hook is needed, and nothing about formatting
is sent to the browser:

```tsx
import { formatLKR } from "@lankadev/core/formatting";
import { getLocale, getTranslations } from "next-intl/server";

export default async function PricePage() {
  const locale = await getLocale();
  const t = await getTranslations("Price");
  return (
    <p>
      {t("label")}: {formatLKR(12500.5, { locale })}
    </p>
  );
}
```

Client Components use the hooks, because `LankaNextProvider` is above them:

```tsx
"use client";
import { TransliterationInput, useLanka } from "@lankadev/react";
```

## Server and client boundary rules

1. **Import by place.** `@lankadev/core` and `@lankadev/unicode` work everywhere.
   `@lankadev/next/server` works in Server Components, route handlers and the proxy.
   `@lankadev/react` and `@lankadev/next/client` are marked `"use client"`: render their
   components from a Server Component, but call their hooks only in Client Components.
2. **The server decides the locale.** Read it from the route (`params.locale`, `getLocale()`), pass
   it to `LankaNextProvider`, and render `<html lang>` on the server. The client never guesses.
3. **Never read `window`, `navigator.language` or cookies during render.** The server cannot see
   them, so the first client render would differ: a hydration mismatch. LankaDev itself reads none
   of them.
4. **Keep server output stable.** A Server Component that formats `new Date()` freezes the time of
   the build on a static page. Use a fixed value, make the route dynamic, or format in a Client
   Component after mount.
5. **Pass data, not functions.** Props from a Server Component to a Client Component must be
   serializable: pass the locale string, not `formatLKR` bound to it.
6. **Where the URL has no locale** (route handlers, server actions), call
   `getLocaleFromRequest(lankaConfig, request)` and pass the result on, for example to
   `getTranslations({ locale, namespace })`.

## Where to keep the choice: URL, cookie or profile

| Option                       | How                                                                                          | Good                                                                              | Costs                                                                                            |
| ---------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **URL prefix** (recommended) | `/si/…`, `/ta/…`; `localePrefix: "as-needed"`                                                | Shareable links, static rendering per locale, search engines index every language | Every link must be locale-aware (next-intl's `Link`)                                             |
| **Cookie**                   | `LANKA_LOCALE`, written by `LankaNextProvider`, read by next-intl and `getLocaleFromRequest` | Remembers the choice on the next visit to `/`; works with URL prefixes            | Per browser; alone (`localePrefix: "never"`) it makes every page dynamic and links not shareable |
| **User profile**             | Store the locale on the account; redirect after sign-in, or pass it as `onLocaleChange`      | Follows the user across devices                                                   | Needs sign-in and a database write; still needs the URL or a cookie for signed-out visitors      |

A common setup combines all three: the URL is the source of truth, the cookie remembers the last
choice, and signed-in users also save it to their profile in `onLocaleChange`. A function cannot
be passed from a Server Component, so wrap the provider in your own Client Component and render
that from the layout:

```tsx
"use client";
import type { AppLocale } from "../lanka";
import { LankaNextProvider } from "@lankadev/next/client";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "../i18n/navigation"; // add both to createNavigation's exports
import { lankaConfig, localePrefixes } from "../lanka";
import { saveProfileLocale } from "./actions"; // your server action

export function AppLankaProvider({ locale, children }: { locale: AppLocale; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <LankaNextProvider
      config={lankaConfig}
      locale={locale}
      localePrefix="as-needed"
      prefixes={localePrefixes}
      onLocaleChange={(next) => {
        void saveProfileLocale(next);
        router.replace(pathname, { locale: next });
      }}
    >
      {children}
    </LankaNextProvider>
  );
}
```

With `onLocaleChange` the cookie is still written; only the navigation is yours.

## Checking for hydration warnings

Run the production build and open each route with the browser console open: React reports
hydration mismatches there. The example automates this with Playwright: its `page` fixture fails a
test on any `console.error` or hydration warning.
