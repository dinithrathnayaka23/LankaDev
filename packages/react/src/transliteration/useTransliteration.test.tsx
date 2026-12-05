// Runs in its own module scope, so no scheme is loaded when this file starts.
import type { TransliterationScheme } from "@lankadev/transliteration";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { getLoadedConverter, preloadTransliteration } from "./loader.js";
import { useTransliteration } from "./useTransliteration.js";

function Field({ scheme = "tanglish-v1" }: { scheme?: TransliterationScheme }) {
  const [value, setValue] = useState("");
  const { ref, inputProps, pendingRaw, ready, enabled, setEnabled } = useTransliteration({
    scheme,
    value,
    onChange: setValue,
  });
  return (
    <>
      <input aria-label="text" ref={ref} {...inputProps} />
      <p data-testid="hint">{pendingRaw}</p>
      <p data-testid="ready">{String(ready)}</p>
      <p data-testid="enabled">{String(enabled)}</p>
      <button
        type="button"
        onClick={() => {
          setEnabled(!enabled);
        }}
      >
        toggle
      </button>
    </>
  );
}

const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "text" });
const hint = () => screen.getByTestId("hint").textContent;
const ready = () => screen.getByTestId("ready").textContent;
const enabled = () => screen.getByTestId("enabled").textContent;

let warn: MockInstance<typeof console.warn> | undefined;
afterEach(() => {
  warn?.mockRestore();
  warn = undefined;
});

describe("lazy loading", () => {
  it("keeps letters Latin until the scheme loads, then converts the whole word", async () => {
    const user = userEvent.setup();
    expect(getLoadedConverter("tanglish-v1")).toBeUndefined();
    render(<Field />);
    expect(ready()).toBe("false");
    // Typed synchronously, before the dynamic import can resolve.
    act(() => {
      field().dispatchEvent(
        new InputEvent("beforeinput", { inputType: "insertText", data: "n", cancelable: true }),
      );
    });
    expect(field().value).toBe("n");
    expect(hint()).toBe("n");
    await waitFor(() => {
      expect(ready()).toBe("true");
    });
    await user.type(field(), "aan");
    expect(field().value).toBe("நான்");
  });

  it("is fine if the field unmounts before the scheme loads", async () => {
    const { unmount } = render(<Field scheme="singlish-v1" />);
    unmount();
    await preloadTransliteration("singlish-v1");
    expect(getLoadedConverter("singlish-v1")).toBeDefined();
  });

  it("shares one load between callers and resolves at once when loaded", async () => {
    await expect(
      Promise.all([preloadTransliteration("tanglish-v1"), preloadTransliteration("tanglish-v1")]),
    ).resolves.toEqual([undefined, undefined]);
    await expect(preloadTransliteration("tanglish-v1")).resolves.toBeUndefined();
  });

  it("rejects an unknown scheme every time and the hook warns", async () => {
    const bad = "pali-v1" as TransliterationScheme;
    const first = preloadTransliteration(bad);
    const second = preloadTransliteration(bad);
    await expect(first).rejects.toThrow(RangeError);
    await expect(second).rejects.toThrow(RangeError);
    await expect(preloadTransliteration(bad)).rejects.toThrow(/pali-v1/);

    warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<Field scheme={bad} />);
    await waitFor(() => {
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('scheme "pali-v1"'));
    });
    expect(ready()).toBe("false");
  });
});

describe("useTransliteration result", () => {
  it("reports the pending Latin word for a hint", async () => {
    const user = userEvent.setup();
    await preloadTransliteration("tanglish-v1");
    render(<Field />);
    await user.type(field(), "vaNakkam");
    expect(hint()).toBe("vaNakkam");
    expect(field().value).toBe("வணக்கம்");
    await user.type(field(), " ");
    expect(hint()).toBe("");
  });

  it("setEnabled(false) commits the word and stops converting", async () => {
    const user = userEvent.setup();
    render(<Field />);
    await user.type(field(), "naan");
    await user.click(screen.getByRole("button", { name: "toggle" }));
    expect(enabled()).toBe("false");
    expect(hint()).toBe("");
    await user.type(field(), "x");
    expect(field().value).toBe("நான்x");
    await user.click(screen.getByRole("button", { name: "toggle" }));
    expect(enabled()).toBe("true");
    await user.type(field(), " naan");
    expect(field().value).toBe("நான்x நான்");
  });

  it("does nothing until the ref is attached", () => {
    function Detached() {
      const [value, setValue] = useState("");
      const { inputProps } = useTransliteration({
        scheme: "tanglish-v1",
        value,
        onChange: setValue,
      });
      return <input aria-label="text" {...inputProps} />;
    }
    render(<Detached />);
    const event = new InputEvent("beforeinput", {
      inputType: "insertText",
      data: "n",
      cancelable: true,
    });
    field().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});
