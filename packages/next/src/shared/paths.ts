import { isConfiguredLocale, type LankaConfig, type LankaLocale } from "@lankadev/core";

/** How locales appear in the URL. Mirrors next-intl's `localePrefix` modes. */
export type LocalePrefixMode = "always" | "as-needed" | "never";

/** Options shared by {@link localizePathname}, {@link getPathnameLocale} and `LankaNextProvider`. */
export interface LocalePathOptions<L extends LankaLocale = LankaLocale> {
  /**
   * - `"always"` (default): every locale has a prefix (`/en-LK/about`, `/si-LK/about`).
   * - `"as-needed"`: `config.defaultLocale` has no prefix (`/about`, `/si-LK/about`).
   * - `"never"`: no prefix; the locale comes from a cookie or the user's profile.
   */
  localePrefix?: LocalePrefixMode | undefined;
  /**
   * URL prefix for each locale, as one path segment with a leading slash. Locales not listed use
   * `/${locale}`. Example: `{ "si-LK": "/si", "ta-LK": "/ta" }`.
   */
  prefixes?: Partial<Record<L, `/${string}`>> | undefined;
}

function prefixOf<L extends LankaLocale>(locale: L, options: LocalePathOptions<L>): string {
  return options.prefixes?.[locale] ?? `/${locale}`;
}

function splitPrefix<L extends LankaLocale>(
  config: LankaConfig<L>,
  pathname: string,
  options: LocalePathOptions<L>,
): { locale: L | undefined; rest: string } {
  const end = pathname.indexOf("/", 1);
  const segment = end === -1 ? pathname : pathname.slice(0, end);
  const locale = config.locales.find((candidate) => prefixOf(candidate, options) === segment);
  if (locale === undefined) return { locale, rest: pathname };
  return { locale, rest: end === -1 ? "/" : pathname.slice(end) };
}

/**
 * Returns the locale whose prefix starts `pathname`, or `undefined` when the path has no locale
 * prefix. Pathnames are compared exactly (case-sensitive), without the query or hash.
 *
 * @example
 * ```ts
 * getPathnameLocale(config, "/si/demo", { prefixes: { "si-LK": "/si" } }); // "si-LK"
 * getPathnameLocale(config, "/demo"); // undefined
 * ```
 */
export function getPathnameLocale<L extends LankaLocale>(
  config: LankaConfig<L>,
  pathname: string,
  options: LocalePathOptions<L> = {},
): L | undefined {
  return splitPrefix(config, pathname, options).locale;
}

/**
 * Rewrites `pathname` (no query or hash) for another locale: removes any locale prefix, then adds
 * the prefix of `locale` according to `options.localePrefix`.
 *
 * @throws {RangeError} when `locale` is not in `config.locales`.
 *
 * @example
 * ```ts
 * const options = { localePrefix: "as-needed", prefixes: { "si-LK": "/si", "ta-LK": "/ta" } } as const;
 * localizePathname(config, "/demo/input", "si-LK", options); // "/si/demo/input"
 * localizePathname(config, "/si/demo/input", "en-LK", options); // "/demo/input"
 * localizePathname(config, "/ta", "si-LK", options); // "/si"
 * ```
 */
export function localizePathname<L extends LankaLocale>(
  config: LankaConfig<L>,
  pathname: string,
  locale: L,
  options: LocalePathOptions<L> = {},
): string {
  if (!isConfiguredLocale(config, locale)) {
    throw new RangeError(
      `localizePathname: ${JSON.stringify(locale)} is not in config.locales (${config.locales.join(", ")}).`,
    );
  }
  const { rest } = splitPrefix(config, pathname, options);
  const mode = options.localePrefix ?? "always";
  const noPrefix = mode === "never" || (mode === "as-needed" && locale === config.defaultLocale);
  if (noPrefix) return rest;
  const prefix = prefixOf(locale, options);
  return rest === "/" ? prefix : `${prefix}${rest}`;
}
