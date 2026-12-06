# LankaDev with i18next: 5-minute quick start

This guide takes a new Vite + React app to a Sinhala, Tamil and English UI. i18next translates your
messages; LankaDev holds the locale, formats LKR, numbers and dates, sets `<html lang>`, and
provides a language switcher and a Singlish/Tanglish input.

A complete version is in [examples/react-vite](../../examples/react-vite).

> **Status:** the LankaDev packages are pre-release and not yet on npm. Until they are, run the
> example inside this repository (`pnpm install`, then `pnpm --filter @lankadev/example-react-vite dev`).

## 1. Create the app and install

```sh
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm install @lankadev/core @lankadev/react i18next react-i18next
```

## 2. Configure the locales

`src/lanka.ts`:

```ts
import { createLankaConfig } from "@lankadev/core";

export const lankaConfig = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});
```

## 3. Add messages

One JSON file per locale, with the same keys.

`src/locales/en-LK/common.json`:

```json
{ "title": "Welcome", "price": "Price" }
```

`src/locales/si-LK/common.json`:

```json
{ "title": "ආයුබෝවන්", "price": "මිල" }
```

`src/locales/ta-LK/common.json`:

```json
{ "title": "வணக்கம்", "price": "விலை" }
```

If TypeScript rejects the JSON imports below, add `"resolveJsonModule": true` to the
`compilerOptions` of `tsconfig.app.json`.

## 4. Set up i18next

`src/i18n.ts`:

```ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { lankaConfig } from "./lanka";
import enLK from "./locales/en-LK/common.json";
import siLK from "./locales/si-LK/common.json";
import taLK from "./locales/ta-LK/common.json";

void i18n.use(initReactI18next).init({
  resources: {
    "en-LK": { common: enLK },
    "si-LK": { common: siLK },
    "ta-LK": { common: taLK },
  },
  lng: lankaConfig.defaultLocale,
  supportedLngs: [...lankaConfig.locales],
  fallbackLng: lankaConfig.fallbackLocale,
  load: "currentOnly", // look up "si-LK" only, not "si" as well
  defaultNS: "common",
  interpolation: { escapeValue: false }, // React escapes output already
});

export default i18n;
```

The LankaDev locale codes (`en-LK`, `si-LK`, `ta-LK`) are used as i18next language codes as they are.

## 5. Connect LankaDev to i18next

i18next owns the language. `LankaProvider` runs in controlled mode and follows it. When the user
picks a language in `LanguageSwitcher`, LankaDev calls `i18n.changeLanguage`.

`src/LankaI18nProvider.tsx`:

```tsx
import { isConfiguredLocale } from "@lankadev/core";
import { LankaProvider } from "@lankadev/react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { lankaConfig } from "./lanka";

export function LankaI18nProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation(); // re-renders when the language changes
  const language = i18n.resolvedLanguage ?? i18n.language;
  const locale = isConfiguredLocale(lankaConfig, language) ? language : lankaConfig.fallbackLocale;
  return (
    <LankaProvider
      config={lankaConfig}
      locale={locale}
      onLocaleChange={(next) => {
        void i18n.changeLanguage(next);
      }}
    >
      {children}
    </LankaProvider>
  );
}
```

## 6. Use it

`src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./i18n";
import { LankaI18nProvider } from "./LankaI18nProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LankaI18nProvider>
      <App />
    </LankaI18nProvider>
  </StrictMode>,
);
```

`src/App.tsx`:

```tsx
import { LanguageSwitcher, useLanka } from "@lankadev/react";
import { useTranslation } from "react-i18next";

export default function App() {
  const { t } = useTranslation();
  const { formatLKR } = useLanka();
  return (
    <main>
      <LanguageSwitcher />
      <h1>{t("title")}</h1>
      <p>
        {t("price")}: {formatLKR(12500.5)}
      </p>
    </main>
  );
}
```

Run `npm run dev`. The switcher shows English, සිංහල and தமிழ். Picking one changes the
messages, the price format and `<html lang>`.

## 7. Optional: Singlish and Tanglish typing

```tsx
import { TransliterationInput } from "@lankadev/react";
import { useState } from "react";

function NameField() {
  const [name, setName] = useState("");
  return (
    <label>
      Name
      <TransliterationInput scheme="singlish-v1" value={name} onChange={setName} />
    </label>
  );
}
```

Typing `amma` shows `අම්ම`. Use `scheme="tanglish-v1"` for Tamil.

## Notes

- **Fallback:** a missing Sinhala or Tamil message falls back to `lankaConfig.fallbackLocale`
  (`en-LK` here) through i18next's `fallbackLng`. No extra helper is needed.
- **Saving the choice:** neither LankaDev nor this setup stores the language. Add
  `i18next-browser-languagedetector` if you want it remembered.
- **Type-safe keys:** declare `CustomTypeOptions` for i18next, as in
  [the example's `i18next.d.ts`](../../examples/react-vite/src/i18next.d.ts).
- **Fonts:** most systems ship Sinhala and Tamil fonts. For a consistent look, load
  Noto Sans Sinhala and Noto Sans Tamil.
