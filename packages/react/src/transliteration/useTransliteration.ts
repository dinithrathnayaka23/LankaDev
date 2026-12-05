import type { TransliterationScheme } from "@lankadev/transliteration";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type InputHTMLAttributes,
} from "react";
import { warnDev } from "../env.js";
import {
  activeBuffer,
  applyEdit,
  type ConvertWord,
  type EditorEvent,
  type EditorState,
  type PasteMode,
  type WordBuffer,
} from "./editor.js";
import { matchesHotkey } from "./hotkey.js";
import { getLoadedConverter, preloadTransliteration, SCHEME_LANG } from "./loader.js";

/** A field the transliteration hook can drive. */
export type TransliterationElement = HTMLInputElement | HTMLTextAreaElement;

/** Options for {@link useTransliteration}. */
export interface UseTransliterationOptions {
  /** Input scheme: `"singlish-v1"` (Sinhala) or `"tanglish-v1"` (Tamil). */
  scheme: TransliterationScheme;
  /** The field's value (controlled). */
  value: string;
  /** Called with the new value on every change. */
  onChange: (value: string) => void;
  /** Convert Latin letters as they are typed. Default `true`. A change of this prop resets the toggle. */
  enabled?: boolean | undefined;
  /** `"raw"` (default) pastes text as-is; `"transliterate"` converts pasted Latin text. */
  pasteMode?: PasteMode | undefined;
  /** Hotkey that switches conversion on and off, e.g. `"Ctrl+Space"`. Default: none. */
  toggleKey?: string | null | undefined;
}

/** Props to spread on the `<input>` or `<textarea>`. */
export type TransliterationInputProps<T extends TransliterationElement> = {
  [
    K in
      | "value"
      | "onChange"
      | "onKeyDown"
      | "onPaste"
      | "onSelect"
      | "onBlur"
      | "onCompositionStart"
      | "onCompositionEnd"
      | "lang"
  ]-?: NonNullable<InputHTMLAttributes<T>[K]>;
};

/** Result of {@link useTransliteration}. */
export interface UseTransliterationResult<T extends TransliterationElement> {
  /**
   * Attach to the field. Typed letters are handled by a native `beforeinput` listener on it.
   * A plain `{ current }` object, so it fits `ref` in both the React 18 and 19 typings.
   */
  ref: { readonly current: T | null };
  /** Spread on the field. */
  inputProps: TransliterationInputProps<T>;
  /** Whether conversion is on. */
  enabled: boolean;
  /** Turns conversion on or off. Turning it off commits the current word. */
  setEnabled: (enabled: boolean) => void;
  /** Latin text of the word being typed, for a hint UI. Empty when no word is pending. */
  pendingRaw: string;
  /** Whether the scheme's engine has loaded. Before that, typed letters stay Latin. */
  ready: boolean;
}

const identity: ConvertWord = (raw) => raw;

// useLayoutEffect warns during server rendering in React 18; nothing needs it there.
const useClientLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

function readState(element: TransliterationElement, buffer: WordBuffer | null): EditorState {
  const end = element.value.length;
  return {
    value: element.value,
    selectionStart: element.selectionStart ?? end,
    selectionEnd: element.selectionEnd ?? end,
    buffer,
  };
}

/**
 * Converts the word being typed in an `<input>` or `<textarea>` from Singlish or Tanglish, keeping
 * the caret in place. Native Sinhala/Tamil keyboards and IME composition pass straight through.
 *
 * Typing a Latin letter re-converts the current word. A space, punctuation, Enter, a click, an arrow
 * key or leaving the field commits it. Escape turns the current word back into Latin. Backspace
 * inside the word removes its last Latin letter.
 *
 * The scheme's engine loads with a dynamic `import()`; see {@link preloadTransliteration}.
 *
 * @example
 * ```tsx
 * function Name() {
 *   const [name, setName] = useState("");
 *   const { ref, inputProps, pendingRaw } = useTransliteration<HTMLInputElement>({
 *     scheme: "singlish-v1",
 *     value: name,
 *     onChange: setName,
 *   });
 *   return <input ref={ref} {...inputProps} aria-describedby="hint" />;
 * }
 * ```
 */
