import { expect, messages, open, prefix, test, type AppLocale } from "./fixtures";

const routes = [
  { path: "", heading: (locale: AppLocale) => messages[locale].Home.title },
  { path: "/demo/formatting", heading: (locale: AppLocale) => messages[locale].Formatting.title },
  { path: "/demo/unicode", heading: (locale: AppLocale) => messages[locale].Unicode.title },
  { path: "/demo/input", heading: (locale: AppLocale) => messages[locale].Input.title },
];

for (const locale of Object.keys(messages) as AppLocale[]) {
  for (const route of routes) {
    const url = `${prefix[locale]}${route.path}` || "/";
    test(`${url} renders ${locale} without errors`, async ({ page }) => {
      await open(page, url);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 2 })).toHaveText(route.heading(locale));
      await expect(
        page.getByRole("combobox", { name: messages[locale].Layout.language }),
      ).toHaveValue(locale);
    });
  }
}

test("formats values on the server for the route locale", async ({ page }) => {
  await page.goto("/si/demo/formatting");
  const values = page.getByRole("definition");
  await expect(values.first()).toContainText("12,500.50");
  await expect(values.nth(2)).toContainText("2026");
});

test("analyses Unicode text on the server from the query", async ({ page }) => {
  await page.goto("/ta/demo/unicode");
  await page.getByRole("textbox", { name: messages["ta-LK"].Unicode.input }).fill("இலங்கை");
  await page.getByRole("button", { name: messages["ta-LK"].Unicode.analyse }).click();
  await expect(page).toHaveURL(/\/ta\/demo\/unicode\?text=/);
  await expect(page.getByRole("definition").first()).toHaveText("tamil");
});

test("redirects a prefixed default locale to the short URL", async ({ page }) => {
  await page.goto("/en-LK/demo/input");
  await expect(page).toHaveURL(/\/demo\/input$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-LK");
});
