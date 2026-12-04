# @lankadev/react

React provider, hooks and language switcher for English (`en-LK`), Sinhala (`si-LK`) and Tamil
(`ta-LK`) apps. Works with React 18.3 and 19, server rendering and React Server Components (every
file is marked `"use client"`).

No translation engine is included: use i18next, next-intl or similar for messages. LankaDev holds
the active locale and formats LKR, numbers and dates for it.

> **Status:** pre-release.

## Install

```sh
npm install @lankadev/react @lankadev/core
```

## Quick start

```tsx
import { createLankaConfig } from "@lankadev/core";
import { LankaProvider, LanguageSwitcher, useLanka } from "@lankadev/react";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

function Price({ amount }: { amount: number }) {
  const { formatLKR } = useLanka();
  return <span>{formatLKR(amount)}</span>;
}

export function App() {
  return (
    <LankaProvider config={config}>
      <LanguageSwitcher />
      <Price amount={12500.5} />
    </LankaProvider>
  );
}
```

## Controlled or uncontrolled

**Uncontrolled** (default): the provider keeps the locale in state. `initialLocale` sets the first
value (default `config.defaultLocale`); use the same value on the server and the client.

**Controlled:** pass `locale`. The provider never changes it; `setLocale` only calls
`onLocaleChange`, and you update the prop. Use this when the locale lives in the URL, i18next or
your own state.

```tsx
const [locale, setLocale] = useState<"en-LK" | "si-LK" | "ta-LK">("si-LK");

<LankaProvider config={config} locale={locale} onLocaleChange={setLocale}>
  <App />
</LankaProvider>;
```

Pick one mode for the provider's lifetime; switching logs a development warning.

The provider never reads `window`, storage, cookies or `navigator.language`. To remember the
choice, save it in `onLocaleChange` (cookie, `localStorage`, URL or user profile) and pass it back
as `initialLocale` or `locale`.

## API

### `<LankaProvider>`

| Prop             | Type                | Default                |                                                  |
| ---------------- | ------------------- | ---------------------- | ------------------------------------------------ |
| `config`         | `LankaConfig<L>`    | required               | From `createLankaConfig`                         |
| `locale`         | `L`                 | —                      | Controlled mode                                  |
| `onLocaleChange` | `(next: L) => void` | —                      | Called when `setLocale` picks a different locale |
| `initialLocale`  | `L`                 | `config.defaultLocale` | Uncontrolled mode                                |
| `syncHtmlLang`   | `boolean`           | `true`                 | Sets `<html lang>` after mount and on change     |

`setLocale` ignores locales not in `config.locales` and warns in development. A `locale` or
`initialLocale` prop that is not configured falls back to `config.fallbackLocale` or
`config.defaultLocale`, with a warning.

### `useLanka<L>()`

Returns `{ locale, setLocale, config, info, formatLKR, formatNumber, formatDate, formatRelativeTime }`.
The formatters are the `@lankadev/core/formatting` functions with `locale` already filled in. The
value is memoised: it only changes when the locale or config changes.

Throws `LankaProviderMissingError` outside a provider (so do the other hooks).

### `useLocale()`

Returns the active locale only.

### `useLanguageSwitcher()`

Headless switcher. Returns `{ locale, options, setLocale, getSelectProps }`. Each option is
`{ value, label, lang }`, with the label in its own script (`English`, `සිංහල`, `தமிழ்`).

```tsx
function Switcher() {
  const { options, getSelectProps } = useLanguageSwitcher();
  return (
    <label>
      Language
      <select {...getSelectProps({ className: "select" })}>
        {options.map((o) => (
          <option key={o.value} value={o.value} lang={o.lang}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
```

### `<LanguageSwitcher>`

Unstyled `<label>` + native `<select>`. Props: `label` (default `"Language"`, also the accessible
name) and `className` (on the wrapping `<div>`). Each `<option>` has a `lang` attribute so screen
readers read it in the right voice.

## License

MIT
