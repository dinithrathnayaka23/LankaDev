import { test as base, expect, type Page } from "@playwright/test";
import en from "../messages/en-LK.json" with { type: "json" };
import si from "../messages/si-LK.json" with { type: "json" };
import ta from "../messages/ta-LK.json" with { type: "json" };

export const messages = { "en-LK": en, "si-LK": si, "ta-LK": ta } as const;
export type AppLocale = keyof typeof messages;

/** URL prefix per locale, as configured in i18n/routing.ts. */
export const prefix: Record<AppLocale, string> = { "en-LK": "", "si-LK": "/si", "ta-LK": "/ta" };

/** Firefox reports a font download as failed when a navigation cancels it (NS_BINDING_ABORTED). */
const CANCELLED_FONT = /downloadable font: download failed.*status=2152398850/;
/** WebKit reports a Next.js prefetch (`?_rsc=`) cancelled by navigation as an access-control error. */
const CANCELLED_PREFETCH = /_rsc=.* due to access control checks/;

/**
 * A `page` that fails the test on any console error, any warning that mentions hydration, and any
 * uncaught exception, checked after the test body. Cancelled font and prefetch requests are not
 * errors.
 */
export const test = base.extend({
  page: async ({ page }, run) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      const text = message.text();
      if (CANCELLED_FONT.test(text)) return;
      if (message.type() === "error" || /hydrat/i.test(text)) {
        problems.push(`console.${message.type()}: ${text}`);
      }
    });
    page.on("pageerror", (error) => {
      if (CANCELLED_PREFETCH.test(error.message)) return;
      problems.push(`pageerror: ${error.message}`);
    });
    await run(page);
    expect(problems, "console errors, hydration warnings or uncaught errors").toEqual([]);
  },
});

/** Opens `url` and waits until React has hydrated the page. */
export async function open(page: Page, url: string) {
  await page.goto(url);
  await expect(page.locator("[data-hydrated=true]")).toBeAttached();
}

export { expect };
