import { createLankaConfig } from "@lankadev/core";

/** The app's locales. i18next and LankaProvider both read from this. */
export const lankaConfig = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

export type AppLocale = (typeof lankaConfig.locales)[number];
