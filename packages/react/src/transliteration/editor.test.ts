import { createSinglishTransliterator } from "@lankadev/transliteration/sinhala";
import { describe, expect, it } from "vitest";
import {
  activeBuffer,
  applyEdit,
  hasWordChar,
  type EditorEvent,
  type EditorState,
  type WordBuffer,
} from "./editor.js";

const singlish = createSinglishTransliterator();
const convert = (raw: string) => singlish.convertWord(raw);

/** A collapsed caret at `caret` (default: the end). */
function at(value: string, caret = value.length, buffer: WordBuffer | null = null): EditorState {
  return { value, selectionStart: caret, selectionEnd: caret, buffer };
}

/** Applies events; an unhandled insert does what the browser would (insert the text). */
function run(state: EditorState, ...events: EditorEvent[]): EditorState {
  return events.reduce((current, event) => {
    const { state: next, handled } = applyEdit(current, event, convert);
    if (handled || event.type !== "insert") return next;
    const caret = next.selectionStart + event.text.length;
    const value =
      next.value.slice(0, next.selectionStart) + event.text + next.value.slice(next.selectionEnd);
    return { value, selectionStart: caret, selectionEnd: caret, buffer: null };
  }, state);
}

const type = (text: string): EditorEvent[] =>
  Array.from(text, (char) => ({ type: "insert", text: char }) as const);
const backspace: EditorEvent = { type: "deleteBackward" };

describe("typing", () => {
  it("converts the word at the end as each key arrives", () => {
    let state = at("");
    const outputs: string[] = [];
    for (const event of type("amma")) {
      state = run(state, event);
      outputs.push(state.value);
    }
    expect(outputs).toEqual(["අ", "අම්", "අම්ම්", "අම්ම"]);
    expect(state.buffer).toEqual({ raw: "amma", start: 0, output: "අම්ම" });
    expect(state.selectionStart).toBe(4);
  });

  it("lets a later key change earlier output", () => {
    expect(run(at(""), ...type("t")).value).toBe("ට්");
    expect(run(at(""), ...type("th")).value).toBe("ත්");
  });

  it("commits the word on a space or punctuation and starts a new one", () => {
    const state = run(at(""), ...type("mama gedara."));
    expect(state.value).toBe("මම ගෙදර.");
    expect(state.buffer).toBeNull();
    expect(state.selectionStart).toBe(state.value.length);
  });

  it("types in the middle of existing text and keeps the caret after the word", () => {
    const state = run(at("[] x", 1), ...type("kiri"));
    expect(state.value).toBe("[කිරි] x");
    expect(state.selectionStart).toBe(5);
    expect(state.selectionEnd).toBe(5);
  });

  it("replaces a selection with the new word", () => {
    const selected: EditorState = { ...at("one two three"), selectionStart: 4, selectionEnd: 7 };
    const state = run(selected, ...type("ka"));
    expect(state.value).toBe("one ක three");
    expect(state.selectionStart).toBe(5);
  });

  it("replaces a selection with a non-letter only when told to insert mixed text", () => {
    const selected: EditorState = { ...at("abc"), selectionStart: 0, selectionEnd: 3 };
    const result = applyEdit(selected, { type: "insert", text: "ka " }, convert);
    expect(result.handled).toBe(true);
    expect(result.state.value).toBe("ක ");
  });

  it("leaves text without Latin letters to the browser and commits the word", () => {
    const typing = run(at(""), ...type("ka"));
    const result = applyEdit(typing, { type: "insert", text: "1" }, convert);
    expect(result).toEqual({ state: { ...typing, buffer: null }, handled: false });
    expect(applyEdit(at("x"), { type: "insert", text: "ම" }, convert).handled).toBe(false);
  });

  it("starts a new word after a caret jump", () => {
    const typing = run(at(""), ...type("ka"));
    const moved = { ...typing, selectionStart: 0, selectionEnd: 0 };
    const state = run(moved, ...type("ma"));
    expect(state.value).toBe("මක");
    expect(state.buffer).toEqual({ raw: "ma", start: 0, output: "ම" });
  });

  it("starts a new word if the value changed under the buffer", () => {
    const typing = run(at(""), ...type("ka"));
    const changed = { ...typing, value: "X" };
    expect(run(changed, ...type("a")).value).toBe("Xඅ");
  });
});