export function useTransliteration<T extends TransliterationElement = HTMLInputElement>(
  options: UseTransliterationOptions,
): UseTransliterationResult<T> {
  const { scheme, value, onChange, pasteMode = "raw", toggleKey = null } = options;
  const enabledProp = options.enabled ?? true;
  const ref = useRef<T | null>(null);

  const [enabled, setEnabledState] = useState(enabledProp);
  const [buffer, setBufferState] = useState<WordBuffer | null>(null);
  const [seen, setSeen] = useState({ value, scheme, enabledProp });

  // Adjust state to new props during render (no extra commit): a new `enabled` prop resets the
  // toggle, a new scheme ends the word, and an outside change of the value ends it if the word's
  // output is no longer where it was.
  let current = buffer;
  if (seen.value !== value || seen.scheme !== scheme || seen.enabledProp !== enabledProp) {
    setSeen({ value, scheme, enabledProp });
    if (seen.enabledProp !== enabledProp) setEnabledState(enabledProp);
    const stale =
      seen.scheme !== scheme ||
      (seen.enabledProp !== enabledProp && !enabledProp) ||
      (current !== null &&
        value.slice(current.start, current.start + current.output.length) !== current.output);
    if (current !== null && stale) {
      current = null;
      setBufferState(null);
    }
  }

  // Event handlers write here at once; it is reset to the rendered state after every render.
  const bufferRef = useRef(current);
  const pendingSelection = useRef<{ value: string; start: number; end: number } | null>(null);
  const composing = useRef(false);

  const [, rerender] = useReducer((count: number) => count + 1, 0);
  const convert = getLoadedConverter(scheme);
  useEffect(() => {
    if (getLoadedConverter(scheme) !== undefined) return;
    let active = true;
    preloadTransliteration(scheme).then(
      () => {
        if (active) rerender();
      },
      (error: unknown) => {
        warnDev(
          `Could not load transliteration scheme ${JSON.stringify(scheme)}: ${String(error)}`,
        );
      },
    );
    return () => {
      active = false;
    };
  }, [scheme]);

  const setBuffer = (next: WordBuffer | null) => {
    bufferRef.current = next;
    setBufferState(next);
  };

  const setEnabled = useCallback((next: boolean) => {
    setEnabledState(next);
    if (!next) {
      bufferRef.current = null;
      setBufferState(null);
    }
  }, []);

  /** Runs the editor model; returns whether it changed the value (so the default must be prevented). */
  const apply = (element: T, event: EditorEvent): boolean => {
    const result = applyEdit(readState(element, bufferRef.current), event, convert ?? identity);
    setBuffer(result.state.buffer);
    if (result.handled) {
      pendingSelection.current = {
        value: result.state.value,
        start: result.state.selectionStart,
        end: result.state.selectionEnd,
      };
      onChange(result.state.value);
    }
    return result.handled;
  };

  const commit = () => {
    if (bufferRef.current !== null) setBuffer(null);
  };

  /** Ends the word if the caret left its end (click, arrow key, selection). */
  const commitIfMoved = (element: T) => {
    const state = readState(element, bufferRef.current);
    if (state.buffer !== null && activeBuffer(state) === null) setBuffer(null);
  };

  // Typed text arrives as native `beforeinput`: React's onBeforeInput has no `inputType` and cannot
  // see deletions. Re-attached after every render so the listener always sees current props.
  const onBeforeInput = (element: T, event: InputEvent) => {
    if (!enabled || event.isComposing || composing.current) return;
    let edit: EditorEvent;
    if (event.inputType === "insertText" && event.data !== null) {
      edit = { type: "insert", text: event.data };
    } else if (event.inputType === "deleteContentBackward") {
      edit = { type: "deleteBackward" };
    } else {
      edit = { type: "commit" };
    }
    if (apply(element, edit)) event.preventDefault();
  };

  useClientLayoutEffect(() => {
    bufferRef.current = current;
    const field = ref.current;
    if (field === null) return;
    const selection = pendingSelection.current;
    pendingSelection.current = null;
    // Restore the caret after React wrote the new value (which moves it to the end). Skipped if the
    // value was not accepted, and for fields without a text selection (e.g. type="email").
    if (selection !== null && field.value === selection.value && field.selectionStart !== null) {
      field.setSelectionRange(selection.start, selection.end);
    }
    // Widened to HTMLElement so addEventListener knows "beforeinput" gives an InputEvent.
    const target: HTMLElement = field;
    const listener = (event: InputEvent) => {
      onBeforeInput(field, event);
    };
    target.addEventListener("beforeinput", listener);
    return () => {
      target.removeEventListener("beforeinput", listener);
    };
  });

  const inputProps: TransliterationInputProps<T> = {
    value,
    lang: SCHEME_LANG[scheme],
    onChange: (event) => {
      // Edits the model left to the browser (or every edit when disabled).
      commit();
      onChange(event.currentTarget.value);
    },
    onKeyDown: (event) => {
      if (event.nativeEvent.isComposing) return;
      if (toggleKey !== null && matchesHotkey(event, toggleKey)) {
        event.preventDefault();
        setEnabled(!enabled);
        return;
      }
      if (!enabled) return;
      if (event.key === "Escape") {
        if (apply(event.currentTarget, { type: "revert" })) event.preventDefault();
      } else if (event.key === "Enter") {
        commit();
      }
    },
    onPaste: (event) => {
      if (!enabled) return;
      const text = event.clipboardData.getData("text/plain");
      const edit: EditorEvent = { type: "paste", text, mode: pasteMode };
      if (apply(event.currentTarget, edit)) event.preventDefault();
    },
    onSelect: (event) => {
      commitIfMoved(event.currentTarget);
    },
    onBlur: () => {
      commit();
    },
    onCompositionStart: () => {
      composing.current = true;
      commit();
    },
    onCompositionEnd: () => {
      composing.current = false;
    },
  };

  return {
    ref,
    inputProps,
    enabled,
    setEnabled,
    pendingRaw: current?.raw ?? "",
    ready: convert !== undefined,
  };
}
