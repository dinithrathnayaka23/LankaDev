import type { LankaConfig, LankaLocale } from "@lankadev/core";
import { LankaProvider } from "@lankadev/react";
import { usePathname, useRouter } from "next/navigation.js";
import { useCallback, type JSX, type ReactNode } from "react";
import { LANKA_LOCALE_COOKIE } from "../shared/cookie.js";
import { localizePathname, type LocalePathOptions } from "../shared/paths.js";

/** One year, in seconds. */
const DEFAULT_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Props for {@link LankaNextProvider}. */
export interface LankaNextProviderProps<L extends LankaLocale> extends LocalePathOptions<L> {
  /** Result of `createLankaConfig`. */
  config: LankaConfig<L>;
  /** Active locale, from the route (`params.locale`) or the server. Same on server and client. */
  locale: L;
  children?: ReactNode;
  /**
   * Cookie that saves the choice when the user switches locale. Default
   * {@link LANKA_LOCALE_COOKIE}. `false` writes no cookie.
   */
  cookieName?: string | false | undefined;
  /** Cookie lifetime in seconds. Default one year. */
  cookieMaxAge?: number | undefined;
  /**
   * Replaces the built-in navigation, for example with next-intl's
   * `router.replace(pathname, { locale })`. The cookie is still written first.
   */
  onLocaleChange?: ((next: L) => void) | undefined;
  /** Set `<html lang>` after mount and on change. Default `true`. */
  syncHtmlLang?: boolean | undefined;
}

/**
 * `LankaProvider` for the Next.js App Router, in controlled mode: the locale comes from the route,
 * so the server and client render the same output.
 *
 * When the user picks a locale (for example in `LanguageSwitcher`), it saves the choice in a
 * cookie and calls `router.replace` with the same path for the new locale, keeping the query and
 * hash. With `localePrefix: "never"` it calls `router.refresh()` instead.
 *
 * @example
 * ```tsx
 * // app/[locale]/layout.tsx (a Server Component)
 * <LankaNextProvider config={lankaConfig} locale={locale} localePrefix="as-needed">
 *   {children}
 * </LankaNextProvider>
 * ```
 */
export function LankaNextProvider<L extends LankaLocale>(
  props: LankaNextProviderProps<L>,
): JSX.Element {
  const {
    config,
    locale,
    children,
    localePrefix,
    prefixes,
    cookieName = LANKA_LOCALE_COOKIE,
    cookieMaxAge = DEFAULT_COOKIE_MAX_AGE,
    onLocaleChange,
    syncHtmlLang = true,
  } = props;
  const router = useRouter();
  const pathname = usePathname();

  const changeLocale = useCallback(
    (next: L) => {
      if (cookieName !== false) {
        document.cookie = `${cookieName}=${encodeURIComponent(next)}; Path=/; Max-Age=${cookieMaxAge}; SameSite=Lax`;
      }
      if (onLocaleChange) {
        onLocaleChange(next);
      } else if (localePrefix === "never") {
        router.refresh();
      } else {
        const href = localizePathname(config, pathname, next, { localePrefix, prefixes });
        router.replace(`${href}${window.location.search}${window.location.hash}`, {
          scroll: false,
        });
      }
    },
    [config, cookieMaxAge, cookieName, localePrefix, onLocaleChange, pathname, prefixes, router],
  );

  return (
    <LankaProvider
      config={config}
      locale={locale}
      onLocaleChange={changeLocale}
      syncHtmlLang={syncHtmlLang}
    >
      {children}
    </LankaProvider>
  );
}
