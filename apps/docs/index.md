---
layout: home

hero:
  name: LankaDev
  text: Sinhala, Tamil and English for React and Next.js
  tagline: Locales, LKR formatting, Unicode helpers and Singlish/Tanglish typing. Works with the i18n library you already use.
  actions:
    - theme: brand
      text: Quick start
      link: /guide/quick-start
    - theme: alt
      text: Try the playground
      link: /playground
    - theme: alt
      text: API reference
      link: /api/

features:
  - title: Locales and fallback
    details: "`en-LK`, `si-LK` and `ta-LK` with a validated config, Accept-Language parsing and a predictable fallback."
    link: /guide/quick-start
  - title: LKR, numbers and dates
    details: "`formatLKR`, `formatNumber`, `formatDate` and `formatRelativeTime` over `Intl`, with each runtime's output documented."
    link: /guide/formatting
  - title: Sinhala and Tamil text
    details: Script detection, normalisation, grapheme-safe length and truncation, and search keys.
    link: /guide/unicode
  - title: Singlish and Tanglish input
    details: "A controlled `<input>`/`<textarea>` that converts as you type, keeps the caret in place and leaves native keyboards alone."
    link: /guide/transliteration
  - title: React and Next.js
    details: A provider, hooks and a language switcher; server and client helpers for the App Router with no hydration warnings.
    link: /guide/react
  - title: Small and local
    details: No translation engine, no network calls, no telemetry. Framework-agnostic packages with zero runtime dependencies.
    link: /limitations
---
