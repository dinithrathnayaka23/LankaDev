import type { LankaConfig, LankaLocale, LocaleInfo } from "@lankadev/core";
import type {
  FormatDateOptions,
  FormatLKROptions,
  FormatNumberOptions,
  FormatRelativeTimeOptions,
} from "@lankadev/core/formatting";
import { createContext } from "react";

/** Value provided by {@link LankaProvider} and returned by {@link useLanka}. */
export interface LankaContextValue<L extends LankaLocale = LankaLocale> {
  /** Active locale. */
  locale: L;
  /**
   * Requests a locale change. Locales not in `config.locales` are ignored (with a dev warning).
   * In controlled mode this only calls `onLocaleChange`; the parent must update the `locale` prop.
   */
  setLocale: (next: L) => void;
  /** The config passed to the provider. */
  config: LankaConfig<L>;
  /** Metadata for the active locale (native name, language, script, direction). */
  info: LocaleInfo;
  /** `formatLKR` bound to the active locale. */
  formatLKR: (amount: number | bigint, options?: Omit<FormatLKROptions, "locale">) => string;
  /** `formatNumber` bound to the active locale. */
  formatNumber: (value: number | bigint, options?: Omit<FormatNumberOptions, "locale">) => string;
  /** `formatDate` bound to the active locale (time zone defaults to `Asia/Colombo`). */
  formatDate: (date: Date | number, options?: Omit<FormatDateOptions, "locale">) => string;
  /** `formatRelativeTime` bound to the active locale. */
  formatRelativeTime: (
    value: number,
    unit: Intl.RelativeTimeFormatUnit,
    options?: Omit<FormatRelativeTimeOptions, "locale">,
  ) => string;
}

/** @internal Stored widened; {@link useLanka} narrows it back to the caller's locale type. */
export const LankaContext = createContext<LankaContextValue | null>(null);
LankaContext.displayName = "LankaContext";

/** Thrown by {@link useLanka} (and the hooks built on it) when no {@link LankaProvider} is above. */
export class LankaProviderMissingError extends Error {
  constructor(hook = "useLanka") {
    super(
      `${hook}() must be used inside <LankaProvider>. Wrap your app (or this component) in ` +
        "<LankaProvider config={...}>.",
    );
    this.name = "LankaProviderMissingError";
  }
}
