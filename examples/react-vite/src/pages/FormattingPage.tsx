import { useLanka } from "@lankadev/react";
import { useTranslation } from "react-i18next";

/** Formatting follows the active locale; i18next only supplies the labels. */
export function FormattingPage() {
  const { t } = useTranslation();
  const { formatLKR, formatNumber, formatDate, formatRelativeTime } = useLanka();
  const rows: [label: string, value: string][] = [
    [t("formatting.price"), formatLKR(12500.5)],
    [t("formatting.number"), formatNumber(1234567.891)],
    [t("formatting.date"), formatDate(new Date(), { dateStyle: "full" })],
    [t("formatting.relative"), formatRelativeTime(-1, "day", { numeric: "auto" })],
  ];
  return (
    <section>
      <h2>{t("formatting.title")}</h2>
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
