import {
  parseAcceptLanguage,
  resolveLocale,
  type LankaConfig,
  type LankaLocale,
} from "@lankadev/core";
import { LANKA_LOCALE_COOKIE, readCookieHeader } from "../shared/cookie.js";

/**
 * The parts of a request {@link getLocaleFromRequest} reads. `NextRequest`, `Request`, and
 * `{ headers: await headers(), cookies: await cookies() }` from `next/headers` all fit.
 */
export interface LocaleRequest {
  readonly headers: { get(name: string): string | null };
  /** Parsed cookies. When absent, the raw `Cookie` header is read instead. */
  readonly cookies?: { get(name: string): { readonly value: string } | undefined } | undefined;
}

/** Options for {@link getLocaleFromRequest}. */
export interface GetLocaleFromRequestOptions {
  /** Cookie holding the saved choice. Default {@link LANKA_LOCALE_COOKIE}. */
  cookieName?: string | undefined;
}

/**
 * Picks the locale for a request: the saved cookie first, then the `Accept-Language` header, then
 * `config.fallbackLocale`. Values are matched with `resolveLocale`, so `"si"` and `"ta-IN"` work.
 * Never throws. Safe in Server Components, route handlers and middleware / proxy.
 *
 * Use it where the URL has no locale, for example a route handler or the fallback in next-intl's
 * `getRequestConfig`. When the locale is in the URL, the URL wins: use the route parameter.
 *
 * @example
 * ```ts
 * import { cookies, headers } from "next/headers";
 * import { getLocaleFromRequest } from "@lankadev/next/server";
 *
 * const locale = getLocaleFromRequest(lankaConfig, {
 *   headers: await headers(),
 *   cookies: await cookies(),
 * });
 * ```
 */
export function getLocaleFromRequest<L extends LankaLocale>(
  config: LankaConfig<L>,
  request: LocaleRequest,
  options: GetLocaleFromRequestOptions = {},
): L {
  const cookieName = options.cookieName ?? LANKA_LOCALE_COOKIE;
  const saved = request.cookies
    ? request.cookies.get(cookieName)?.value
    : readCookieHeader(request.headers.get("cookie"), cookieName);
  return resolveLocale(config, [
    saved,
    ...parseAcceptLanguage(request.headers.get("accept-language")),
  ]);
}
