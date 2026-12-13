/**
 * `@lankadev/next/client` — client provider for the App Router.
 * The build adds a `"use client"` directive to every output file (ADR-0006).
 *
 * @packageDocumentation
 * @module @lankadev/next/client
 */

export { LankaNextProvider, type LankaNextProviderProps } from "./LankaNextProvider.js";
export { LANKA_LOCALE_COOKIE } from "../shared/cookie.js";
export {
  getPathnameLocale,
  localizePathname,
  type LocalePathOptions,
  type LocalePrefixMode,
} from "../shared/paths.js";
