// Fails when a public export has no page in the generated API reference (apps/docs/api).
// Reads every entry point listed in the packages' typedoc.json with the TypeScript compiler, so
// type-only exports are checked too.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(docsRoot, "..", "..");
const apiRoot = join(docsRoot, "api");

/** Names of all Markdown pages under `dir`, without the extension. */
function pageNames(dir, names = new Set()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) pageNames(join(dir, entry.name), names);
    else if (entry.name.endsWith(".md")) names.add(entry.name.slice(0, -3));
  }
  return names;
}

const config = JSON.parse(readFileSync(join(docsRoot, "typedoc.json"), "utf8"));
let missing = 0;
let checked = 0;

for (const packageDir of config.entryPoints) {
  const root = join(docsRoot, packageDir);
  const { name } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const options = JSON.parse(readFileSync(join(root, "typedoc.json"), "utf8"));
  const pagesDir = join(apiRoot, ...name.split("/"));
  if (!existsSync(pagesDir)) throw new Error(`No API pages for ${name} in ${pagesDir}`);
  const pages = pageNames(pagesDir);
  const files = options.entryPoints.map((entry) => join(root, entry));
  const program = ts.createProgram(files, {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  for (const file of files) {
    const source = program.getSourceFile(file);
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!symbol) throw new Error(`Cannot read exports of ${file}`);
    for (const exported of checker.getExportsOfModule(symbol)) {
      checked += 1;
      if (!pages.has(exported.name)) {
        missing += 1;
        console.error(`missing: ${name} ${exported.name} (${file.slice(repoRoot.length + 1)})`);
      }
    }
  }
}

if (missing > 0) {
  console.error(`${missing} of ${checked} public exports have no API reference page.`);
  process.exit(1);
}
console.log(`API reference covers all ${checked} public exports.`);
