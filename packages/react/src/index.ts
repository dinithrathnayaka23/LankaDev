/**
 * `@lankadev/react` — provider, hooks, language switcher and transliteration input for Sinhala,
 * Tamil and English apps.
 *
 * The build adds a `"use client"` directive to every output file (ADR-0006). No i18n engine is
 * included: use i18next, next-intl or similar for message translation.
 *
 * @packageDocumentation
 */

export { LankaProviderMissingError, type LankaContextValue } from "./context.js";
export {
  useLanguageSwitcher,
  useLanka,
  useLocale,
  type LanguageOption,
  type LanguageSwitcherState,
} from "./hooks.js";
export { LankaProvider, type LankaProviderProps } from "./LankaProvider.js";
export { LanguageSwitcher, type LanguageSwitcherProps } from "./LanguageSwitcher.js";
export {
  TransliterationInput,
  type TransliterationInputComponentProps,
} from "./transliteration/TransliterationInput.js";
export {
  useTransliteration,
  type TransliterationElement,
  type TransliterationInputProps,
  type UseTransliterationOptions,
  type UseTransliterationResult,
} from "./transliteration/useTransliteration.js";
export { preloadTransliteration } from "./transliteration/loader.js";
export type { PasteMode } from "./transliteration/editor.js";
export type { TransliterationScheme } from "@lankadev/transliteration";
