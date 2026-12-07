import { getLocaleInfo } from "@lankadev/core";
import { getLocale, getTranslations } from "next-intl/server";

export default async function HomePage() {
  const locale = await getLocale();
  const t = await getTranslations("Home");
  const info = getLocaleInfo(locale);
  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("intro")}</p>
      <p>{t("activeLocale", { locale: `${info.nativeName} (${locale})` })}</p>
    </section>
  );
}
