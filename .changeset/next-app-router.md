---
"@lankadev/next": minor
---

Add the App Router API. `@lankadev/next/server`: `getLocaleFromRequest` (saved cookie, then `Accept-Language`, then the fallback locale), `LANKA_LOCALE_COOKIE`, and the pure path helpers `localizePathname` and `getPathnameLocale`. `@lankadev/next/client`: `LankaNextProvider`, a controlled `LankaProvider` that saves the choice in a cookie and replaces the URL with the same path for the new locale (`always`, `as-needed` or `never` prefixes, custom prefixes such as `/si`). The server entry never imports React or client code.
