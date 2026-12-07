import { expect, test } from "@playwright/test";
import { messages } from "./fixtures";

test.describe("GET /api/greeting (getLocaleFromRequest)", () => {
  test("uses Accept-Language when no choice is saved", async ({ request }) => {
    const response = await request.get("/api/greeting", {
      headers: { "accept-language": "fr, ta;q=0.8" },
    });
    expect(await response.json()).toMatchObject({
      locale: "ta-LK",
      greeting: messages["ta-LK"].Home.title,
    });
  });

  test("prefers the saved cookie", async ({ request }) => {
    const response = await request.get("/api/greeting", {
      headers: { "accept-language": "ta", cookie: "LANKA_LOCALE=si-LK" },
    });
    expect(await response.json()).toMatchObject({
      locale: "si-LK",
      greeting: messages["si-LK"].Home.title,
    });
  });

  test("falls back to English", async ({ request }) => {
    const response = await request.get("/api/greeting", { headers: { "accept-language": "de" } });
    const body = (await response.json()) as { locale: string; price: string };
    expect(body.locale).toBe("en-LK");
    expect(body.price).toContain("12,500.50");
  });
});
