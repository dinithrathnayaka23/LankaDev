import { describe, expect, it } from "vitest";
import {
  createTransliterator,
  getSchemeTable,
  transliterate,
  TRANSLITERATION_SCHEMES,
  type TransliterationScheme,
} from "./index.js";

const ZWJ = "\u{200D}";
const si = (text: string, options?: Parameters<typeof transliterate>[2]) =>
  transliterate(text, "singlish-v1", options);
const ta = (text: string, options?: Parameters<typeof transliterate>[2]) =>
  transliterate(text, "tanglish-v1", options);

describe("composer rules (singlish-v1)", () => {
  it("uses the inherent a, vowel signs and independent vowels", () => {
    expect(si("ka")).toBe("ක");
    expect(si("kaa")).toBe("කා");
    expect(si("aa")).toBe("ආ");
    expect(si("kia")).toBe("කිඅ");
  });

  it("adds al-lakuna between consonants and at the end of a word", () => {
    expect(si("pansala")).toBe("පන්සල");
    expect(si("bath")).toBe("බත්");
    expect(si("bath", { finalConsonant: "inherent" })).toBe("බත");
    expect(si("bath kaeema", { finalConsonant: "inherent" })).toBe("බත කෑම");
  });

  it("forms yansaya and rakaransaya with ZWJ", () => {
    expect(si("vidyaalaya")).toBe(`විද්${ZWJ}යාලය`);
    expect(si("shrii")).toBe(`ශ්${ZWJ}රී`);
  });

  it("keeps a plain al-lakuna after ර or ය", () => {
    expect(si("kaaryaalaya")).toBe("කාර්යාලය");
    expect(si("karra")).toBe("කර්ර");
    expect(si("ayyaa")).toBe("අය්යා");
  });

  it("does not add al-lakuna before anusvara clusters or specials", () => {
    expect(si("lankaawa")).toBe("ලංකාව");
    expect(si("knka")).toBe("කංක");
    expect(si("kaM")).toBe("කං");
    expect(si("kM")).toBe("කං");
  });

  it("passes non-scheme characters through and ends the word", () => {
    expect(si("mal, kiri!")).toBe("මල්, කිරි!");
    expect(si("මම api 123")).toBe("මම අපි 123");
    expect(si("hari 👍🏽")).toBe("හරි 👍🏽");
    expect(si("qk")).toBe("qක්");
  });
});

describe("composer rules (tanglish-v1)", () => {
  it("uses ந at the start of a word and ன elsewhere", () => {
    expect(ta("naan")).toBe("நான்");
    expect(ta("avan")).toBe("அவன்");
    expect(ta("naan naan")).toBe("நான் நான்");
    expect(ta("(nee)")).toBe("(நீ)");
  });

  it("handles clusters, syllable clusters and aytham", () => {
    expect(ta("nandri")).toBe("நன்றி");
    expect(ta("sri")).toBe("ஸ்ரீ");
    expect(ta("ksri")).toBe("க்ஸ்ரீ");
    expect(ta("aqthu")).toBe("அஃது");
    expect(ta("gnG")).toBe("ஞ்க்");
  });
});

describe("escape delimiter", () => {
  it("keeps text between backticks Latin", () => {
    expect(si("mama `Facebook` balanawaa")).toBe("මම Facebook බලනවා");
    expect(ta("naan `OK` sari")).toBe("நான் OK சரி");
  });

  it("ends the word before escaped text", () => {
    expect(si("bath`x`")).toBe("බත්x");
    expect(ta("`x`naan")).toBe("xநான்");
  });

  it("turns two delimiters into one literal delimiter and escapes an unclosed tail", () => {
    expect(si("``")).toBe("`");
    expect(si("a `rest of it")).toBe("අ rest of it");
  });

  it("supports custom and disabled delimiters", () => {
    expect(si("mama {{OK{{ hari", { escapeDelimiter: "{{" })).toBe("මම OK හරි");
    expect(si("mama |OK| hari", { escapeDelimiter: "|" })).toBe("මම OK හරි");
    expect(si("`ka`", { escapeDelimiter: null })).toBe("`ක`");
  });
});

describe("options and errors", () => {
  it("rejects unknown schemes", () => {
    expect(() => transliterate("a", "pali-v1" as TransliterationScheme)).toThrow(RangeError);
    expect(() => createTransliterator("x" as TransliterationScheme)).toThrow(RangeError);
    expect(() => getSchemeTable("x" as TransliterationScheme)).toThrow(/singlish-v1, tanglish-v1/);
  });

  it("rejects invalid options", () => {
    expect(() => si("a", { escapeDelimiter: "" })).toThrow(RangeError);
    expect(() => si("a", { finalConsonant: "none" as "virama" })).toThrow(RangeError);
    expect(() => createTransliterator("singlish-v1", { escapeDelimiter: "" })).toThrow(RangeError);
  });

  it("lists the built-in schemes", () => {
    expect(TRANSLITERATION_SCHEMES).toEqual(["singlish-v1", "tanglish-v1"]);
    expect(Object.isFrozen(TRANSLITERATION_SCHEMES)).toBe(true);
  });
});

describe("getSchemeTable", () => {
  it("lists vowels, signs, consonants, clusters and specials", () => {
    const table = getSchemeTable("singlish-v1");
    expect(table).toContainEqual({ input: "aa", output: "ආ", kind: "vowel" });
    expect(table).toContainEqual({ input: "aa", output: "ා", kind: "vowel-sign" });
    expect(table.some((row) => row.input === "a" && row.kind === "vowel-sign")).toBe(false);
    expect(table).toContainEqual({ input: "th", output: "ත", kind: "consonant" });
    expect(table).toContainEqual({ input: "nk", output: "ංක", kind: "cluster" });
    expect(table).toContainEqual({ input: "M", output: "ං", kind: "special" });
  });

  it("includes word-initial consonant forms", () => {
    const table = getSchemeTable("tanglish-v1");
    expect(table).toContainEqual({ input: "n", output: "ன", kind: "consonant" });
    expect(table).toContainEqual({ input: "n", output: "ந", kind: "consonant-initial" });
  });

  it("returns the same frozen array on every call", () => {
    const table = getSchemeTable("tanglish-v1");
    expect(getSchemeTable("tanglish-v1")).toBe(table);
    expect(Object.isFrozen(table)).toBe(true);
    expect(Object.isFrozen(table[0])).toBe(true);
  });
});
