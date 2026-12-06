import { LanguageSwitcher } from "@lankadev/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FormattingPage } from "./pages/FormattingPage.js";
import { HomePage } from "./pages/HomePage.js";
import { TransliterationPage } from "./pages/TransliterationPage.js";
import { UnicodePage } from "./pages/UnicodePage.js";

const PAGES = {
  home: HomePage,
  formatting: FormattingPage,
  unicode: UnicodePage,
  transliteration: TransliterationPage,
} as const;

type Page = keyof typeof PAGES;

const PAGE_IDS = Object.keys(PAGES) as Page[];

/** The app shell: title, language switcher and a tab bar. Must be inside LankaI18nProvider. */
export function App() {
  const { t } = useTranslation();
  const [page, setPage] = useState<Page>("home");
  const Current = PAGES[page];
  return (
    <>
      <header>
        <h1>{t("appTitle")}</h1>
        <LanguageSwitcher label={t("language")} />
        <nav>
          {PAGE_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-current={id === page ? "page" : undefined}
              onClick={() => {
                setPage(id);
              }}
            >
              {t(`nav.${id}`)}
            </button>
          ))}
        </nav>
      </header>
      <main>
        <Current />
      </main>
    </>
  );
}
