/**
 * Default name of the cookie that stores the user's locale choice.
 *
 * Set it as next-intl's `localeCookie.name` too, so both libraries read and write one cookie.
 *
 * @example
 * ```ts
 * defineRouting({ locales, defaultLocale, localeCookie: { name: LANKA_LOCALE_COOKIE } });
 * ```
 */
export const LANKA_LOCALE_COOKIE = "LANKA_LOCALE";

/** Upper bound on cookie pairs read from one header, to keep work bounded on hostile input. */
const MAX_COOKIES = 64;

/**
 * Reads one cookie from a raw `Cookie` request header. Returns `undefined` when it is missing or
 * its value is not valid percent-encoding. @internal
 */
export function readCookieHeader(header: string | null, name: string): string | undefined {
  if (header === null) return undefined;
  for (const pair of header.split(";", MAX_COOKIES)) {
    const separator = pair.indexOf("=");
    if (separator === -1 || pair.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(pair.slice(separator + 1).trim());
    } catch {
      return undefined;
    }
  }
  return undefined;
}
