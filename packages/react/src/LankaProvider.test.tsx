import { createLankaConfig } from "@lankadev/core";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { useLanka } from "./hooks.js";
import { LankaProvider } from "./LankaProvider.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

type Locale = (typeof config.locales)[number];

/** Filled by Probe after each commit so tests can call setLocale directly. */
const captured: { setLocale?: (next: Locale) => void } = {};

/** Shows the locale and formatted values; exposes setLocale to tests. */
function Probe() {
  const lanka = useLanka<Locale>();
  useEffect(() => {
    captured.setLocale = lanka.setLocale;
  });
  return (
    <dl>
      <dt>locale</dt>
      <dd data-testid="locale">{lanka.locale}</dd>
      <dd data-testid="native">{lanka.info.nativeName}</dd>
      <dd data-testid="lkr">{lanka.formatLKR(12500.5, { display: "code" })}</dd>
      <dd data-testid="number">{lanka.formatNumber(1234.5)}</dd>
      <dd data-testid="date">
        {lanka.formatDate(Date.UTC(2026, 0, 1, 20), { dateStyle: "short" })}
      </dd>
      <dd data-testid="relative">{lanka.formatRelativeTime(-1, "day")}</dd>
    </dl>
  );
}

const text = (id: string) => screen.getByTestId(id).textContent;

let warn: MockInstance<typeof console.warn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  document.documentElement.removeAttribute("lang");
  delete captured.setLocale;
});
afterEach(() => {
  warn.mockRestore();
});

describe("LankaProvider (uncontrolled)", () => {
  it("starts at config.defaultLocale", () => {
    render(
      <LankaProvider config={config}>
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("en-LK");
    expect(text("native")).toBe("English");
  });

  it("starts at initialLocale when given", () => {
    render(
      <LankaProvider config={config} initialLocale="ta-LK">
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("ta-LK");
    expect(text("native")).toBe("தமிழ்");
  });

  it("switcher changes the locale and formatted output re-renders", async () => {
    const onLocaleChange = vi.fn();
    render(
      <LankaProvider config={config} onLocaleChange={onLocaleChange}>
        <LanguageSwitcher />
        <Probe />
      </LankaProvider>,
    );
    const before = text("relative");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: /language/i }), "si-LK");
    expect(text("locale")).toBe("si-LK");
    expect(text("native")).toBe("සිංහල");
    expect(text("relative")).not.toBe(before);
    expect(text("lkr")).toContain("12,500.50");
    expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith("si-LK");
  });

  it("formats with the active locale and Asia/Colombo time", () => {
    render(
      <LankaProvider config={config} initialLocale="en-LK">
        <Probe />
      </LankaProvider>,
    );
    // 2026-01-01T20:00Z is 2 January 01:30 in Colombo.
    expect(text("date")).toContain("2");
    expect(text("number")).toBe("1,234.5");
    expect(text("relative")).toBe("1 day ago");
  });

  it("ignores setLocale with the current locale", () => {
    const onLocaleChange = vi.fn();
    render(
      <LankaProvider config={config} onLocaleChange={onLocaleChange}>
        <Probe />
      </LankaProvider>,
    );
    act(() => {
      captured.setLocale?.("en-LK");
    });
    expect(onLocaleChange).not.toHaveBeenCalled();
  });

  it("ignores a locale not in config.locales, with a dev warning", () => {
    const onLocaleChange = vi.fn();
    render(
      <LankaProvider config={config} onLocaleChange={onLocaleChange}>
        <Probe />
      </LankaProvider>,
    );
    act(() => {
      captured.setLocale?.("fr-FR" as Locale);
    });
    expect(text("locale")).toBe("en-LK");
    expect(onLocaleChange).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('setLocale("fr-FR") ignored'));
  });

  it("ignores a configured-type locale that this config does not include", () => {
    const siOnly = createLankaConfig({ locales: ["en-LK", "si-LK"], defaultLocale: "en-LK" });
    render(
      <LankaProvider config={siOnly}>
        <Probe />
      </LankaProvider>,
    );
    act(() => {
      captured.setLocale?.("ta-LK");
    });
    expect(text("locale")).toBe("en-LK");
    expect(warn).toHaveBeenCalledOnce();
  });

  it("falls back to defaultLocale for an invalid initialLocale, with a dev warning", () => {
    render(
      <LankaProvider config={config} initialLocale={"xx" as Locale}>
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("en-LK");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('initialLocale="xx"'));
  });

  it("falls back to defaultLocale when a new config drops the current locale", () => {
    const noSinhala = createLankaConfig({ locales: ["en-LK", "ta-LK"], defaultLocale: "ta-LK" });
    const { rerender } = render(
      <LankaProvider config={config} initialLocale="si-LK">
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("si-LK");
    rerender(
      <LankaProvider config={noSinhala}>
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("ta-LK");
  });
});

