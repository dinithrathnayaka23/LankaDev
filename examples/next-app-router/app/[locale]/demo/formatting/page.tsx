import { formatDate, formatLKR, formatNumber, formatRelativeTime } from "@lankadev/core/formatting";
import { getLocale, getTranslations } from "next-intl/server";

/** A fixed date, so the static page and its tests do not depend on the build time. */
const INDEPENDENCE_DAY_2026 = new Date("2026-02-04T09:00:00+05:30");

/** Server Component: values are formatted on the server with the route's locale. */
export default async function FormattingPage() {
  const locale = await getLocale();
  const t = await getTranslations("Formatting");
  const rows: [label: string, value: string][] = [
    [t("price"), formatLKR(12500.5, { locale })],
    [t("number"), formatNumber(1234567.891, { locale })],
    [t("date"), formatDate(INDEPENDENCE_DAY_2026, { locale, dateStyle: "full" })],
    [t("relative"), formatRelativeTime(-1, "day", { locale, numeric: "auto" })],
  ];
  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("server")}</p>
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
