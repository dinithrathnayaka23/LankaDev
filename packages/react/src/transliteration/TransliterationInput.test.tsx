import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState, type ComponentProps, type Ref } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { preloadTransliteration } from "./loader.js";
import { TransliterationInput } from "./TransliterationInput.js";

type Props = Partial<ComponentProps<typeof TransliterationInput>> & { initial?: string };

function Field({ initial = "", ...props }: Props) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <TransliterationInput
        aria-label="text"
        scheme="singlish-v1"
        value={value}
        onChange={setValue}
        {...props}
      />
      <button
        type="button"
        onClick={() => {
          setValue("");
        }}
      >
        clear
      </button>
    </>
  );
}

const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "text" });

beforeAll(async () => {
  await Promise.all([preloadTransliteration("singlish-v1"), preloadTransliteration("tanglish-v1")]);
});

describe("TransliterationInput typing", () => {
  it('types "amma " as Sinhala plus a space, with the caret at the end after each key', async () => {
    const user = userEvent.setup();
    render(<Field />);
    const input = field();
    const seen: [string, number | null][] = [];
    for (const key of ["a", "m", "m", "a", " "]) {
      await user.type(input, key);
      seen.push([input.value, input.selectionStart]);
    }
    expect(seen).toEqual([
      ["අ", 1],
      ["අම්", 3],
      ["අම්ම්", 5],
      ["අම්ම", 4],
      ["අම්ම ", 5],
    ]);
  });

  it("types in the middle of the text and keeps the caret after the word", async () => {
    const user = userEvent.setup();
    render(<Field initial="[] x" />);
    const input = field();
    await user.type(input, "kiri", { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(input.value).toBe("[කිරි] x");
    expect(input.selectionStart).toBe(5);
    expect(input.selectionEnd).toBe(5);
  });

  it("replaces a selection", async () => {
    const user = userEvent.setup();
    render(<Field initial="one two three" />);
    const input = field();
    await user.type(input, "ka", { initialSelectionStart: 4, initialSelectionEnd: 7 });
    expect(input.value).toBe("one ක three");
  });

  it("backspace inside the word removes its last Latin letter", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "kaa{Backspace}");
    expect(field().value).toBe("ක");
    await user.type(field(), "m");
    expect(field().value).toBe("කම්");
  });

  it("backspace after the word is the browser's", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka {Backspace}{Backspace}");
    expect(field().value).toBe("");
  });

  it("Escape turns the word back into Latin", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "mama amma{Escape}");
    expect(field().value).toBe("මම amma");
    expect(field().selectionStart).toBe(7);
  });

  it("Escape without a word is the browser's", () => {
    render(<Field initial="x" />);
    const event = createEvent.keyDown(field(), { key: "Escape" });
    fireEvent(field(), event);
    expect(event.defaultPrevented).toBe(false);
    expect(field().value).toBe("x");
  });

  it("Enter commits the word", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka{Enter}a");
    expect(field().value).toBe("කඅ");
  });

  it("a caret jump commits the word", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka{ArrowLeft}{ArrowRight}a");
    expect(field().value).toBe("කඅ");
  });

  it("leaving the field commits the word", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka");
    await user.tab();
    await user.click(field());
    await user.keyboard("a");
    expect(field().value).toBe("කඅ");
  });

  it("clearing the value from outside ends the word", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka");
    await user.click(screen.getByRole("button", { name: "clear" }));
    await user.type(field(), "a");
    expect(field().value).toBe("අ");
  });

  it("keeps the caret where it was when the parent ignores the change", async () => {
    const user = userEvent.setup();
    render(
      <TransliterationInput
        aria-label="text"
        scheme="singlish-v1"
        value="x"
        onChange={() => undefined}
      />,
    );
    await user.type(field(), "k");
    expect(field().value).toBe("x");
  });

  it("works in fields without a text selection", async () => {
    const user = userEvent.setup();
    render(<Field type="email" />);
    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "text" });
    await user.type(input, "ka");
    expect(input.value).toBe("ක");
  });
});

describe("TransliterationInput paste", () => {
  it("pastes raw text by default", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.click(field());
    await user.paste("amma");
    expect(field().value).toBe("amma");
  });

  it('converts pasted text with pasteMode="transliterate"', async () => {
    const user = userEvent.setup();
    render(<Field pasteMode="transliterate" />);
    await user.click(field());
    await user.paste("mama `OK` hari");
    expect(field().value).toBe("මම OK හරි");
  });

  it("pastes raw text while disabled", async () => {
    const user = userEvent.setup();
    render(<Field pasteMode="transliterate" enabled={false} />);
    await user.click(field());
    await user.paste("amma");
    expect(field().value).toBe("amma");
  });
});