describe("LankaProvider (controlled)", () => {
  it("calls onLocaleChange and waits for the parent to update the prop", async () => {
    const onLocaleChange = vi.fn();
    render(
      <LankaProvider config={config} locale="en-LK" onLocaleChange={onLocaleChange}>
        <LanguageSwitcher />
        <Probe />
      </LankaProvider>,
    );
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: /language/i });
    await userEvent.selectOptions(select, "ta-LK");
    expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith("ta-LK");
    expect(text("locale")).toBe("en-LK");
    expect(select.value).toBe("en-LK");
  });

  it("follows the prop when the parent updates it", async () => {
    function Parent() {
      const [locale, setLocale] = useState<Locale>("en-LK");
      return (
        <LankaProvider config={config} locale={locale} onLocaleChange={setLocale}>
          <LanguageSwitcher />
          <Probe />
        </LankaProvider>
      );
    }
    render(<Parent />);
    await userEvent.selectOptions(screen.getByRole("combobox"), "si-LK");
    expect(text("locale")).toBe("si-LK");
  });

  it("works without onLocaleChange", () => {
    render(
      <LankaProvider config={config} locale="si-LK">
        <Probe />
      </LankaProvider>,
    );
    act(() => {
      captured.setLocale?.("ta-LK");
    });
    expect(text("locale")).toBe("si-LK");
  });

  it("uses fallbackLocale for a locale prop not in config.locales, with a dev warning", () => {
    const withFallback = createLankaConfig({
      locales: ["en-LK", "si-LK"],
      defaultLocale: "en-LK",
      fallbackLocale: "si-LK",
    });
    render(
      <LankaProvider config={withFallback} locale={"ta-LK" as "si-LK"}>
        <Probe />
      </LankaProvider>,
    );
    expect(text("locale")).toBe("si-LK");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('locale="ta-LK"'));
  });

  it("warns when switching between controlled and uncontrolled", () => {
    const { rerender } = render(
      <LankaProvider config={config}>
        <Probe />
      </LankaProvider>,
    );
    rerender(
      <LankaProvider config={config} locale="si-LK">
        <Probe />
      </LankaProvider>,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("switched from uncontrolled to controlled"),
    );
    rerender(
      <LankaProvider config={config}>
        <Probe />
      </LankaProvider>,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("switched from controlled to uncontrolled"),
    );
  });
});

describe("syncHtmlLang", () => {
  it("sets <html lang> after mount and on change", async () => {
    render(
      <LankaProvider config={config} initialLocale="si-LK">
        <LanguageSwitcher />
      </LankaProvider>,
    );
    expect(document.documentElement.lang).toBe("si-LK");
    await userEvent.selectOptions(screen.getByRole("combobox"), "ta-LK");
    expect(document.documentElement.lang).toBe("ta-LK");
  });

  it("leaves <html lang> alone when disabled", () => {
    render(
      <LankaProvider config={config} initialLocale="si-LK" syncHtmlLang={false}>
        <Probe />
      </LankaProvider>,
    );
    expect(document.documentElement.hasAttribute("lang")).toBe(false);
  });
});

describe("context value", () => {
  it("keeps the same object between renders when nothing changed", () => {
    const seen: unknown[] = [];
    function Collect() {
      seen.push(useLanka());
      return null;
    }
    function Parent({ tick }: { tick: number }) {
      return (
        <LankaProvider config={config}>
          <Collect key="c" />
          <span>{tick}</span>
        </LankaProvider>
      );
    }
    const { rerender } = render(<Parent tick={1} />);
    rerender(<Parent tick={2} />);
    expect(seen.length).toBeGreaterThanOrEqual(2);
    expect(seen[0]).toBe(seen.at(-1));
  });
});
