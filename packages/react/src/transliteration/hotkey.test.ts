import { describe, expect, it } from "vitest";
import { matchesHotkey, type HotkeyEvent } from "./hotkey.js";

const press = (key: string, modifiers: Partial<HotkeyEvent> = {}): HotkeyEvent => ({
  key,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  ...modifiers,
});

describe("matchesHotkey", () => {
  it("matches a key with its modifiers, case-insensitively", () => {
    expect(matchesHotkey(press(" ", { ctrlKey: true }), "Ctrl+Space")).toBe(true);
    expect(matchesHotkey(press("T", { altKey: true, shiftKey: true }), "alt + shift + t")).toBe(
      true,
    );
    expect(matchesHotkey(press("k", { metaKey: true }), "Cmd+K")).toBe(true);
    expect(matchesHotkey(press("k", { metaKey: true }), "Meta+K")).toBe(true);
    expect(matchesHotkey(press("F2"), "F2")).toBe(true);
  });

  it("needs the exact modifiers and key", () => {
    expect(matchesHotkey(press(" "), "Ctrl+Space")).toBe(false);
    expect(matchesHotkey(press(" ", { ctrlKey: true, shiftKey: true }), "Ctrl+Space")).toBe(false);
    expect(matchesHotkey(press("a", { ctrlKey: true }), "Ctrl+Space")).toBe(false);
    expect(matchesHotkey(press("k", { metaKey: true }), "Ctrl+K")).toBe(false);
  });
});
