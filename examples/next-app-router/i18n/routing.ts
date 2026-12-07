import { LANKA_LOCALE_COOKIE } from "@lankadev/next/server";
import { defineRouting } from "next-intl/routing";
import { lankaConfig, localePrefixes } from "../lanka";

export const routing = defineRouting({
  locales: lankaConfig.locales,
  defaultLocale: lankaConfig.defaultLocale,
  localePrefix: { mode: "as-needed", prefixes: localePrefixes },
  // One cookie for both libraries: LankaNextProvider writes it when the user switches locale,
  // and next-intl's proxy reads it on the next visit to an unprefixed URL.
  localeCookie: { name: LANKA_LOCALE_COOKIE },
});
