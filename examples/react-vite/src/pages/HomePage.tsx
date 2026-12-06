import { useLanka } from "@lankadev/react";
import { useTranslation } from "react-i18next";

export function HomePage() {
  const { t } = useTranslation();
  const { locale, info } = useLanka();
  return (
    <section>
      <h2>{t("home.title")}</h2>
      <p>{t("home.intro")}</p>
      <p>{t("home.activeLocale", { locale: `${info.nativeName} (${locale})` })}</p>
    </section>
  );
}
