// @vitest-environment node
import { createLankaConfig } from "@lankadev/core";
import { LanguageSwitcher, useLanka } from "@lankadev/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LankaNextProvider } from "./LankaNextProvider.js";

vi.mock("next/navigation.js", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/si",
}));

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

function Price() {
  const { formatLKR, locale } = useLanka();
  return <p data-locale={locale}>{formatLKR(1500, { display: "code" })}</p>;
}

describe("LankaNextProvider on the server", () => {
  it("renders the route locale without window or document", () => {
    expect(typeof window).toBe("undefined");
    const html = renderToString(
      <LankaNextProvider config={config} locale="si-LK" localePrefix="as-needed">
        <Price />
        <LanguageSwitcher />
      </LankaNextProvider>,
    );
    expect(html).toContain('data-locale="si-LK"');
    expect(html).toMatch(/<option[^>]*value="si-LK"[^>]*selected/);
  });
});
