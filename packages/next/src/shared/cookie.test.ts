import { describe, expect, it } from "vitest";
import { LANKA_LOCALE_COOKIE, readCookieHeader } from "./cookie.js";

describe("LANKA_LOCALE_COOKIE", () => {
  it("is a stable name", () => {
    expect(LANKA_LOCALE_COOKIE).toBe("LANKA_LOCALE");
  });
});

describe("readCookieHeader", () => {
  it("reads a cookie among others, trimming spaces", () => {
    expect(readCookieHeader("a=1; LANKA_LOCALE=si-LK ; b=2", "LANKA_LOCALE")).toBe("si-LK");
  });

  it("decodes percent-encoding", () => {
    expect(readCookieHeader("x=ta%2DLK", "x")).toBe("ta-LK");
  });

  it("returns the first match", () => {
    expect(readCookieHeader("x=si-LK; x=ta-LK", "x")).toBe("si-LK");
  });

  it("returns undefined for a missing header, a missing cookie or a pair without '='", () => {
    expect(readCookieHeader(null, "x")).toBeUndefined();
    expect(readCookieHeader("", "x")).toBeUndefined();
    expect(readCookieHeader("y=1; x", "x")).toBeUndefined();
    expect(readCookieHeader("xx=1", "x")).toBeUndefined();
  });

  it("returns undefined for malformed percent-encoding", () => {
    expect(readCookieHeader("x=%E0%A4", "x")).toBeUndefined();
  });

  it("reads at most 64 pairs", () => {
    const filler = Array.from({ length: 64 }, (_, i) => `c${i}=1`).join("; ");
    expect(readCookieHeader(`${filler}; x=si-LK`, "x")).toBeUndefined();
    expect(readCookieHeader(`x=si-LK; ${filler}`, "x")).toBe("si-LK");
  });
});
