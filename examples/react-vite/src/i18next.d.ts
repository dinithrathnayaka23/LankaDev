// Type-checked translation keys: `t("nav.hoem")` is a type error.
import "i18next";
import type enLK from "./locales/en-LK/common.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: { common: typeof enLK };
  }
}
