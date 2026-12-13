# Quick start

LankaDev adds Sri Lankan language support to a React app: the active locale (`en-LK`, `si-LK`,
`ta-LK`), LKR and date formatting, Sinhala and Tamil text helpers and a Singlish/Tanglish input.
It does not translate your messages: keep using i18next, next-intl or similar for that.

::: warning Pre-release
The packages are not on npm yet. Until they are, try the
[examples](https://github.com/dinithrathnayaka23/LankaDev/tree/main/examples) inside the repository
or the [playground](/playground).
:::

## Packages

| Package                     | What it does                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `@lankadev/core`            | Locale config and fallback; `@lankadev/core/formatting` for LKR, numbers and dates |
| `@lankadev/unicode`         | Script detection, normalisation, graphemes, search keys                            |
| `@lankadev/transliteration` | Singlish and Tanglish engines (pure functions)                                     |
| `@lankadev/react`           | Provider, hooks, language switcher, `TransliterationInput`, `styles.css`           |
| `@lankadev/next`            | Next.js App Router server and client helpers                                       |

## 1. Install

```sh
npm install @lankadev/core @lankadev/react
```

`@lankadev/react` needs React 18.3 or 19.

## 2. Configure the locales

```ts
// lanka.ts
import { createLankaConfig } from "@lankadev/core";

export const lankaConfig = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});
```

## 3. Add the provider and a switcher

```tsx
import { LankaProvider, LanguageSwitcher, useLanka } from "@lankadev/react";
import "@lankadev/react/styles.css"; // optional Sinhala/Tamil font stacks and line heights
import { lankaConfig } from "./lanka";

function Price() {
  const { formatLKR } = useLanka();
  return <p>{formatLKR(12500.5)}</p>;
}

export function App() {
  return (
    <LankaProvider config={lankaConfig}>
      <LanguageSwitcher />
      <Price />
    </LankaProvider>
  );
}
```

The switcher lists English, සිංහල and தமிழ். Picking one re-renders `Price` in that locale and sets
`<html lang>`.

## 4. Let people type Sinhala or Tamil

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

Typing `amma` gives `අම්ම`. Use `scheme="tanglish-v1"` for Tamil.

## Next steps

- Using i18next? Follow [i18next (Vite)](./i18next.md).
- Using Next.js? Follow [Next.js + next-intl](./nextjs.md).
- All provider props and hooks: [React](./react.md).
- Fonts and line heights: [Typography](./typography.md).
