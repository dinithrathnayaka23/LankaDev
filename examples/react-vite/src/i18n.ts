import i18next, { type i18n } from "i18next";
import { initReactI18next } from "react-i18next";
import { lankaConfig, type AppLocale } from "./lanka.js";
import enLK from "./locales/en-LK/common.json";
import siLK from "./locales/si-LK/common.json";
import taLK from "./locales/ta-LK/common.json";

/** Messages are bundled here; load them over HTTP with i18next-http-backend if you prefer. */
export const resources = {
  "en-LK": { common: enLK },
  "si-LK": { common: siLK },
  "ta-LK": { common: taLK },
} as const;

/**
 * Creates an i18next instance for the app's locales. A new instance per call keeps tests
 * independent; the app creates one at startup.
 */
export function createI18n(lng: AppLocale = lankaConfig.defaultLocale): i18n {
  const instance = i18next.createInstance();
  void instance.use(initReactI18next).init({
    resources,
    lng,
    // The LankaDev locale codes are i18next language codes as they are.
    supportedLngs: [...lankaConfig.locales],
    fallbackLng: lankaConfig.fallbackLocale,
    // Look up "si-LK" only, not "si" as well.
    load: "currentOnly",
    defaultNS: "common",
    ns: ["common"],
    // React escapes output already.
    interpolation: { escapeValue: false },
    // Resources are bundled, so initialise synchronously.
    initAsync: false,
  });
  return instance;
}
