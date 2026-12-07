import { formatLKR } from "@lankadev/core/formatting";
import { getLocaleFromRequest } from "@lankadev/next/server";
import { getTranslations } from "next-intl/server";
import type { NextRequest } from "next/server";
import { lankaConfig } from "../../../lanka";

/**
 * A route handler has no locale in its URL: pick one from the saved cookie or Accept-Language.
 * `GET /api/greeting` returns `{ locale, greeting, price }`.
 */
export async function GET(request: NextRequest) {
  const locale = getLocaleFromRequest(lankaConfig, request);
  const t = await getTranslations({ locale, namespace: "Home" });
  return Response.json(
    { locale, greeting: t("title"), price: formatLKR(12500.5, { locale }) },
    { headers: { Vary: "Accept-Language, Cookie" } },
  );
}
