import {
  detectScript,
  graphemeLength,
  normalizeSinhalaText,
  toSearchKey,
  truncate,
} from "@lankadev/unicode";
import { getTranslations } from "next-intl/server";

const SAMPLE = "ශ්\u{200D}රී ලංකාව / இலங்கை";
/** Bounds the work done for one request. */
const MAX_LENGTH = 500;

/**
 * Server Component: the text comes from the `?text=` query (a plain GET form) and every value is
 * computed on the server.
 */
export default async function UnicodePage({ searchParams }: PageProps<"/[locale]/demo/unicode">) {
  const t = await getTranslations("Unicode");
  const query = (await searchParams)["text"];
  const text = (typeof query === "string" ? query : SAMPLE).slice(0, MAX_LENGTH);
  const rows: [label: string, value: string | number][] = [
    [t("script"), detectScript(text)],
    [t("codeUnits"), text.length],
    [t("graphemes"), graphemeLength(text)],
    [t("truncated"), truncate(text, 5)],
    [t("searchKey"), toSearchKey(text)],
    [t("normalized"), normalizeSinhalaText(text)],
  ];
  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("server")}</p>
      <form>
        <label htmlFor="unicode-text">{t("input")}</label>
        <input id="unicode-text" type="text" name="text" defaultValue={text} />
        <button type="submit">{t("analyse")}</button>
      </form>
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
