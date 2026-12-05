/**
 * Pure edit model for the transliteration input. No DOM: every function takes the field's value,
 * selection and word buffer and returns the next ones.
 *
 * The buffer is the Latin text of the word being typed and where its converted output sits in the
 * value. Typing a Latin letter at the end of the buffer re-converts the whole word, so a later key can
 * change earlier output (`t` → `ට්`, then `th` → `ත්`). Anything else commits the word.
 *
 * @internal
 */

/** Converts one word of Latin input to the target script. */
export type ConvertWord = (raw: string) => string;

/** How pasted text is handled. */
export type PasteMode = "raw" | "transliterate";

/** The word being typed: Latin `raw` text, shown as `output` starting at `start` in the value. */
export interface WordBuffer {
  readonly raw: string;
  readonly start: number;
  readonly output: string;
}

/** A text field's value, selection and word buffer. */
export interface EditorState {
  readonly value: string;
  readonly selectionStart: number;
  readonly selectionEnd: number;
  readonly buffer: WordBuffer | null;
}

/** Something the user did. */
export type EditorEvent =
  | { readonly type: "insert"; readonly text: string }
  | { readonly type: "deleteBackward" }
  | { readonly type: "revert" }
  | { readonly type: "commit" }
  | { readonly type: "paste"; readonly text: string; readonly mode: PasteMode };

/**
 * The next state. `handled: false` means the model did not change the value: let the browser do
 * its default action (which keeps native undo), with the buffer already committed.
 */
export interface EditResult {
  readonly state: EditorState;
  readonly handled: boolean;
}

/** Letters that can be part of a scheme key. */
const WORD_CHAR = /^[A-Za-z]$/;

/** Whether `text` contains a character the scheme converts. */
export function hasWordChar(text: string): boolean {
  return Array.from(text).some((char) => WORD_CHAR.test(char));
}

/**
 * The buffer, if typing can still extend it: the caret is collapsed at its end and the value still
 * shows its output there. A click, arrow key or outside change of the value ends the buffer.
 */
export function activeBuffer(state: EditorState): WordBuffer | null {
  const { buffer, value, selectionStart, selectionEnd } = state;
  if (buffer === null) return null;
  const end = buffer.start + buffer.output.length;
  const caretAtEnd = selectionStart === end && selectionEnd === end;
  return caretAtEnd && value.slice(buffer.start, end) === buffer.output ? buffer : null;
}

function replace(value: string, start: number, end: number, text: string): string {
  return value.slice(0, start) + text + value.slice(end);
}

function committed(state: EditorState): EditorState {
  return state.buffer === null ? state : { ...state, buffer: null };
}

function unhandled(state: EditorState): EditResult {
  return { state: committed(state), handled: false };
}

/** Writes `raw`'s output over `[start, end)` and puts the caret after it. */
function writeWord(
  value: string,
  start: number,
  end: number,
  raw: string,
  convert: ConvertWord,
): EditorState {
  const output = convert(raw);
  const caret = start + output.length;
  return {
    value: replace(value, start, end, output),
    selectionStart: caret,
    selectionEnd: caret,
    buffer: { raw, start, output },
  };
}

function insertChar(state: EditorState, char: string, convert: ConvertWord): EditorState {
  const { value, selectionStart, selectionEnd } = state;
  if (!WORD_CHAR.test(char)) {
    const caret = selectionStart + char.length;
    return {
      value: replace(value, selectionStart, selectionEnd, char),
      selectionStart: caret,
      selectionEnd: caret,
      buffer: null,
    };
  }
  const buffer = activeBuffer(state);
  if (buffer === null) {
    return writeWord(value, selectionStart, selectionEnd, char, convert);
  }
  const end = buffer.start + buffer.output.length;
  return writeWord(value, buffer.start, end, buffer.raw + char, convert);
}

function insert(state: EditorState, text: string, convert: ConvertWord): EditResult {
  if (!hasWordChar(text)) return unhandled(state);
  let next = state;
  for (const char of text) next = insertChar(next, char, convert);
  return { state: next, handled: true };
}

function deleteBackward(state: EditorState, convert: ConvertWord): EditResult {
  const buffer = activeBuffer(state);
  if (buffer === null) return unhandled(state);
  const end = buffer.start + buffer.output.length;
  // `raw` only holds ASCII letters, so one UTF-16 unit is one character.
  const raw = buffer.raw.slice(0, -1);
  if (raw === "") {
    return {
      state: {
        value: replace(state.value, buffer.start, end, ""),
        selectionStart: buffer.start,
        selectionEnd: buffer.start,
        buffer: null,
      },
      handled: true,
    };
  }
  return { state: writeWord(state.value, buffer.start, end, raw, convert), handled: true };
}

function revert(state: EditorState): EditResult {
  const buffer = activeBuffer(state);
  if (buffer === null) return unhandled(state);
  const caret = buffer.start + buffer.raw.length;
  return {
    state: {
      value: replace(state.value, buffer.start, buffer.start + buffer.output.length, buffer.raw),
      selectionStart: caret,
      selectionEnd: caret,
      buffer: null,
    },
    handled: true,
  };
}

function paste(
  state: EditorState,
  text: string,
  mode: PasteMode,
  convert: ConvertWord,
): EditResult {
  if (mode === "raw" || !hasWordChar(text)) return unhandled(state);
  const output = convert(text);
  const caret = state.selectionStart + output.length;
  return {
    state: {
      value: replace(state.value, state.selectionStart, state.selectionEnd, output),
      selectionStart: caret,
      selectionEnd: caret,
      buffer: null,
    },
    handled: true,
  };
}

/**
 * Applies one event.
 *
 * - `insert`: Latin letters extend or start the word at the caret (replacing any selection); other
 *   characters commit it. Text without Latin letters is left to the browser.
 * - `deleteBackward`: inside the word, drops its last Latin letter and re-converts.
 * - `revert`: replaces the word's output with its Latin text (the Escape key).
 * - `commit`: ends the word and changes nothing.
 * - `paste`: `"raw"` is left to the browser; `"transliterate"` converts the pasted text.
 */
export function applyEdit(
  state: EditorState,
  event: EditorEvent,
  convert: ConvertWord,
): EditResult {
  switch (event.type) {
    case "insert":
      return insert(state, event.text, convert);
    case "deleteBackward":
      return deleteBackward(state, convert);
    case "revert":
      return revert(state);
    case "commit":
      return unhandled(state);
    case "paste":
      return paste(state, event.text, event.mode, convert);
  }
}
