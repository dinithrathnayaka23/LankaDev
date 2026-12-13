/**
 * `@lankadev/next/server` — server-safe helpers for Server Components, route handlers and
 * middleware / proxy. Never imports client code or React (ADR-0006).
 *
 * Routing is left to next-intl (ADR-0002): compose its middleware with your LankaDev config.
 *
 * @packageDocumentation
 * @module @lankadev/next/server
 */

export {
  getLocaleFromRequest,
  type GetLocaleFromRequestOptions,
  type LocaleRequest,
} from "./getLocaleFromRequest.js";
export { LANKA_LOCALE_COOKIE } from "../shared/cookie.js";
export {
  getPathnameLocale,
  localizePathname,
  type LocalePathOptions,
  type LocalePrefixMode,
} from "../shared/paths.js";
