import type { Page } from "@playwright/test";
import { expect, messages, open as openPage, test } from "./fixtures";

/** Opens the page and waits until it has hydrated and loaded the scheme, so typing converts. */
async function open(page: Page, url: string) {
  await openPage(page, url);
  await expect(page.locator("section[data-ready=true]")).toBeVisible();
}

test("Singlish typing becomes Sinhala", async ({ page }) => {
  await open(page, "/si/demo/input");
  const field = page.getByRole("textbox", { name: messages["si-LK"].Input.field });
  await field.click();
  await field.pressSequentially("amma ");
  await expect(field).toHaveValue("අම්ම ");
});

test("Tanglish is the default scheme on the Tamil page", async ({ page }) => {
  await open(page, "/ta/demo/input");
  const field = page.getByRole("textbox", { name: messages["ta-LK"].Input.field });
  await field.click();
  await field.pressSequentially("vaNakkam");
  await expect(field).toHaveValue("வணக்கம்");
});

test("Backspace edits the Latin word and Escape reverts it", async ({ page }) => {
  await open(page, "/demo/input");
  const field = page.getByRole("textbox", { name: messages["en-LK"].Input.field });
  await field.click();
  await field.pressSequentially("ammaa");
  await field.press("Backspace");
  await expect(field).toHaveValue("අම්ම");
  await field.press("Escape");
  await expect(field).toHaveValue("amma");
});
