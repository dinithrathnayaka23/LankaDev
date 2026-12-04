import { createLankaConfig } from "@lankadev/core";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LankaProvider } from "./LankaProvider.js";
import { LanguageSwitcher } from "./LanguageSwitcher.js";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

describe("LanguageSwitcher", () => {
  it("has an accessible name from its label", () => {
    render(
      <LankaProvider config={config}>
        <LanguageSwitcher />
      </LankaProvider>,
    );
    expect(screen.getByRole("combobox", { name: /language/i })).toBeTruthy();
  });

  it("renders one option per locale in its own script with a lang attribute", () => {
    render(
      <LankaProvider config={config} initialLocale="ta-LK">
        <LanguageSwitcher />
      </LankaProvider>,
    );
    const options = screen.getAllByRole<HTMLOptionElement>("option");
    expect(options.map((o) => [o.value, o.lang, o.textContent])).toEqual([
      ["en-LK", "en", "English"],
      ["si-LK", "si", "සිංහල"],
      ["ta-LK", "ta", "தமிழ்"],
    ]);
    expect(screen.getByRole<HTMLSelectElement>("combobox").value).toBe("ta-LK");
  });

  it("accepts a custom label and className", () => {
    const { container } = render(
      <LankaProvider config={config}>
        <LanguageSwitcher label="භාෂාව" className="switcher" />
      </LankaProvider>,
    );
    expect(screen.getByRole("combobox", { name: "භාෂාව" })).toBeTruthy();
    expect(container.firstElementChild?.className).toBe("switcher");
  });

  it("gives each instance a unique id", () => {
    render(
      <LankaProvider config={config}>
        <LanguageSwitcher label="Top" />
        <LanguageSwitcher label="Bottom" />
      </LankaProvider>,
    );
    const top = screen.getByRole("combobox", { name: "Top" });
    const bottom = screen.getByRole("combobox", { name: "Bottom" });
    expect(top.id).not.toBe(bottom.id);
  });
});
