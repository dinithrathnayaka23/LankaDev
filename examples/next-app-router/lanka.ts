import { createLankaConfig } from "@lankadev/core";

/** The one list of locales. next-intl's routing and LankaDev both read it. */
export const lankaConfig = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

export type AppLocale = (typeof lankaConfig.locales)[number];

/** Short URL prefixes: `/` (English, the default), `/si` and `/ta`. */
export const localePrefixes = { "si-LK": "/si", "ta-LK": "/ta" } as const;
