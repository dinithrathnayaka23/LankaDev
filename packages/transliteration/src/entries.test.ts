import { describe, expect, it } from "vitest";
import { getSchemeTable, transliterate } from "./index.js";
import {
  createSinglishTransliterator,
  getSinglishTable,
  SINGLISH_SCHEME,
  transliterateSinglish,
} from "./sinhala/index.js";
import {
  createTanglishTransliterator,
  getTanglishTable,
  TANGLISH_SCHEME,
  transliterateTanglish,
} from "./tamil/index.js";

describe("@lankadev/transliteration/sinhala", () => {
  it("matches the root entry for singlish-v1", () => {
    expect(SINGLISH_SCHEME).toBe("singlish-v1");
    expect(transliterateSinglish("shrii laMkaawa")).toBe(
      transliterate("shrii laMkaawa", "singlish-v1"),
    );
    expect(transliterateSinglish("bath", { finalConsonant: "inherent" })).toBe("බත");
    expect(getSinglishTable()).toBe(getSchemeTable("singlish-v1"));
  });

  it("creates incremental transliterators", () => {
    const t = createSinglishTransliterator();
    expect(t.scheme).toBe("singlish-v1");
    expect(t.feed(t.empty(), "kiri").output).toBe("කිරි");
  });
});

describe("@lankadev/transliteration/tamil", () => {
  it("matches the root entry for tanglish-v1", () => {
    expect(TANGLISH_SCHEME).toBe("tanglish-v1");
    expect(transliterateTanglish("vaNakkam")).toBe(transliterate("vaNakkam", "tanglish-v1"));
    expect(getTanglishTable()).toBe(getSchemeTable("tanglish-v1"));
  });

  it("creates incremental transliterators", () => {
    const t = createTanglishTransliterator({ finalConsonant: "inherent" });
    expect(t.scheme).toBe("tanglish-v1");
    expect(t.feed(t.empty(), "naan").output).toBe("நான");
  });
});
