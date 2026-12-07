import type messages from "./messages/en-LK.json";
import type { routing } from "./i18n/routing";

// Type-checked locales and message keys for next-intl. English is the reference shape.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
