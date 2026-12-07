"use client";

import {
  preloadTransliteration,
  TransliterationInput,
  useLocale,
  type TransliterationScheme,
} from "@lankadev/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";

/** Client Component: typing needs state and event handlers. */
export function TransliterationDemo() {
  const t = useTranslations("Input");
  const locale = useLocale();
  const schemeId = useId();
  const fieldId = useId();
  const helpId = useId();
  // Start with the scheme for the active language; the user can switch.
  const [scheme, setScheme] = useState<TransliterationScheme>(
    locale === "ta-LK" ? "tanglish-v1" : "singlish-v1",
  );
  const [text, setText] = useState("");

  // Each scheme is a separate chunk. Load it as soon as the page mounts; until it arrives, typing
  // stays Latin. `data-ready` tells end-to-end tests when the input converts.
  const [loaded, setLoaded] = useState<TransliterationScheme | null>(null);
  useEffect(() => {
    let current = true;
    void preloadTransliteration(scheme).then(() => {
      if (current) setLoaded(scheme);
    });
    return () => {
      current = false;
    };
  }, [scheme]);

  return (
    <section data-ready={loaded === scheme}>
      <h2>{t("title")}</h2>
      <label htmlFor={schemeId}>{t("scheme")}</label>
      <select
        id={schemeId}
        value={scheme}
        onChange={(event) => {
          setScheme(event.target.value as TransliterationScheme);
        }}
      >
        <option value="singlish-v1">{t("singlish")}</option>
        <option value="tanglish-v1">{t("tanglish")}</option>
      </select>
      <label htmlFor={fieldId}>{t("field")}</label>
      <TransliterationInput
        id={fieldId}
        as="textarea"
        rows={4}
        scheme={scheme}
        value={text}
        onChange={setText}
        toggleKey="Ctrl+Space"
        aria-describedby={helpId}
      />
      <p id={helpId}>{t("help")}</p>
    </section>
  );
}
