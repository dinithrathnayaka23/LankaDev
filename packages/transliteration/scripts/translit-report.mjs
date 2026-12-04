#!/usr/bin/env node
/**
 * Exact-match report for the transliteration golden fixtures.
 *
 * Usage (after `pnpm build`):
 *   pnpm --filter @lankadev/transliteration report            # per-category table
 *   pnpm --filter @lankadev/transliteration report --verbose  # also list every mismatch
 *
 * Plain .mjs on the built dist, so it needs no TypeScript loader.
 */
import { readFileSync } from "node:fs";
import { transliterate } from "../dist/index.js";

const verbose = process.argv.includes("--verbose");
const QUALITY_BAR = 0.9;

const suites = [
  ["singlish", "singlish-v1"],
  ["tanglish", "tanglish-v1"],
];

const pct = (hit, total) => `${((hit / total) * 100).toFixed(1)}%`;
let failed = false;

for (const [name, scheme] of suites) {
  const url = new URL(
    `../../../fixtures/language-corpus/transliteration/${name}.json`,
    import.meta.url,
  );
  const entries = JSON.parse(readFileSync(url, "utf8"));
  const byCategory = new Map();
  const misses = [];

  for (const entry of entries) {
    const actual = transliterate(entry.input, scheme);
    const row = byCategory.get(entry.category) ?? { hit: 0, total: 0 };
    row.total += 1;
    if (actual === entry.expected) row.hit += 1;
    else misses.push({ ...entry, actual });
    byCategory.set(entry.category, row);
  }

  const hit = entries.length - misses.length;
  const reviewed = entries.filter((entry) => entry.reviewedBy !== null).length;
  console.log(`\n${scheme} (${name}.json)`);
  console.table(
    Object.fromEntries(
      [...byCategory].map(([category, row]) => [
        category,
        { exact: `${row.hit}/${row.total}`, rate: pct(row.hit, row.total) },
      ]),
    ),
  );
  console.log(`overall: ${hit}/${entries.length} = ${pct(hit, entries.length)}`);
  console.log(`natively reviewed: ${reviewed}/${entries.length}`);

  if (verbose && misses.length > 0) {
    console.log("mismatches:");
    for (const miss of misses) {
      console.log(
        `  [${miss.category}] ${JSON.stringify(miss.input)}: expected ${JSON.stringify(miss.expected)}, got ${JSON.stringify(miss.actual)}`,
      );
    }
  }
  if (hit / entries.length < QUALITY_BAR) failed = true;
}

if (failed) {
  console.error(`\nBelow the ${QUALITY_BAR * 100}% exact-match bar.`);
  process.exitCode = 1;
}