describe("backspace", () => {
  it("removes the last Latin letter of the word and re-converts", () => {
    const state = run(at(""), ...type("kaa"), backspace);
    expect(state.value).toBe("ක");
    expect(state.buffer?.raw).toBe("ka");
    expect(run(state, ...type("m")).value).toBe("කම්");
  });

  it("removes the word when its last letter goes", () => {
    const state = run(at("x "), ...type("k"), backspace);
    expect(state).toEqual(at("x "));
  });

  it("works on a word in the middle of the text", () => {
    const state = run(at("[]", 1), ...type("kaa"), backspace);
    expect(state.value).toBe("[ක]");
    expect(state.selectionStart).toBe(2);
  });

  it("is left to the browser outside a word", () => {
    const typing = run(at(""), ...type("ka "));
    expect(applyEdit(typing, backspace, convert)).toEqual({ state: typing, handled: false });
    const selected: EditorState = { ...run(at(""), ...type("ka")), selectionStart: 0 };
    expect(applyEdit(selected, backspace, convert).handled).toBe(false);
  });
});

describe("revert (Escape)", () => {
  it("turns the word back into Latin and commits it", () => {
    const state = run(at("x "), ...type("amma"), { type: "revert" });
    expect(state).toEqual(at("x amma"));
  });

  it("does nothing without a word", () => {
    const state = at("abc");
    expect(applyEdit(state, { type: "revert" }, convert)).toEqual({ state, handled: false });
  });
});

describe("commit", () => {
  it("ends the word and leaves the value alone", () => {
    const typing = run(at(""), ...type("ka"));
    const result = applyEdit(typing, { type: "commit" }, convert);
    expect(result).toEqual({ state: { ...typing, buffer: null }, handled: false });
  });
});

describe("paste", () => {
  it("is left to the browser in raw mode", () => {
    const typing = run(at(""), ...type("ka"));
    const result = applyEdit(typing, { type: "paste", text: "amma", mode: "raw" }, convert);
    expect(result).toEqual({ state: { ...typing, buffer: null }, handled: false });
  });

  it("converts pasted text in transliterate mode", () => {
    const selected: EditorState = { ...at("[old]"), selectionStart: 1, selectionEnd: 4 };
    const event: EditorEvent = { type: "paste", text: "mama `OK` hari", mode: "transliterate" };
    const result = applyEdit(selected, event, convert);
    expect(result.handled).toBe(true);
    expect(result.state.value).toBe("[මම OK හරි]");
    expect(result.state.selectionStart).toBe(10);
    expect(result.state.buffer).toBeNull();
  });

  it("leaves pasted text without Latin letters to the browser", () => {
    const event: EditorEvent = { type: "paste", text: "මම 12", mode: "transliterate" };
    expect(applyEdit(at(""), event, convert).handled).toBe(false);
  });
});

describe("helpers", () => {
  it("hasWordChar finds ASCII letters only", () => {
    expect(hasWordChar("12 ab")).toBe(true);
    expect(hasWordChar("12 .é")).toBe(false);
  });

  it("activeBuffer needs a collapsed caret at the end of matching output", () => {
    const buffer: WordBuffer = { raw: "ka", start: 1, output: "ක" };
    expect(activeBuffer(at("xක", 2, buffer))).toBe(buffer);
    expect(activeBuffer(at("xක", 1, buffer))).toBeNull();
    expect(activeBuffer({ ...at("xක", 2, buffer), selectionStart: 1 })).toBeNull();
    expect(activeBuffer(at("xකා", 2, buffer))).toBe(buffer);
    expect(activeBuffer(at("xම", 2, buffer))).toBeNull();
    expect(activeBuffer(at("xක"))).toBeNull();
  });
});
