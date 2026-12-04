import {
  getLocaleInfo,
  isConfiguredLocale,
  type LankaConfig,
  type LankaLocale,
} from "@lankadev/core";
import { formatDate, formatLKR, formatNumber, formatRelativeTime } from "@lankadev/core/formatting";
import { useCallback, useEffect, useMemo, useRef, useState, type JSX, type ReactNode } from "react";
import { LankaContext, type LankaContextValue } from "./context.js";
import { warnDev } from "./env.js";

/** Props for {@link LankaProvider}. */
export interface LankaProviderProps<L extends LankaLocale> {
  /** Result of `createLankaConfig`. */
  config: LankaConfig<L>;
  children?: ReactNode;
  /**
   * Controlled mode: the active locale. When set, the provider never changes locale itself;
   * `setLocale` only calls `onLocaleChange`.
   */
  locale?: L;
  /** Called with the requested locale whenever `setLocale` picks a different, configured locale. */
  onLocaleChange?: (next: L) => void;
  /**
   * Uncontrolled mode: the first locale (default `config.defaultLocale`). Must be the same on the
   * server and the client to avoid a hydration mismatch.
   */
  initialLocale?: L;
  /** Set `<html lang>` to the active locale after mount and on change. Default `true`. */
  syncHtmlLang?: boolean;
}

function pickLocale<L extends LankaLocale>(
  config: LankaConfig<L>,
  value: L | undefined,
  fallback: L,
  prop: string,
): L {
  if (value === undefined) return fallback;
  if (isConfiguredLocale(config, value)) return value;
  warnDev(
    `<LankaProvider ${prop}=${JSON.stringify(value)}> is not in config.locales; using "${fallback}".`,
  );
  return fallback;
}

/**
 * Provides the active locale, a `setLocale` function and locale-bound formatters to
 * {@link useLanka}, {@link useLocale}, {@link useLanguageSwitcher} and {@link LanguageSwitcher}.
 *
 * Works controlled (`locale` + `onLocaleChange`) or uncontrolled (`initialLocale`). Never reads
 * `window`, storage, cookies or `navigator`: persisting the choice is up to the app.
 *
 * @example
 * ```tsx
 * const config = createLankaConfig({ locales: ["en-LK", "si-LK", "ta-LK"], defaultLocale: "en-LK" });
 *
 * // Uncontrolled
 * <LankaProvider config={config}><App /></LankaProvider>
 *
 * // Controlled (e.g. locale from the URL)
 * <LankaProvider config={config} locale={locale} onLocaleChange={navigateToLocale}>
 *   <App />
 * </LankaProvider>
 * ```
 */
export function LankaProvider<L extends LankaLocale>(props: LankaProviderProps<L>): JSX.Element {
  const { config, children, locale: controlledLocale, onLocaleChange, syncHtmlLang = true } = props;
  const isControlled = controlledLocale !== undefined;

  const [uncontrolledLocale, setUncontrolledLocale] = useState<L>(() =>
    pickLocale(config, props.initialLocale, config.defaultLocale, "initialLocale"),
  );

  const locale: L = isControlled
    ? pickLocale(config, controlledLocale, config.fallbackLocale, "locale")
    : isConfiguredLocale(config, uncontrolledLocale)
      ? uncontrolledLocale
      : config.defaultLocale;

  // Warn when switching between controlled and uncontrolled, as React does for inputs.
  const wasControlled = useRef(isControlled);
  useEffect(() => {
    if (wasControlled.current !== isControlled) {
      warnDev(
        `<LankaProvider> switched from ${wasControlled.current ? "controlled" : "uncontrolled"} to ` +
          `${isControlled ? "controlled" : "uncontrolled"}. Pick one mode for the provider's lifetime.`,
      );
      wasControlled.current = isControlled;
    }
  }, [isControlled]);

  const setLocale = useCallback(
    (next: L) => {
      if (!isConfiguredLocale(config, next)) {
        warnDev(
          `setLocale(${JSON.stringify(next)}) ignored: not in config.locales ` +
            `(${config.locales.join(", ")}).`,
        );
        return;
      }
      if (next === locale) return;
      if (!isControlled) setUncontrolledLocale(next);
      onLocaleChange?.(next);
    },
    [config, isControlled, locale, onLocaleChange],
  );

  useEffect(() => {
    if (syncHtmlLang) document.documentElement.lang = locale;
  }, [locale, syncHtmlLang]);

  const value = useMemo<LankaContextValue<L>>(
    () => ({
      locale,
      setLocale,
      config,
      info: getLocaleInfo(locale),
      formatLKR: (amount, options) => formatLKR(amount, { ...options, locale }),
      formatNumber: (number, options) => formatNumber(number, { ...options, locale }),
      formatDate: (date, options) => formatDate(date, { ...options, locale }),
      formatRelativeTime: (amount, unit, options) =>
        formatRelativeTime(amount, unit, { ...options, locale }),
    }),
    [config, locale, setLocale],
  );

  return (
    <LankaContext.Provider value={value as unknown as LankaContextValue}>
      {children}
    </LankaContext.Provider>
  );
}
