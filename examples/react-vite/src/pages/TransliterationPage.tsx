import { TransliterationInput, useLocale, type TransliterationScheme } from "@lankadev/react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

export function TransliterationPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const schemeId = useId();
  const fieldId = useId();
  const helpId = useId();
  // Start with the scheme for the active language; the user can switch.
  const [scheme, setScheme] = useState<TransliterationScheme>(
    locale === "ta-LK" ? "tanglish-v1" : "singlish-v1",
  );
  const [text, setText] = useState("");
  return (
    <section>
      <h2>{t("transliteration.title")}</h2>
      <label htmlFor={schemeId}>{t("transliteration.scheme")}</label>
      <select
        id={schemeId}
        value={scheme}
        onChange={(event) => {
          setScheme(event.target.value as TransliterationScheme);
        }}
      >
        <option value="singlish-v1">{t("transliteration.singlish")}</option>
        <option value="tanglish-v1">{t("transliteration.tanglish")}</option>
      </select>
      <label htmlFor={fieldId}>{t("transliteration.field")}</label>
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
      <p id={helpId}>{t("transliteration.help")}</p>
    </section>
  );
}
