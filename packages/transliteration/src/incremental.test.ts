import { describe, expect, it } from "vitest";
import { createTransliterator, transliterate } from "./index.js";

describe("createTransliterator", () => {
  const t = createTransliterator("singlish-v1");

  it("starts empty and exposes its scheme", () => {
    expect(t.scheme).toBe("singlish-v1");
    expect(t.empty()).toEqual({ raw: "", output: "" });
  });

  it("re-derives earlier output when a later key changes it", () => {
    let state = t.feed(t.empty(), "t");
    expect(state.output).toBe("ට්");
    state = t.feed(state, "h");
    expect(state.output).toBe("ත්");
    state = t.feed(state, "a");
    expect(state).toEqual({ raw: "tha", output: "ත" });
  });

  it("accepts pasted chunks", () => {
    expect(t.feed(t.empty(), "mama gedara").output).toBe("මම ගෙදර");
  });

  it("never mutates states and returns frozen ones", () => {
    const before = t.feed(t.empty(), "ka");
    const after = t.feed(before, "i");
    expect(before).toEqual({ raw: "ka", output: "ක" });
    expect(after.raw).toBe("kai");
    expect(Object.isFrozen(after)).toBe(true);
  });

  it("returns the same state for an empty chunk", () => {
    const state = t.feed(t.empty(), "ka");
    expect(t.feed(state, "")).toBe(state);
  });

  it("backspace removes the last character and re-derives", () => {
    const state = t.feed(t.empty(), "kaa");
    expect(t.backspace(state)).toEqual({ raw: "ka", output: "ක" });
    expect(t.backspace(t.backspace(t.backspace(state)))).toEqual(t.empty());
    expect(t.backspace(t.empty())).toBe(t.empty());
  });

  it("backspace removes a whole surrogate pair", () => {
    const state = t.feed(t.empty(), "hari 👍");
    expect(t.backspace(state).raw).toBe("hari ");
  });

  it("backspace removes a lone surrogate", () => {
    const state = t.feed(t.empty(), "\u{DC00}");
    expect(t.backspace(state)).toEqual(t.empty());
  });

  it("convertWord uses the transliterator's options", () => {
    const inherent = createTransliterator("tanglish-v1", { finalConsonant: "inherent" });
    expect(inherent.convertWord("naan")).toBe("நான");
    expect(inherent.feed(inherent.empty(), "naan").output).toBe("நான");
    expect(createTransliterator("tanglish-v1").convertWord("naan")).toBe(
      transliterate("naan", "tanglish-v1"),
    );
  });

  it("honours escapeDelimiter: null", () => {
    const raw = createTransliterator("singlish-v1", { escapeDelimiter: null });
    expect(raw.convertWord("`ka`")).toBe("`ක`");
  });
});