describe("TransliterationInput composition (native IMEs)", () => {
  it("passes composed text through unchanged", () => {
    render(<Field />);
    const input = field();
    fireEvent.compositionStart(input);
    const composing = new InputEvent("beforeinput", {
      inputType: "insertCompositionText",
      data: "ma",
      isComposing: true,
      cancelable: true,
    });
    input.dispatchEvent(composing);
    expect(composing.defaultPrevented).toBe(false);
    // Some engines report isComposing: false; the compositionstart flag still applies.
    const late = new InputEvent("beforeinput", {
      inputType: "insertText",
      data: "a",
      cancelable: true,
    });
    input.dispatchEvent(late);
    expect(late.defaultPrevented).toBe(false);
    fireEvent.change(input, { target: { value: "මා" } });
    fireEvent.compositionEnd(input, { data: "මා" });
    expect(input.value).toBe("මා");
  });

  it("converts again after composition ends", async () => {
    const user = userEvent.setup();
    render(<Field />);
    fireEvent.compositionStart(field());
    fireEvent.compositionEnd(field());
    await user.type(field(), "ka");
    expect(field().value).toBe("ක");
  });

  it("ignores keys pressed during composition", () => {
    render(<Field toggleKey="Escape" />);
    const event = createEvent.keyDown(field(), { key: "Escape", isComposing: true });
    fireEvent(field(), event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("commits on other input types and on insertText without data", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "ka");
    act(() => {
      field().dispatchEvent(
        new InputEvent("beforeinput", { inputType: "insertText", data: null, cancelable: true }),
      );
    });
    await user.type(field(), "a");
    expect(field().value).toBe("කඅ");
  });
});

describe("TransliterationInput enabled and toggleKey", () => {
  it("enabled={false} behaves like a plain input", async () => {
    const user = userEvent.setup();
    render(<Field enabled={false} />);
    await user.type(field(), "amma{Escape}");
    expect(field().value).toBe("amma");
  });

  it("toggleKey switches conversion off and on", async () => {
    const user = userEvent.setup();
    render(<Field toggleKey="Ctrl+Space" />);
    await user.type(field(), "ka{Control>} {/Control}ka{Control>} {/Control}ka");
    expect(field().value).toBe("කkaක");
  });

  it("a new enabled prop resets the toggle", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Field toggleKey="Ctrl+Space" enabled={false} />);
    await user.type(field(), "{Control>} {/Control}ka");
    expect(field().value).toBe("ක");
    rerender(<Field toggleKey="Ctrl+Space" enabled />);
    rerender(<Field toggleKey="Ctrl+Space" enabled={false} />);
    await user.type(field(), "a");
    expect(field().value).toBe("කa");
  });

  it("switching scheme mid-word ends the word", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Field />);
    await user.type(field(), "ka");
    rerender(<Field scheme="tanglish-v1" />);
    await user.type(field(), "a");
    expect(field().value).toBe("කஅ");
    expect(field().lang).toBe("ta");
  });
});

describe("TransliterationInput props", () => {
  it("sets lang from the scheme and turns off autocorrect, autocapitalize and spellcheck", () => {
    render(<Field scheme="tanglish-v1" />);
    const input = field();
    expect(input.lang).toBe("ta");
    expect(input.getAttribute("autocorrect")).toBe("off");
    expect(input.getAttribute("autocapitalize")).toBe("off");
    expect(input.getAttribute("spellcheck")).toBe("false");
  });

  it("lets you override the defaults", () => {
    render(<Field lang="si-LK" spellCheck autoCapitalize="on" />);
    const input = field();
    expect(input.lang).toBe("si-LK");
    expect(input.getAttribute("spellcheck")).toBe("true");
    expect(input.getAttribute("autocapitalize")).toBe("on");
  });

  it('renders a textarea with as="textarea"', async () => {
    const user = userEvent.setup();
    render(<Field as="textarea" rows={3} />);
    const textarea = field() as unknown as HTMLTextAreaElement;
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea.rows).toBe(3);
    await user.type(textarea, "ka{Enter}ma");
    expect(textarea.value).toBe("ක\nම");
  });

  it("forwards object and function refs to the field", () => {
    const objectRef = createRef<HTMLInputElement | HTMLTextAreaElement>();
    const functionRef = vi.fn();
    // Rendered directly: in React 18 a plain function wrapper cannot pass `ref` on.
    const at = (ref: Ref<HTMLInputElement | HTMLTextAreaElement>) => (
      <TransliterationInput
        aria-label="text"
        scheme="singlish-v1"
        value=""
        onChange={() => undefined}
        ref={ref}
      />
    );
    const { rerender, unmount } = render(at(objectRef));
    expect(objectRef.current).toBe(field());
    rerender(at(functionRef));
    expect(functionRef).toHaveBeenLastCalledWith(field());
    unmount();
    expect(functionRef).toHaveBeenLastCalledWith(null);
  });

  it("runs your handlers first and skips its own if you prevent the default", async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn((event: { key: string; preventDefault: () => void }) => {
      if (event.key === "Escape") event.preventDefault();
    });
    const onBlur = vi.fn();
    const onSelect = vi.fn();
    const onPaste = vi.fn();
    const onCompositionStart = vi.fn();
    const onCompositionEnd = vi.fn();
    render(
      <Field
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onSelect={onSelect}
        onPaste={onPaste}
        onCompositionStart={onCompositionStart}
        onCompositionEnd={onCompositionEnd}
      />,
    );
    await user.type(field(), "amma{Escape}");
    expect(field().value).toBe("අම්ම");
    await user.paste("x");
    fireEvent.compositionStart(field());
    fireEvent.compositionEnd(field());
    await user.tab();
    expect(onKeyDown).toHaveBeenCalled();
    expect(onSelect).toHaveBeenCalled();
    expect(onPaste).toHaveBeenCalledTimes(1);
    expect(onCompositionStart).toHaveBeenCalledTimes(1);
    expect(onCompositionEnd).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});
