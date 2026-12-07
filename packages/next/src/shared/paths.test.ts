import { createLankaConfig } from "@lankadev/core";
import { describe, expect, it } from "vitest";
import { getPathnameLocale, localizePathname, type LocalePathOptions } from "./paths.js";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});
type AppLocale = (typeof config.locales)[number];

const short: LocalePathOptions<AppLocale> = {
  localePrefix: "as-needed",
  prefixes: { "si-LK": "/si", "ta-LK": "/ta" },
};

describe("getPathnameLocale", () => {
  it("finds the default /<locale> prefix", () => {
    expect(getPathnameLocale(config, "/si-LK")).toBe("si-LK");
    expect(getPathnameLocale(config, "/ta-LK/demo/input")).toBe("ta-LK");
    expect(getPathnameLocale(config, "/en-LK/")).toBe("en-LK");
  });

  it("uses custom prefixes instead of the locale code", () => {
    expect(getPathnameLocale(config, "/si/demo", short)).toBe("si-LK");
    expect(getPathnameLocale(config, "/si-LK/demo", short)).toBeUndefined();
    expect(getPathnameLocale(config, "/en-LK", short)).toBe("en-LK");
  });

  it("returns undefined without a prefix, for partial matches and for other case", () => {
    expect(getPathnameLocale(config, "/")).toBeUndefined();
    expect(getPathnameLocale(config, "/demo")).toBeUndefined();
    expect(getPathnameLocale(config, "/si-LKX")).toBeUndefined();
    expect(getPathnameLocale(config, "/si-lk")).toBeUndefined();
  });

  it("ignores locales that are not configured", () => {
    const enSi = createLankaConfig({ locales: ["en-LK", "si-LK"], defaultLocale: "en-LK" });
    expect(getPathnameLocale(enSi, "/ta-LK/demo")).toBeUndefined();
  });
});

describe("localizePathname", () => {
  it('"always" (default) prefixes every locale', () => {
    expect(localizePathname(config, "/", "en-LK")).toBe("/en-LK");
    expect(localizePathname(config, "/demo", "si-LK")).toBe("/si-LK/demo");
    expect(localizePathname(config, "/si-LK/demo", "ta-LK")).toBe("/ta-LK/demo");
    expect(localizePathname(config, "/ta-LK", "en-LK")).toBe("/en-LK");
  });

  it('"as-needed" drops the default locale prefix', () => {
    expect(localizePathname(config, "/si/demo/input", "en-LK", short)).toBe("/demo/input");
    expect(localizePathname(config, "/si", "en-LK", short)).toBe("/");
    expect(localizePathname(config, "/demo/input", "ta-LK", short)).toBe("/ta/demo/input");
    expect(localizePathname(config, "/", "si-LK", short)).toBe("/si");
    expect(localizePathname(config, "/ta", "si-LK", short)).toBe("/si");
  });

  it('"as-needed" also removes an explicit default-locale prefix', () => {
    expect(localizePathname(config, "/en-LK/demo", "en-LK", short)).toBe("/demo");
  });

  it('"never" only removes prefixes', () => {
    expect(localizePathname(config, "/si-LK/demo", "si-LK", { localePrefix: "never" })).toBe(
      "/demo",
    );
    expect(localizePathname(config, "/demo", "ta-LK", { localePrefix: "never" })).toBe("/demo");
  });

  it("keeps trailing slashes and unrelated segments", () => {
    expect(localizePathname(config, "/si-LK/demo/", "ta-LK")).toBe("/ta-LK/demo/");
    expect(localizePathname(config, "/sinhala/si-LK", "ta-LK")).toBe("/ta-LK/sinhala/si-LK");
  });

  it("throws RangeError for a locale outside config.locales", () => {
    const enSi = createLankaConfig({ locales: ["en-LK", "si-LK"], defaultLocale: "en-LK" });
    expect(() => localizePathname(enSi, "/", "ta-LK" as never)).toThrow(RangeError);
    expect(() => localizePathname(enSi, "/", "ta-LK" as never)).toThrow(/en-LK, si-LK/);
  });
});
