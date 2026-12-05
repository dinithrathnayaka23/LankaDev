/** The parts of a keyboard event a hotkey looks at. @internal */
export interface HotkeyEvent {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly metaKey: boolean;
}

/**
 * Whether `event` matches a hotkey such as `"Ctrl+Space"`, `"Alt+T"` or `"Meta+Shift+K"`.
 * Case-insensitive. Modifiers: `Ctrl`, `Alt`, `Shift`, `Meta` (or `Cmd`). `Space` names the space
 * bar. Modifiers must match exactly: `"Ctrl+Space"` does not fire for Ctrl+Shift+Space.
 *
 * @internal
 */
export function matchesHotkey(event: HotkeyEvent, hotkey: string): boolean {
  const parts = hotkey.split("+").map((part) => part.trim().toLowerCase());
  const key = parts.pop();
  const modifiers = new Set(parts);
  const pressed = event.key === " " ? "space" : event.key.toLowerCase();
  return (
    pressed === key &&
    event.ctrlKey === modifiers.has("ctrl") &&
    event.altKey === modifiers.has("alt") &&
    event.shiftKey === modifiers.has("shift") &&
    event.metaKey === (modifiers.has("meta") || modifiers.has("cmd"))
  );
}
