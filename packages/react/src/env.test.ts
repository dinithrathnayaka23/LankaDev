import { afterEach, describe, expect, it, vi } from "vitest";
import { isDevelopment, warnDev } from "./env.js";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("isDevelopment", () => {
  it("is true outside production", () => {
    vi.stubEnv("NODE_ENV", "test");
    expect(isDevelopment()).toBe(true);
  });

  it("is false in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDevelopment()).toBe(false);
  });

  it("is true when process does not exist", () => {
    vi.stubGlobal("process", undefined);
    const result = isDevelopment();
    vi.unstubAllGlobals();
    expect(result).toBe(true);
  });
});

describe("warnDev", () => {
  it("warns with a prefix in development and stays silent in production", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    warnDev("hello");
    expect(warn).toHaveBeenCalledWith("[lankadev] hello");
    vi.stubEnv("NODE_ENV", "production");
    warnDev("quiet");
    expect(warn).toHaveBeenCalledOnce();
  });
});
