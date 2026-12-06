import { isConfiguredLocale } from "@lankadev/core";
import { LankaProvider } from "@lankadev/react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { lankaConfig, type AppLocale } from "./lanka.js";

/**
 * Binds LankaProvider to i18next: i18next owns the language, LankaProvider follows it (controlled
 * mode). `LanguageSwitcher` and `setLocale` call `i18n.changeLanguage`, and `useTranslation`
 * re-renders this component when the language changes.
 */
export function LankaI18nProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const locale: AppLocale = isConfiguredLocale(lankaConfig, language)
    ? language
    : lankaConfig.fallbackLocale;
  return (
    <LankaProvider
      config={lankaConfig}
      locale={locale}
      onLocaleChange={(next) => {
        void i18n.changeLanguage(next);
      }}
    >
      {children}
    </LankaProvider>
  );
}
