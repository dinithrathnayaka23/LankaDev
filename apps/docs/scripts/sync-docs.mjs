// Copies user-facing Markdown from the repository into the docs site, so each page has one source.
// Relative links are rewritten: to the site page when the target is also synced, otherwise to
// GitHub. The copies are generated (see .gitignore): edit the source files instead.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_URL = "https://github.com/dinithrathnayaka23/LankaDev";
const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(docsRoot, "..", "..");

/** Repository file → site page (relative to apps/docs). */
export const PAGES = [
  { from: "docs/guides/i18next.md", to: "guide/i18next.md" },
  { from: "docs/guides/nextjs-app-router.md", to: "guide/nextjs.md" },
  { from: "packages/react/README.md", to: "guide/react.md" },
  { from: "docs/formatting.md", to: "guide/formatting.md" },
  { from: "docs/unicode.md", to: "guide/unicode.md" },
  { from: "docs/transliteration/singlish-v1.md", to: "reference/singlish-v1.md" },
  { from: "docs/transliteration/tanglish-v1.md", to: "reference/tanglish-v1.md" },
];

const siteByRepoPath = new Map(PAGES.map((page) => [page.from, page.to]));
const LINK = /(\]\()([^)\s]+)(\))/g;

/** Rewrites one link target found in `from` for a page published at `to`. */
function rewriteTarget(target, from, to) {
  if (/^(?:[a-z][a-z+.-]*:|#|\/)/i.test(target)) return target; // absolute URL, anchor or site path
  const [path, hash = ""] = target.split("#");
  const repoPath = posix.normalize(posix.join(posix.dirname(from), path));
  const anchor = hash ? `#${hash}` : "";
  const sitePage = siteByRepoPath.get(repoPath);
  if (sitePage) return `${posix.relative(posix.dirname(to), sitePage)}${anchor}`;
  const absolute = join(repoRoot, repoPath);
  if (!existsSync(absolute)) throw new Error(`${from}: broken link to ${target}`);
  const kind = statSync(absolute).isDirectory() ? "tree" : "blob";
  return `${REPO_URL}/${kind}/main/${repoPath}${anchor}`;
}

/** Rewrites links outside fenced code blocks. */
export function rewriteLinks(markdown, from, to) {
  let inFence = false;
  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      return line.replace(LINK, (_, open, target, close) => {
        return `${open}${rewriteTarget(target, from, to)}${close}`;
      });
    })
    .join("\n");
}

for (const { from, to } of PAGES) {
  const source = readFileSync(join(repoRoot, from), "utf8");
  const header = `<!-- Generated from ${from} by apps/docs/scripts/sync-docs.mjs. Edit that file instead. -->\n\n`;
  const out = join(docsRoot, to);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, header + rewriteLinks(source, from, to));
  console.log(`synced ${from} -> ${relative(repoRoot, out).replaceAll("\\", "/")}`);
}
