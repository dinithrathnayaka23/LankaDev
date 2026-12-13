# @lankadev/react

React provider, hooks, language switcher and transliteration input for English (`en-LK`), Sinhala (`si-LK`) and Tamil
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

## Transliteration input

`<TransliterationInput>` is a controlled `<input>` (or `<textarea>`) that converts Singlish to
Sinhala or Tanglish to Tamil as you type. It needs no provider.

```tsx
import { TransliterationInput } from "@lankadev/react";

function Name() {
  const [name, setName] = useState("");
  return (
    <label>
      Name
      <TransliterationInput scheme="singlish-v1" value={name} onChange={setName} />
    </label>
  );
}
```

Typing rules:

- Latin letters convert the word at the caret as you type: `a`, `am`, `amm`, `amma` show
  `අ`, `අම්`, `අම්ම්`, `අම්ම`. The caret stays after the word, also in the middle of the text.
- A space, punctuation, digit, Enter, click, arrow key or leaving the field commits the word.
- **Backspace** inside the word removes its last Latin letter. **Escape** turns the word back into
  Latin. Outside a word both keys work as usual.
- Native Sinhala/Tamil keyboards and IME composition pass straight through.
- Paste inserts text as-is; `pasteMode="transliterate"` converts it (text in backticks stays
  Latin).

| Prop        | Default    | Meaning                                                               |
| ----------- | ---------- | --------------------------------------------------------------------- |
| `scheme`    | (required) | `"singlish-v1"` or `"tanglish-v1"` (see `@lankadev/transliteration`). |
| `value`     | (required) | The text.                                                             |
| `onChange`  | (required) | Called with the new text (a string, not an event).                    |
| `enabled`   | `true`     | `false` makes it a plain input.                                       |
| `pasteMode` | `"raw"`    | `"transliterate"` converts pasted Latin text.                         |
| `toggleKey` | none       | Hotkey that turns conversion on and off, e.g. `"Ctrl+Space"`.         |
| `as`        | `"input"`  | `"textarea"` for multi-line text.                                     |

All other `<input>` props are passed through. `lang` is set from the scheme (`si` or `ta`), and
`autoCorrect`, `autoCapitalize` and `spellCheck` are off; your props override them. The ref
points at the field.

### Loading

Each scheme's engine is loaded with a dynamic `import()` on first use, so your bundle only gets
the languages you use. Until it arrives, typed letters stay Latin
and the word converts on the next key. To avoid that, load it early:

```ts
import { preloadTransliteration } from "@lankadev/react";
void preloadTransliteration("singlish-v1");
```

### `useTransliteration(options)`

The hook behind the component, for your own markup. Takes `scheme`, `value`, `onChange`,
`enabled`, `pasteMode` and `toggleKey`, and returns:

| Field        | Meaning                                                            |
| ------------ | ------------------------------------------------------------------ |
| `ref`        | Attach to the `<input>` or `<textarea>` (typed keys arrive on it). |
| `inputProps` | Spread on the field: `value`, `lang` and the event handlers.       |
| `pendingRaw` | Latin text of the word being typed, for a hint (`""` when none).   |
| `enabled`    | Whether conversion is on; change it with `setEnabled`.             |
| `ready`      | Whether the scheme's engine has loaded.                            |

```tsx
const { ref, inputProps, pendingRaw } = useTransliteration<HTMLTextAreaElement>({
  scheme: "tanglish-v1",
  value,
  onChange: setValue,
});
return (
  <>
    <textarea ref={ref} {...inputProps} />
    <small aria-live="polite">{pendingRaw}</small>
  </>
);
```

### Known limits

- Android keyboards such as Gboard usually send Latin words as IME composition, which passes through
  unconverted. Use `pasteMode="transliterate"` or a native Sinhala/Tamil keyboard there.
- Undo (Ctrl/Cmd+Z) does not step back through converted words: the browser cannot see edits made
  by the component.

## Typography presets (optional)

```ts
import "@lankadev/react/styles.css";
```

CSS variables and two `:lang()` rules only: Sinhala and Tamil text gets a font stack that starts with
Noto Sans Sinhala / Noto Sans Tamil, and line heights of 1.7 (Sinhala) and 1.6 (Tamil). Override
`--lanka-font-sinhala`, `--lanka-font-tamil`, `--lanka-line-height-sinhala` or
`--lanka-line-height-tamil` on `:root` or any container. No fonts are bundled: load Noto yourself
(for example with `next/font` or Fontsource; both are SIL OFL 1.1). See the
[Typography guide](https://dinithrathnayaka23.github.io/LankaDev/guide/typography).

## License

MIT
