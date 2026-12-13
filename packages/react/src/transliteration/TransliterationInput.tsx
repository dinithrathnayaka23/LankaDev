import {
  forwardRef,
  useCallback,
  type ForwardedRef,
  type InputHTMLAttributes,
  type SyntheticEvent,
  type TextareaHTMLAttributes,
} from "react";
import {
  useTransliteration,
  type TransliterationElement,
  type UseTransliterationOptions,
} from "./useTransliteration.js";

/**
 * Props for {@link TransliterationInput}: the hook's options plus native `<input>` props, or
 * native `<textarea>` props (such as `rows`) with `as="textarea"`.
 */
export type TransliterationInputComponentProps = UseTransliterationOptions &
  (
    | (Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> & {
        /** Render a `<textarea>` instead of an `<input>`. Default `"input"`. */
        as?: "input" | undefined;
      })
    | (Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange"> & {
        as: "textarea";
      })
  );

/** The props as one shape, for picking out the handlers. */
type AnyFieldProps = UseTransliterationOptions &
  Omit<InputHTMLAttributes<TransliterationElement>, "value" | "defaultValue" | "onChange"> & {
    as?: "input" | "textarea" | undefined;
  };

/** Runs your handler first; ours is skipped if yours called `preventDefault()`. */
function chain<E extends SyntheticEvent>(
  yours: ((event: E) => void) | undefined,
  ours: (event: E) => void,
): (event: E) => void {
  return (event) => {
    yours?.(event);
    if (!event.defaultPrevented) ours(event);
  };
}

function assignRef<T>(ref: ForwardedRef<T>, node: T | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref !== null) ref.current = node;
}

/**
 * A controlled `<input>` (or `<textarea>`) that converts Singlish or Tanglish as you type.
 * See {@link useTransliteration} for the typing rules.
 *
 * Sets `lang` from the scheme (`si` or `ta`) and turns off `autoCorrect`, `autoCapitalize` and
 * `spellCheck`; pass your own values to override them. The ref points at the field.
 *
 * @example
 * ```tsx
 * const [text, setText] = useState("");
 * <label>
 *   Name
 *   <TransliterationInput scheme="singlish-v1" value={text} onChange={setText} />
 * </label>
 * ```
 */
export const TransliterationInput = forwardRef<
  TransliterationElement,
  TransliterationInputComponentProps
>(function TransliterationInput(props, forwardedRef) {
  const {
    scheme,
    value,
    onChange,
    enabled,
    pasteMode,
    toggleKey,
    as = "input",
    onKeyDown,
    onPaste,
    onSelect,
    onBlur,
    onCompositionStart,
    onCompositionEnd,
    ...rest
  } = props as AnyFieldProps;
  const { ref, inputProps } = useTransliteration<TransliterationElement>({
    scheme,
    value,
    onChange,
    enabled,
    pasteMode,
    toggleKey,
  });

  const setRef = useCallback(
    (node: TransliterationElement | null) => {
      (ref as { current: TransliterationElement | null }).current = node;
      assignRef(forwardedRef, node);
    },
    [ref, forwardedRef],
  );

  const fieldProps = {
    autoCorrect: "off",
    autoCapitalize: "off",
    spellCheck: false,
    ...rest,
    lang: rest.lang ?? inputProps.lang,
    value: inputProps.value,
    onChange: inputProps.onChange,
    onKeyDown: chain(onKeyDown, inputProps.onKeyDown),
    onPaste: chain(onPaste, inputProps.onPaste),
    onSelect: chain(onSelect, inputProps.onSelect),
    onBlur: chain(onBlur, inputProps.onBlur),
    onCompositionStart: chain(onCompositionStart, inputProps.onCompositionStart),
    onCompositionEnd: chain(onCompositionEnd, inputProps.onCompositionEnd),
  };

  return as === "textarea" ? (
    <textarea {...fieldProps} ref={setRef} />
  ) : (
    <input {...fieldProps} ref={setRef} />
  );
});
