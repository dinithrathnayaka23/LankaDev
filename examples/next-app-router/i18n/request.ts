import { hasLocale, type Messages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale: override }) => {
  // The [locale] root segment decides. Route handlers pass the locale explicitly (`override`).
  const requested = override ?? (await rootParams.locale());
  // A segment that is not a locale (for example /favicon.ico) is not found.
  if (!hasLocale(routing.locales, requested)) notFound();
  const messages = (await import(`../messages/${requested}.json`)) as { default: Messages };
  return { locale: requested, messages: messages.default };
});
