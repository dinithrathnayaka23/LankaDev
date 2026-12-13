import { createLankaConfig, getLocaleInfo, LANKA_LOCALES, type LankaLocale } from "@lankadev/core";
import { formatLKR, type LKRDisplay } from "@lankadev/core/formatting";
import {
  LankaProvider,
  LanguageSwitcher,
  TransliterationInput,
  useLanka,
  type TransliterationScheme,
} from "@lankadev/react";
import { analyzeScripts, detectScript, graphemeLength, toSearchKey } from "@lankadev/unicode";
import { useId, useState } from "react";

const config = createLankaConfig({ locales: LANKA_LOCALES, defaultLocale: "en-LK" });

const SCHEMES: Record<TransliterationScheme, { label: string; lang: string; sample: string }> = {
  "singlish-v1": { label: "Singlish → Sinhala", lang: "si", sample: "ayubowan" },
  "tanglish-v1": { label: "Tanglish → Tamil", lang: "ta", sample: "vaNakkam" },
};

function TransliterationSection() {
  const schemeId = useId();
  const fieldId = useId();
  const helpId = useId();
  const [scheme, setScheme] = useState<TransliterationScheme>("singlish-v1");
  const [text, setText] = useState("");
  const current = SCHEMES[scheme];
  return (
    <section>
      <h2>Transliteration input</h2>
      <label htmlFor={schemeId}>Scheme</label>
      <select
        id={schemeId}
        value={scheme}
        onChange={(event) => {
          setScheme(event.target.value as TransliterationScheme);
        }}
      >
        {Object.entries(SCHEMES).map(([value, option]) => (
          <option key={value} value={value}>
            {option.label}
          </option>
        ))}
      </select>
      <label htmlFor={fieldId}>Type Latin letters</label>
      <TransliterationInput
        id={fieldId}
        as="textarea"
        rows={3}
        lang={current.lang}
        scheme={scheme}
        value={text}
        onChange={setText}
        toggleKey="Ctrl+Space"
        placeholder={`Try "${current.sample}"`}
        aria-describedby={helpId}
      />
      <p id={helpId} className="hint">
        A space or punctuation ends the word. Backspace edits the Latin letters of the current word,
        Escape turns it back into Latin and Ctrl+Space turns conversion off and on.
      </p>
    </section>
  );
}

function UnicodeSection() {
  const fieldId = useId();
  const [text, setText] = useState("ශ්‍රී ලංකාව / இலங்கை / Sri Lanka");
  const breakdown = analyzeScripts(text);
  const rows: [label: string, value: string | number][] = [
    ["detectScript", detectScript(text)],
    [
      "analyzeScripts",
      `sinhala ${breakdown.sinhala}, tamil ${breakdown.tamil}, latin ${breakdown.latin}, other ${breakdown.other}`,
    ],
    ["string.length", text.length],
    ["graphemeLength", graphemeLength(text)],
    ["toSearchKey", toSearchKey(text)],
  ];
  return (
    <section>
      <h2>Script detection</h2>
      <label htmlFor={fieldId}>Text</label>
      <textarea
        id={fieldId}
        rows={2}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      <Results rows={rows} />
    </section>
  );
}

const DISPLAYS: LKRDisplay[] = ["symbol", "code", "name", "narrowSymbol"];

function FormattingSection() {
  const amountId = useId();
  const displayId = useId();
  const { locale } = useLanka();
  const [amount, setAmount] = useState("12500.5");
  const [display, setDisplay] = useState<LKRDisplay>("symbol");
  const value = Number(amount);
  const valid = amount.trim() !== "" && Number.isFinite(value);
  const rows: [label: string, value: string][] = LANKA_LOCALES.map((each: LankaLocale) => [
    `${getLocaleInfo(each).nativeName} (${each})${each === locale ? " ← active" : ""}`,
    valid ? formatLKR(value, { locale: each, display }) : "Enter a number",
  ]);
  return (
    <section>
      <h2>LKR formatting</h2>
      <LanguageSwitcher label="Active locale" />
      <label htmlFor={amountId}>Amount</label>
      <input
        id={amountId}
        type="text"
        inputMode="decimal"
        value={amount}
        onChange={(event) => {
          setAmount(event.target.value);
        }}
      />
      <label htmlFor={displayId}>display</label>
      <select
        id={displayId}
        value={display}
        onChange={(event) => {
          setDisplay(event.target.value as LKRDisplay);
        }}
      >
        {DISPLAYS.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <Results rows={rows} />
    </section>
  );
}

function Results({ rows }: { rows: [label: string, value: string | number][] }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Everything runs in the browser. `syncHtmlLang` is off so the playground does not change the
 * language of the docs page around it.
 */
export function Playground() {
  return (
    <LankaProvider config={config} syncHtmlLang={false}>
      <TransliterationSection />
      <UnicodeSection />
      <FormattingSection />
    </LankaProvider>
  );
}
