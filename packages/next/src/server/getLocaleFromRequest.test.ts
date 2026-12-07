import { createLankaConfig } from "@lankadev/core";
import { describe, expect, it } from "vitest";
import { getLocaleFromRequest, type LocaleRequest } from "./getLocaleFromRequest.js";

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});

function request(headers: Record<string, string>, cookies?: Record<string, string>): LocaleRequest {
  return {
    headers: new Headers(headers),
    cookies: cookies && {
      get: (name) => (name in cookies ? { value: cookies[name]! } : undefined),
    },
  };
}

describe("getLocaleFromRequest", () => {
  it("prefers the saved cookie over Accept-Language", () => {
    const req = request({ "accept-language": "ta-LK" }, { LANKA_LOCALE: "si-LK" });
    expect(getLocaleFromRequest(config, req)).toBe("si-LK");
  });

  it("falls back to Accept-Language, by quality, matching the language only", () => {
    expect(
      getLocaleFromRequest(config, request({ "accept-language": "fr;q=1, ta-IN;q=0.8" })),
    ).toBe("ta-LK");
    expect(getLocaleFromRequest(config, request({ "accept-language": "en-US,si;q=0.9" }))).toBe(
      "en-LK",
    );
  });

  it("returns config.fallbackLocale when nothing matches", () => {
    const fallbackTa = createLankaConfig({
      locales: ["en-LK", "ta-LK"],
      defaultLocale: "en-LK",
      fallbackLocale: "ta-LK",
    });
    expect(getLocaleFromRequest(fallbackTa, request({}))).toBe("ta-LK");
    expect(getLocaleFromRequest(fallbackTa, request({ "accept-language": "si, de" }))).toBe(
      "ta-LK",
    );
  });

  it("skips a saved locale the app does not enable", () => {
    const enSi = createLankaConfig({ locales: ["en-LK", "si-LK"], defaultLocale: "en-LK" });
    const req = request({ "accept-language": "si" }, { LANKA_LOCALE: "ta-LK" });
    expect(getLocaleFromRequest(enSi, req)).toBe("si-LK");
  });

  it("normalises a short or garbage cookie value", () => {
    expect(getLocaleFromRequest(config, request({}, { LANKA_LOCALE: "ta" }))).toBe("ta-LK");
    expect(getLocaleFromRequest(config, request({}, { LANKA_LOCALE: "<script>" }))).toBe("en-LK");
  });

  it("reads the raw Cookie header when no parsed cookies are given", () => {
    const req = request({ cookie: "theme=dark; LANKA_LOCALE=ta-LK", "accept-language": "si" });
    expect(getLocaleFromRequest(config, req)).toBe("ta-LK");
    expect(getLocaleFromRequest(config, { headers: new Headers() })).toBe("en-LK");
  });

  it("uses a custom cookie name", () => {
    const req = request({}, { LANKA_LOCALE: "ta-LK", NEXT_LOCALE: "si-LK" });
    expect(getLocaleFromRequest(config, req, { cookieName: "NEXT_LOCALE" })).toBe("si-LK");
    const raw = request({ cookie: "NEXT_LOCALE=si-LK" });
    expect(getLocaleFromRequest(config, raw, { cookieName: "NEXT_LOCALE" })).toBe("si-LK");
  });

  it("accepts a standard Request", () => {
    const req = new Request("https://example.lk/", {
      headers: { "accept-language": "si-LK", cookie: "LANKA_LOCALE=ta-LK" },
    });
    expect(getLocaleFromRequest(config, req)).toBe("ta-LK");
  });
});
