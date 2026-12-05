// @vitest-environment node
import { createLankaConfig } from "@lankadev/core";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useLanka } from "./hooks.js";
import { LankaProvider } from "./LankaProvider.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";
import { TransliterationInput } from "./transliteration/TransliterationInput.js";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

function Price() {
  const { formatLKR, locale } = useLanka();
  return <p data-locale={locale}>{formatLKR(1500, { display: "code" })}</p>;
}

describe("server rendering", () => {
  it("runs without window or document", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it("renders the uncontrolled initial locale", () => {
    const html = renderToString(
      <LankaProvider config={config} initialLocale="si-LK">
        <Price />
        <LanguageSwitcher />
      </LankaProvider>,
    );
    expect(html).toContain('data-locale="si-LK"');
    expect(html).toContain("1,500.00");
    expect(html).toMatch(/<option[^>]*value="si-LK"[^>]*selected/);
    expect(html).toContain('lang="ta"');
  });

  it("renders the controlled locale", () => {
    const html = renderToString(
      <LankaProvider config={config} locale="ta-LK">
        <Price />
      </LankaProvider>,
    );
    expect(html).toContain('data-locale="ta-LK"');
  });

  it("renders TransliterationInput with its value, lang and defaults", () => {
    const html = renderToString(
      <TransliterationInput scheme="singlish-v1" value="මම" onChange={() => undefined} />,
    );
    expect(html).toContain('value="මම"');
    expect(html).toContain('lang="si"');
    expect(html).toMatch(/spellcheck="false"/i);
  });
});
