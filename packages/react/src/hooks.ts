import { getLocaleInfo, isConfiguredLocale, type LankaLocale } from "@lankadev/core";
import {
  useCallback,
  useContext,
  useMemo,
  type ChangeEvent,
  type SelectHTMLAttributes,
} from "react";
import { LankaContext, LankaProviderMissingError, type LankaContextValue } from "./context.js";

function useLankaContext(hook: string): LankaContextValue {
  const value = useContext(LankaContext);
  if (value === null) throw new LankaProviderMissingError(hook);
  return value;
}

/**
 * Returns the active locale, `setLocale`, the config, locale info and locale-bound formatters.
 * Pass your config's locale type to narrow `locale` and `setLocale`.
 *
 * @throws {LankaProviderMissingError} Outside a {@link LankaProvider}.
 *
 * @example
 * ```tsx
 * function Price({ amount }: { amount: number }) {
 *   const { formatLKR } = useLanka();
 *   return <span>{formatLKR(amount)}</span>;
 * }
 * ```
 */
export function useLanka<L extends LankaLocale = LankaLocale>(): LankaContextValue<L> {
  return useLankaContext("useLanka") as unknown as LankaContextValue<L>;
}

/**
 * Returns only the active locale.
 *
 * @throws {LankaProviderMissingError} Outside a {@link LankaProvider}.
 *
 * @example
 * ```tsx
 * const locale = useLocale(); // "si-LK"
 * ```
 */
export function useLocale(): LankaLocale {
  return useLankaContext("useLocale").locale;
}

/** One entry of {@link useLanguageSwitcher}'s `options`. */
export interface LanguageOption<L extends LankaLocale = LankaLocale> {
  /** Locale, used as the `<option value>`. */
  value: L;
  /** Language name in its own script, e.g. `"සිංහල"`. */
  label: string;
  /** BCP 47 language for the option's `lang` attribute, e.g. `"si"`, so screen readers switch voice. */
  lang: string;
}

/** Return value of {@link useLanguageSwitcher}. */
export interface LanguageSwitcherState<L extends LankaLocale = LankaLocale> {
  /** Active locale. */
  locale: L;
  /** One option per configured locale, in config order. */
  options: LanguageOption<L>[];
  /** Same as `useLanka().setLocale`. */
  setLocale: (next: L) => void;
  /**
   * Props for a native `<select>`: `value` and `onChange`. Your own props are merged in; your
   * `onChange` runs first.
   */
  getSelectProps: (
    props?: SelectHTMLAttributes<HTMLSelectElement>,
  ) => SelectHTMLAttributes<HTMLSelectElement>;
}

/**
 * Headless language switcher: you render the markup, it supplies options and props.
 *
 * @throws {LankaProviderMissingError} Outside a {@link LankaProvider}.
 *
 * @example
 * ```tsx
 * function Switcher() {
 *   const { options, getSelectProps } = useLanguageSwitcher();
 *   return (
 *     <label>
 *       Language
 *       <select {...getSelectProps()}>
 *         {options.map((o) => (
 *           <option key={o.value} value={o.value} lang={o.lang}>{o.label}</option>
 *         ))}
 *       </select>
 *     </label>
 *   );
 * }
 * ```
 */
export function useLanguageSwitcher<
  L extends LankaLocale = LankaLocale,
>(): LanguageSwitcherState<L> {
  const { locale, setLocale, config } = useLankaContext(
    "useLanguageSwitcher",
  ) as unknown as LankaContextValue<L>;

  const options = useMemo(
    () =>
      config.locales.map((value) => {
        const info = getLocaleInfo(value);
        return { value, label: info.nativeName, lang: info.language };
      }),
    [config],
  );

  const getSelectProps = useCallback(
    (props: SelectHTMLAttributes<HTMLSelectElement> = {}) => ({
      ...props,
      value: locale,
      onChange: (event: ChangeEvent<HTMLSelectElement>) => {
        props.onChange?.(event);
        const next = event.target.value;
        if (isConfiguredLocale(config, next)) setLocale(next);
      },
    }),
    [config, locale, setLocale],
  );

  return { locale, options, setLocale, getSelectProps };
}
