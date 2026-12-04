import { createLankaConfig } from "@lankadev/core";
import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { LankaProviderMissingError } from "./context.js";
import { useLanguageSwitcher, useLanka, useLocale } from "./hooks.js";
import { LankaProvider } from "./LankaProvider.js";

const config = createLankaConfig({
  locales: ["si-LK", "ta-LK", "en-LK"],
  defaultLocale: "si-LK",
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <LankaProvider config={config}>{children}</LankaProvider>
);

let error: MockInstance<typeof console.error>;
beforeEach(() => {
  // React logs caught render errors; keep test output clean.
  error = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  error.mockRestore();
});

describe("outside a provider", () => {
  it.each([
    ["useLanka", () => useLanka()],
    ["useLocale", () => useLocale()],
    ["useLanguageSwitcher", () => useLanguageSwitcher()],
  ] as const satisfies readonly (readonly [string, () => unknown])[])(
    "%s throws a readable LankaProviderMissingError",
    (name, hook: () => unknown) => {
      expect(() => renderHook(hook)).toThrow(LankaProviderMissingError);
      expect(() => renderHook(hook)).toThrow(`${name}() must be used inside <LankaProvider>`);
    },
  );

  it("names the error", () => {
    expect(new LankaProviderMissingError().name).toBe("LankaProviderMissingError");
    expect(new LankaProviderMissingError().message).toContain("useLanka()");
  });
});

describe("useLocale", () => {
  it("returns the active locale", () => {
    const { result } = renderHook(() => useLocale(), { wrapper });
    expect(result.current).toBe("si-LK");
  });
});

describe("useLanguageSwitcher", () => {
  it("lists configured locales in config order with native labels and lang", () => {
    const { result } = renderHook(() => useLanguageSwitcher(), { wrapper });
    expect(result.current.locale).toBe("si-LK");
    expect(result.current.options).toEqual([
      { value: "si-LK", label: "සිංහල", lang: "si" },
      { value: "ta-LK", label: "தமிழ்", lang: "ta" },
      { value: "en-LK", label: "English", lang: "en" },
    ]);
  });

  it("getSelectProps drives a custom select and merges user props", async () => {
    const onChange = vi.fn();
    function Custom() {
      const { options, getSelectProps, locale } = useLanguageSwitcher();
      return (
        <>
          <select aria-label="Language" {...getSelectProps({ onChange, className: "x" })}>
            {options.map((o) => (
              <option key={o.value} value={o.value} lang={o.lang}>
                {o.label}
              </option>
            ))}
            <option value="fr-FR">Français</option>
          </select>
          <output>{locale}</output>
        </>
      );
    }
    render(<Custom />, { wrapper });
    const select = screen.getByRole("combobox", { name: "Language" });
    expect(select.className).toBe("x");

    await userEvent.selectOptions(select, "en-LK");
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole("status").textContent).toBe("en-LK");

    // Values outside config.locales are ignored silently.
    await userEvent.selectOptions(select, "fr-FR");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("status").textContent).toBe("en-LK");
  });

  it("getSelectProps works without arguments", () => {
    const { result } = renderHook(() => useLanguageSwitcher(), { wrapper });
    expect(result.current.getSelectProps().value).toBe("si-LK");
  });
});
