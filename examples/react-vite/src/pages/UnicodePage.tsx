import { detectScript, graphemeLength, toSearchKey, truncate } from "@lankadev/unicode";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

const SAMPLE = "ශ්\u{200D}රී ලංකාව / இலங்கை";

export function UnicodePage() {
  const { t } = useTranslation();
  const id = useId();
  const [text, setText] = useState(SAMPLE);
  const rows: [label: string, value: string | number][] = [
    [t("unicode.script"), detectScript(text)],
    [t("unicode.codeUnits"), text.length],
    [t("unicode.graphemes"), graphemeLength(text)],
    [t("unicode.truncated"), truncate(text, 5)],
    [t("unicode.searchKey"), toSearchKey(text)],
  ];
  return (
    <section>
      <h2>{t("unicode.title")}</h2>
      <label htmlFor={id}>{t("unicode.input")}</label>
      <textarea
        id={id}
        value={text}
        rows={3}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
