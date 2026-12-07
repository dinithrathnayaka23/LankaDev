import { expect, messages, open, test } from "./fixtures";

test("switching locale updates the URL, <html lang> and the text", async ({ page }) => {
  await open(page, "/demo/formatting?ref=nav");
  const switcher = page.getByRole("combobox", { name: messages["en-LK"].Layout.language });

  await switcher.selectOption("si-LK");
  await expect(page).toHaveURL(/\/si\/demo\/formatting\?ref=nav$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "si-LK");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(
    messages["si-LK"].Formatting.title,
  );

  await page
    .getByRole("combobox", { name: messages["si-LK"].Layout.language })
    .selectOption("ta-LK");
  await expect(page).toHaveURL(/\/ta\/demo\/formatting\?ref=nav$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ta-LK");

  await page
    .getByRole("combobox", { name: messages["ta-LK"].Layout.language })
    .selectOption("en-LK");
  await expect(page).toHaveURL(/\/demo\/formatting\?ref=nav$/);
  await expect(page).not.toHaveURL(/\/(si|ta)\//);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-LK");
});

test("remembers the choice in a cookie for the next visit", async ({ page, context }) => {
  await open(page, "/");
  await page
    .getByRole("combobox", { name: messages["en-LK"].Layout.language })
    .selectOption("ta-LK");
  await expect(page).toHaveURL(/\/ta$/);
  const cookie = (await context.cookies()).find(({ name }) => name === "LANKA_LOCALE");
  expect(cookie?.value).toBe("ta-LK");

  await open(page, "/demo/input");
  await expect(page).toHaveURL(/\/ta\/demo\/input$/);
});

test("nav links keep the active locale", async ({ page }) => {
  await open(page, "/si");
  await page.getByRole("link", { name: messages["si-LK"].Layout.nav.unicode }).click();
  await expect(page).toHaveURL(/\/si\/demo\/unicode$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "si-LK");
});
