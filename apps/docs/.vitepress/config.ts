import { readFileSync } from "node:fs";
import { defineConfig, type DefaultTheme } from "vitepress";

const REPO_URL = "https://github.com/dinithrathnayaka23/LankaDev";

/** Written by `pnpm api` (TypeDoc with typedoc-vitepress-theme). */
const apiSidebar = JSON.parse(
  readFileSync(new URL("../api/typedoc-sidebar.json", import.meta.url), "utf8"),
) as DefaultTheme.SidebarItem[];

const guideSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: "Guide",
    items: [
      { text: "Quick start", link: "/guide/quick-start" },
      { text: "React", link: "/guide/react" },
      { text: "i18next (Vite)", link: "/guide/i18next" },
      { text: "Next.js + next-intl", link: "/guide/nextjs" },
      { text: "Transliteration", link: "/guide/transliteration" },
      { text: "Unicode", link: "/guide/unicode" },
      { text: "Formatting", link: "/guide/formatting" },
      { text: "Typography", link: "/guide/typography" },
    ],
  },
  {
    text: "Reference",
    items: [
      { text: "Singlish v1 scheme", link: "/reference/singlish-v1" },
      { text: "Tanglish v1 scheme", link: "/reference/tanglish-v1" },
      { text: "API reference", link: "/api/" },
    ],
  },
  {
    text: "Help",
    items: [
      { text: "Troubleshooting", link: "/troubleshooting" },
      { text: "FAQ", link: "/faq" },
      { text: "Limitations", link: "/limitations" },
    ],
  },
];

export default defineConfig({
  title: "LankaDev",
  description:
    "Sinhala, Tamil and English toolkit for React and Next.js: locales, LKR formatting, Unicode helpers and Singlish/Tanglish input.",
  lang: "en-LK",
  // GitHub Pages serves the site from https://<owner>.github.io/LankaDev/.
  base: process.env["DOCS_BASE"] ?? "/LankaDev/",
  cleanUrls: true,
  srcExclude: ["README.md", "scripts/**"],
  head: [["meta", { name: "theme-color", content: "#8d153a" }]],
  themeConfig: {
    nav: [
      { text: "Guide", link: "/guide/quick-start", activeMatch: "^/guide/" },
      { text: "Playground", link: "/playground" },
      { text: "API", link: "/api/", activeMatch: "^/api/" },
    ],
    sidebar: {
      "/api/": [{ text: "API reference", link: "/api/", items: apiSidebar }],
      "/": guideSidebar,
    },
    socialLinks: [{ icon: "github", link: REPO_URL }],
    search: { provider: "local" },
    outline: { level: [2, 3] },
    footer: {
      message: "MIT licensed. Fonts: Noto Sans Sinhala and Noto Sans Tamil (SIL OFL 1.1).",
    },
  },
  vite: {
    // One React for the playground: workspace packages have their own React for tests.
    resolve: { dedupe: ["react", "react-dom"] },
    build: {
      rollupOptions: {
        // The React package starts with "use client" for Server Components; a browser bundle ignores it.
        onwarn(warning, warn) {
          if (warning.code !== "MODULE_LEVEL_DIRECTIVE") warn(warning);
        },
      },
    },
  },
});
