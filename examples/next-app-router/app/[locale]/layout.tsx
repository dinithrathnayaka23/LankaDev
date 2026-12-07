import { LankaNextProvider } from "@lankadev/next/client";
import { LanguageSwitcher } from "@lankadev/react";
import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import { notFound } from "next/navigation";
import { HydrationMarker } from "../../components/HydrationMarker";
import { Link } from "../../i18n/navigation";
import { routing } from "../../i18n/routing";
import { lankaConfig, localePrefixes } from "../../lanka";
import "../globals.css";

// Fonts are downloaded at build time and served by the app: nothing is bundled in LankaDev.
const sinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala"],
  variable: "--font-sinhala",
  display: "swap",
});
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"], variable: "--font-tamil", display: "swap" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Layout" });
  return { title: t("appTitle") };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("Layout");

  return (
    <html lang={locale} className={`${sinhala.variable} ${tamil.variable}`}>
      <body>
        <NextIntlClientProvider>
          <LankaNextProvider
            config={lankaConfig}
            locale={locale}
            localePrefix="as-needed"
            prefixes={localePrefixes}
          >
            <header>
              <h1>{t("appTitle")}</h1>
              <LanguageSwitcher label={t("language")} />
              <nav>
                <Link href="/">{t("nav.home")}</Link>
                <Link href="/demo/formatting">{t("nav.formatting")}</Link>
                <Link href="/demo/unicode">{t("nav.unicode")}</Link>
                <Link href="/demo/input">{t("nav.input")}</Link>
              </nav>
            </header>
            <main>{children}</main>
            <HydrationMarker />
          </LankaNextProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
