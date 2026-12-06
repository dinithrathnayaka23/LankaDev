import { preloadTransliteration } from "@lankadev/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App.js";
import { createI18n, resources } from "./i18n.js";
import { LankaI18nProvider } from "./LankaI18nProvider.js";
import { lankaConfig, type AppLocale } from "./lanka.js";

function renderApp(locale: AppLocale) {
  const i18n = createI18n(locale);
  render(
    <I18nextProvider i18n={i18n}>
      <LankaI18nProvider>
        <App />
      </LankaI18nProvider>
    </I18nextProvider>,
  );
  return i18n;
}

beforeAll(async () => {
  await Promise.all([preloadTransliteration("singlish-v1"), preloadTransliteration("tanglish-v1")]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each(lankaConfig.locales)("%s", (locale) => {
  const messages = resources[locale].common;

  it("renders every page without errors or warnings", async () => {
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error");
    const warn = vi.spyOn(console, "warn");
    renderApp(locale);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(messages.appTitle);
    expect(document.documentElement.lang).toBe(locale);
    for (const page of ["home", "formatting", "unicode", "transliteration"] as const) {
      await user.click(screen.getByRole("button", { name: messages.nav[page] }));
      expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(messages[page].title);
    }
    expect(error).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("language switching", () => {
  it("changes i18next, the UI text, formatting and <html lang> together", async () => {
    const user = userEvent.setup();
    const i18n = renderApp("en-LK");
    await user.click(screen.getByRole("button", { name: "Formatting" }));
    const price = () => screen.getAllByRole("definition")[0]?.textContent;
    const englishPrice = price();

    await user.selectOptions(screen.getByRole("combobox", { name: "Language" }), "si-LK");
    expect(i18n.language).toBe("si-LK");
    expect(document.documentElement.lang).toBe("si-LK");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      resources["si-LK"].common.appTitle,
    );
    expect(price()).toContain("12,500.50");
    expect(price()).not.toBe(englishPrice);
  });

  it("follows i18n.changeLanguage called outside LankaDev", async () => {
    const i18n = renderApp("en-LK");
    await i18n.changeLanguage("ta-LK");
    expect(
      await screen.findByRole("heading", { level: 1, name: resources["ta-LK"].common.appTitle }),
    ).toBeTruthy();
    expect(document.documentElement.lang).toBe("ta-LK");
  });
});

describe("transliteration page", () => {
  it("starts with the scheme for the active language and converts typing", async () => {
    const user = userEvent.setup();
    renderApp("ta-LK");
    await user.click(
      screen.getByRole("button", { name: resources["ta-LK"].common.nav.transliteration }),
    );
    const field = screen.getByRole("textbox", {
      name: resources["ta-LK"].common.transliteration.field,
    });
    await user.type(field, "vaNakkam");
    expect((field as HTMLTextAreaElement).value).toBe("வணக்கம்");
  });
});
