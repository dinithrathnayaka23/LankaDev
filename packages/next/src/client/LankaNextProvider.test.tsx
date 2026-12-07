// @vitest-environment jsdom
import { createLankaConfig } from "@lankadev/core";
import { LanguageSwitcher, useLanka } from "@lankadev/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LankaNextProvider, type LankaNextProviderProps } from "./LankaNextProvider.js";

const router = vi.hoisted(() => ({
  replace: vi.fn<(href: string, options?: { scroll?: boolean }) => void>(),
  refresh: vi.fn<() => void>(),
  pathname: "/",
}));

vi.mock("next/navigation.js", () => ({
  useRouter: () => router,
  usePathname: () => router.pathname,
}));

const config = createLankaConfig({
  locales: ["en-LK", "si-LK", "ta-LK"],
  defaultLocale: "en-LK",
});
type AppLocale = (typeof config.locales)[number];

function Locale() {
  const { locale } = useLanka();
  return <output>{locale}</output>;
}

function renderProvider(props: Partial<LankaNextProviderProps<AppLocale>> = {}) {
  return render(
    <LankaNextProvider config={config} locale="en-LK" {...props}>
      <LanguageSwitcher />
      <Locale />
    </LankaNextProvider>,
  );
}

async function choose(locale: AppLocale) {
  await userEvent
    .setup()
    .selectOptions(screen.getByRole("combobox", { name: /language/i }), locale);
}

function visit(url: string) {
  window.history.replaceState(null, "", url);
  router.pathname = new URL(url, window.location.origin).pathname;
}

let cookieWrites: string[];

beforeEach(() => {
  cookieWrites = [];
  vi.spyOn(document, "cookie", "set").mockImplementation((value: string) => {
    cookieWrites.push(value);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  router.replace.mockReset();
  router.refresh.mockReset();
  visit("/");
  document.documentElement.lang = "";
});

describe("LankaNextProvider", () => {
  it("provides the route locale and sets <html lang>", () => {
    renderProvider({ locale: "ta-LK" });
    expect(screen.getByRole("status").textContent).toBe("ta-LK");
    expect(document.documentElement.lang).toBe("ta-LK");
  });

  it("leaves <html lang> alone with syncHtmlLang={false}", () => {
    renderProvider({ locale: "ta-LK", syncHtmlLang: false });
    expect(document.documentElement.lang).toBe("");
  });

  it("stays on the route locale until the route changes (controlled)", async () => {
    const { rerender } = renderProvider();
    await choose("si-LK");
    expect(screen.getByRole("status").textContent).toBe("en-LK");
    rerender(
      <LankaNextProvider config={config} locale="si-LK">
        <Locale />
      </LankaNextProvider>,
    );
    expect(screen.getByRole("status").textContent).toBe("si-LK");
  });

  it("saves the choice and replaces the URL, keeping query and hash", async () => {
    visit("/en-LK/demo/input?q=1#field");
    renderProvider();
    await choose("si-LK");
    expect(cookieWrites).toEqual(["LANKA_LOCALE=si-LK; Path=/; Max-Age=31536000; SameSite=Lax"]);
    expect(router.replace).toHaveBeenCalledExactlyOnceWith("/si-LK/demo/input?q=1#field", {
      scroll: false,
    });
    expect(router.refresh).not.toHaveBeenCalled();
  });

  it('uses custom prefixes with localePrefix="as-needed"', async () => {
    visit("/si/demo");
    renderProvider({
      locale: "si-LK",
      localePrefix: "as-needed",
      prefixes: { "si-LK": "/si", "ta-LK": "/ta" },
    });
    await choose("en-LK");
    expect(router.replace).toHaveBeenLastCalledWith("/demo", { scroll: false });
    await choose("ta-LK");
    expect(router.replace).toHaveBeenLastCalledWith("/ta/demo", { scroll: false });
  });

  it('refreshes instead of navigating with localePrefix="never"', async () => {
    visit("/demo");
    renderProvider({ localePrefix: "never" });
    await choose("ta-LK");
    expect(cookieWrites).toHaveLength(1);
    expect(router.refresh).toHaveBeenCalledOnce();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("uses a custom cookie name and lifetime, or no cookie", async () => {
    const { unmount } = renderProvider({ cookieName: "NEXT_LOCALE", cookieMaxAge: 60 });
    await choose("ta-LK");
    expect(cookieWrites).toEqual(["NEXT_LOCALE=ta-LK; Path=/; Max-Age=60; SameSite=Lax"]);
    unmount();

    renderProvider({ cookieName: false });
    await choose("si-LK");
    expect(cookieWrites).toHaveLength(1);
    expect(router.replace).toHaveBeenCalledTimes(2);
  });

  it("calls onLocaleChange instead of navigating, after saving the cookie", async () => {
    const onLocaleChange = vi.fn<(next: AppLocale) => void>(() => {
      expect(cookieWrites).toHaveLength(1);
    });
    renderProvider({ onLocaleChange });
    await choose("si-LK");
    expect(onLocaleChange).toHaveBeenCalledExactlyOnceWith("si-LK");
    expect(router.replace).not.toHaveBeenCalled();
    expect(router.refresh).not.toHaveBeenCalled();
  });
});
