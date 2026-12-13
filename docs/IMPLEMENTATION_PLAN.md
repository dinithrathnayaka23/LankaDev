# LankaDev — Milestone Implementation Plan

> Source: _LankaDev Complete Implementation Plan_ (7 Nov 2026).
> Purpose: a build-ready, milestone-by-milestone plan. Each milestone has one branch, a clear scope, files to create, tests and an exit gate.
> Work through milestones in order. Each one merges to `main` via PR before the next starts (except where noted as parallel-safe).

---

## 0. How to use this plan

1. Start a milestone: `git checkout main && git pull && git checkout -b <branch-name>`.
2. Ask Claude: _"Implement Milestone N from docs/IMPLEMENTATION_PLAN.md"_. Work task by task; tick the checkboxes in this file as part of the PR.
3. Before opening the PR, run the gate: `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
4. Add a changeset (`pnpm changeset`) for any change to a published package (from M1 onward).
5. Merge with squash. Commit messages follow Conventional Commits (`feat(core): ...`, `fix(unicode): ...`, `chore: ...`, `docs: ...`).

### Branch naming convention

```
<type>/m<N>-<short-topic>
type ∈ chore | feat | docs | release
```

### Milestone overview

| #   | Milestone                              | Branch                           | Depends on | Package(s) touched                 |
| --- | -------------------------------------- | -------------------------------- | ---------- | ---------------------------------- |
| M0  | Discovery & decision records           | `docs/m0-discovery-adrs`         | —          | none (docs only)                   |
| M1  | Monorepo foundation                    | `chore/m1-monorepo-foundation`   | M0         | workspace tooling                  |
| M2  | Core: locales, config, fallback        | `feat/m2-core-locale-config`     | M1         | `@lankadev/core`                   |
| M3  | Formatting: LKR, numbers, dates        | `feat/m3-core-formatting`        | M2         | `@lankadev/core`                   |
| M4  | Unicode utilities + corpus             | `feat/m4-unicode`                | M1         | `@lankadev/unicode`                |
| M5  | React provider, hooks, switcher        | `feat/m5-react-provider`         | M2, M3     | `@lankadev/react`                  |
| M6  | Transliteration engine (pure)          | `feat/m6-transliteration-engine` | M4         | `@lankadev/transliteration`        |
| M7  | Transliteration input component        | `feat/m7-transliteration-input`  | M5, M6     | `@lankadev/react`                  |
| M8  | i18n integrations + React/Vite example | `feat/m8-i18next-vite-example`   | M5         | examples, docs                     |
| M9  | Next.js App Router package + example   | `feat/m9-nextjs-app-router`      | M5, M7     | `@lankadev/next`, examples         |
| M10 | Typography presets + docs site         | `docs/m10-typography-docs-site`  | M8, M9     | `@lankadev/react` (CSS), apps/docs |
| M11 | Quality hardening                      | `chore/m11-quality-hardening`    | M10        | all                                |
| M12 | Beta release (0.x `beta` tag)          | `release/m12-beta`               | M11        | all                                |
| M13 | v1.0 stable release                    | `release/m13-v1`                 | M12        | all                                |

Parallel-safe pairs (if you want to go faster): **M3 ∥ M4**, **M6 ∥ M5**, **M8 ∥ M7**.

---

## 1. Up-front decisions (defaults — confirm or override in M0)

These answer Section 17 of the source plan so coding can start immediately. Each becomes an ADR in M0.

| #   | Decision                    | Default chosen                                                                                                                                                                   | Why                                                       |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| D1  | Name & npm scope            | `@lankadev/*` — **verify** availability on npm (`npm view @lankadev/core`) and create the npm org before M12.                                                                    | Working name from source plan.                            |
| D2  | First translation engine    | **i18next + react-i18next** for React/Vite; **next-intl** for the Next.js example. No LankaDev adapter code until a real need appears — examples + helpers first.                | Avoid duplicating i18n engines.                           |
| D3  | Who owns locale state       | **Both.** `LankaProvider` is uncontrolled by default (`defaultLocale`), and controlled when `locale` + `onLocaleChange` are passed (Next.js routing, i18next, etc.).             | Hosts with their own routing must stay in control.        |
| D4  | Transliteration conventions | Own **clean-room, documented scheme** (“LankaDev Singlish v1”, “LankaDev Tanglish v1”), authored as JSON data in-repo with provenance notes.                                     | Avoids licensing risk of copying tables.                  |
| D5  | Wrap vs build engine        | **Build** a small deterministic engine **unless** the M0 audit finds a maintained, MIT/Apache, accurate engine. Time-box the audit to 1 day.                                     | Decision gate in source plan §3.                          |
| D6  | Supported versions          | Node **22 / 24 / 26 LTS** (`>=22`); React **18.3 / 19**; Next.js **15 / 16** (App Router); evergreen browsers (last 2 Chrome/Edge/Firefox/Safari, iOS Safari 16+). See ADR-0005. | Current LTS / stable lines (checked 2026-11-23).          |
| D7  | License & data              | **MIT** (already in repo). All fixtures synthetic or self-authored; fonts referenced, never bundled.                                                                             | No redistribution obligations.                            |
| D8  | Module format               | **ESM-first + CJS** via tsup (dual output), `"sideEffects": false`, explicit `exports`.                                                                                          | Next.js/Jest users still hit CJS paths.                   |
| D9  | Package count               | 5 packages: `core` (locale + formatting), `unicode`, `transliteration`, `react`, `next`.                                                                                         | Source plan: fewer packages; formatting folded into core. |

---

## 2. Target repository layout (end state)

```
lankadev/
├─ apps/
│  └─ docs/                     # VitePress docs + live playground (M10)
├─ packages/
│  ├─ core/                     # @lankadev/core       — locales, config, fallback, formatting
│  ├─ unicode/                  # @lankadev/unicode    — script detection, normalization, segmentation
│  ├─ transliteration/          # @lankadev/transliteration — Singlish/Tanglish engines (pure)
│  ├─ react/                    # @lankadev/react      — provider, hooks, switcher, TransliterationInput
│  └─ next/                     # @lankadev/next       — App Router helpers (server + client entries)
├─ examples/
│  ├─ react-vite/               # i18next example (M8)
│  └─ next-app-router/          # next-intl example + demo routes (M9)
├─ fixtures/
│  └─ language-corpus/          # reviewed, synthetic test fixtures (JSON) + PROVENANCE.md
├─ docs/
│  ├─ IMPLEMENTATION_PLAN.md    # this file
│  └─ adr/                      # architecture decision records
├─ .changeset/
├─ .github/
│  ├─ workflows/ci.yml
│  ├─ workflows/release.yml
│  ├─ ISSUE_TEMPLATE/
│  └─ PULL_REQUEST_TEMPLATE.md
├─ package.json  pnpm-workspace.yaml  turbo.json  tsconfig.base.json
└─ eslint.config.js  .prettierrc  vitest.workspace.ts
```

### Dependency graph (must stay acyclic)

```
core ──────────────┐
unicode ───────────┼──► react ──► next
transliteration ───┘      ▲
   └── depends on unicode ┘ (react depends on all three)
```

- `core`, `unicode`, `transliteration`: **zero runtime deps**, no DOM, no React.
- `react`: `react` / `react-dom` as **peerDependencies**.
- `next`: `next`, `react` as **peerDependencies**; never imported by `react`.

---

## Global Definition of Done (applies to every milestone)

- [ ] Public functions have TSDoc comments and at least one usage example.
- [ ] Unit tests cover happy path, invalid input and edge cases; CI green.
- [ ] No `any` in public types; `pnpm typecheck` passes in strict mode.
- [ ] No network calls, telemetry, `eval`, or module-level access to `window`/`document`.
- [ ] Sinhala/Tamil behaviour that needs human judgement is flagged `needs-native-review` in the PR.
- [ ] Changeset added for published-package changes.
- [ ] Package README section updated.

---

## M0 — Discovery & decision records

**Branch:** `docs/m0-discovery-adrs`
**Goal:** Lock decisions D1–D9 in writing and run the time-boxed competitor/transliteration audit.
**Time box:** 1–2 days.

### Tasks

- [x] Check npm availability: `npm view @lankadev/core`, `npm view lankadev`; record result. → all 404 (free); org creation still manual.
- [x] Audit npm/GitHub for: `sinhala`, `tamil`, `singlish`, `tanglish`, `transliteration`, `bhasha`, `unicode sinhala`. Record for top 5–8: last publish, last commit, license, TS support, bundle size, deps, open issues. → [competitor-audit.md](research/competitor-audit.md)
- [ ] Try the 2–3 strongest transliteration packages against 30 test words (15 si, 15 ta). Record output vs expected. → word list + runner ready in `docs/research/transliteration-audit/`; **run pending** (needs approval to execute third-party npm code).
- [x] Decide D5 (wrap vs build) using the audit. → **Build** (ADR-0004), with re-open condition tied to the hands-on run.
- [x] Write ADRs (short: Context / Decision / Consequences).
- [x] Write one-page MVP scope + non-goals. → [SCOPE.md](SCOPE.md)

### Files

```
docs/adr/README.md                                  # index + template
docs/adr/0001-package-boundaries.md
docs/adr/0002-i18n-integration-strategy.md
docs/adr/0003-locale-state-ownership.md
docs/adr/0004-transliteration-scheme-and-engine.md
docs/adr/0005-supported-versions.md
docs/adr/0006-module-format-and-exports.md
docs/adr/0007-license-and-data-provenance.md
docs/research/competitor-audit.md
docs/research/transliteration-audit.md
docs/research/transliteration-audit/words.json      # 15 si + 15 ta audit words
docs/research/transliteration-audit/run-audit.mjs   # reproducible audit runner
docs/SCOPE.md
```

### Exit gate

- All ADRs merged. D5 has an explicit answer backed by the audit table.
- Hands-on results table in `transliteration-audit.md` §4 filled before M6 starts (not blocking M1–M5).

---

## M1 — Monorepo foundation

**Branch:** `chore/m1-monorepo-foundation`
**Goal:** A buildable, testable, lintable empty monorepo with CI, so every later milestone is "just add code".

### Tasks

- [x] `pnpm init`; set `"private": true`, `"packageManager": "pnpm@<current>"`, `"engines": { "node": ">=22" }`.
- [x] `pnpm-workspace.yaml` with `packages/*`, `examples/*`, `apps/*`.
- [x] Turborepo: `turbo.json` pipelines `build`, `test`, `lint`, `typecheck` (with `dependsOn: ["^build"]` for build).
- [x] `tsconfig.base.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `moduleResolution: "Bundler"`, `target: ES2022`, `lib: ["ES2022", "DOM"]`, `verbatimModuleSyntax`.
- [x] ESLint (flat config, `typescript-eslint`, `eslint-plugin-react-hooks`) + Prettier.
- [x] Vitest workspace (`vitest.workspace.ts`); `jsdom` env for `react` package only.
- [x] Scaffold the 5 packages, each with: `package.json`, `tsconfig.json`, `tsup.config.ts`, `src/index.ts` (exports a placeholder), `README.md`, one passing test.
- [x] Package `package.json` template (see below).
- [x] Changesets: `pnpm add -Dw @changesets/cli && pnpm changeset init`.
- [x] `publint` + `@arethetypeswrong/cli` script: `pnpm check:packages`.
- [x] GitHub Actions `ci.yml`: matrix Node 22/24/26 → install (frozen lockfile) → lint → typecheck → test → build → check:packages.
- [x] Repo hygiene: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue templates (bug, feature, language-review), PR template with DoD checklist.
- [x] Dependabot (or Renovate) config; `.nvmrc` → `24`.

### As built (deviations from the sketch below)

| Planned                             | Actual                                                                                            | Why                                                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `vitest.workspace.ts`               | Root `vitest.config.ts` with `test.projects: ["packages/*"]` + one `vitest.config.ts` per package | Workspace files were removed in Vitest 4+; `projects` is the replacement (Vitest 5.1).              |
| `lint` as a Turbo task per package  | Single root `pnpm lint` (`eslint .`) with type-aware rules via `projectService`                   | One run covers root configs, docs scripts and packages; faster than 5 processes.                    |
| TypeScript "latest"                 | TypeScript **6.0.3** pinned                                                                       | `typescript-eslint` 8.73 supports `<6.1`; TS 7 (native) not yet supported.                          |
| Flat `exports` conditions           | Nested `import`/`require` blocks, each with its own `types` (`.d.ts` / `.d.cts`)                  | Correct types for both ESM and CJS consumers; `attw` passes.                                        |
| `check:packages` via `pnpm -r exec` | Turbo task `check:package` per package: `publint --strict && attw --pack . --profile node16`      | Cached; `node16` profile ignores node10 (subpath exports cannot resolve there by design, ADR-0006). |
| `changeset init`                    | `.changeset/config.json` written by hand (`access: public`)                                       | Changesets 3 `init` is interactive only.                                                            |
| —                                   | `pnpm-workspace.yaml` has `allowBuilds: { esbuild: true }`                                        | pnpm 12 fails install on unapproved build scripts.                                                  |
| tsup `treeshake: true`              | Removed                                                                                           | Rollup tree-shake pass strips the `"use client"` banner; esbuild already tree-shakes.               |
| —                                   | `@lankadev/react` and `@lankadev/next` wipe `dist/` in the `build` script, tsup `clean: false`    | `next` has two tsup configs (server / client) that would race on `clean`.                           |
| `styles.css` export (ADR-0006)      | Deferred to M10                                                                                   | No CSS exists yet; avoids a dangling export.                                                        |
| —                                   | `.gitattributes` (`eol=lf`), `.editorconfig`, `.gitignore`, `.prettierignore`                     | Stop CRLF churn on Windows.                                                                         |
| —                                   | CI pins actions by commit SHA; `TURBO_TELEMETRY_DISABLED=1`                                       | Supply-chain hygiene; no tooling telemetry in CI.                                                   |

### Package `package.json` template

```jsonc
{
  "name": "@lankadev/core",
  "version": "0.0.0",
  "description": "Locale configuration and formatting for Sinhala, Tamil and English (Sri Lanka).",
  "license": "MIT",
  "type": "module",
  "sideEffects": false,
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs",
    },
    "./package.json": "./package.json",
  },
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "files": ["dist", "README.md"],
  "engines": { "node": ">=22" },
  "repository": { "type": "git", "url": "<repo-url>", "directory": "packages/core" },
  "keywords": ["sinhala", "tamil", "sri-lanka", "i18n", "react", "nextjs"],
  "publishConfig": { "access": "public", "provenance": true },
  "scripts": {
    "build": "tsup",
    "test": "vitest run",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
  },
}
```

### Root scripts

```json
{
  "build": "turbo run build",
  "test": "turbo run test",
  "lint": "turbo run lint",
  "typecheck": "turbo run typecheck",
  "check:packages": "turbo run build && pnpm -r --filter ./packages/* exec publint && pnpm -r --filter ./packages/* exec attw --pack .",
  "changeset": "changeset",
  "release": "turbo run build && changeset publish"
}
```

### Exit gate

- Fresh clone → `pnpm install && pnpm build && pnpm test` passes on Windows and in CI.
- `publint` and `attw` report no errors for all 5 packages.

---

## M2 — Core: locales, config, fallback

**Branch:** `feat/m2-core-locale-config`
**Package:** `@lankadev/core`
**Goal:** Typed locale identifiers, validated config, predictable fallback.

### Public API

```ts
export type LankaLocale = "en-LK" | "si-LK" | "ta-LK";
export type LankaLanguage = "en" | "si" | "ta";
export type LankaScript = "Latn" | "Sinh" | "Taml";

export const LANKA_LOCALES: readonly LankaLocale[];

export interface LocaleInfo {
  locale: LankaLocale;
  language: LankaLanguage;
  script: LankaScript;
  nativeName: string; // "සිංහල", "தமிழ்", "English"
  englishName: string; // "Sinhala", "Tamil", "English"
  dir: "ltr";
}
export function getLocaleInfo(locale: LankaLocale): LocaleInfo;

export interface LankaConfigInput<L extends LankaLocale = LankaLocale> {
  locales: readonly L[];
  defaultLocale: L;
  fallbackLocale?: L; // defaults to defaultLocale
}
export interface LankaConfig<L extends LankaLocale = LankaLocale> {
  readonly locales: readonly L[];
  readonly defaultLocale: L;
  readonly fallbackLocale: L;
}
export function createLankaConfig<L extends LankaLocale>(
  input: LankaConfigInput<L>,
): LankaConfig<L>;

export function isLankaLocale(value: unknown): value is LankaLocale;
/** Accepts "si", "si-LK", "si_LK", "SI-lk"; returns null if unknown. */
export function parseLocale(value: string): LankaLocale | null;
/** Returns the first supported locale from a candidate list, else config.fallbackLocale. */
export function resolveLocale<L extends LankaLocale>(
  config: LankaConfig<L>,
  candidates: readonly (string | null | undefined)[],
): L;
/** Parse an Accept-Language header into ordered candidates (q-values respected). */
export function parseAcceptLanguage(header: string | null | undefined): string[];

export class LankaConfigError extends Error {
  code:
    | "EMPTY_LOCALES"
    | "DEFAULT_NOT_IN_LOCALES"
    | "FALLBACK_NOT_IN_LOCALES"
    | "DUPLICATE_LOCALE"
    | "UNKNOWN_LOCALE";
}
```

### Tasks

- [x] `src/locales.ts` — types, `LANKA_LOCALES`, `getLocaleInfo`, `isLankaLocale`, `parseLocale`.
- [x] `src/config.ts` — `createLankaConfig` (validates, freezes, applies fallback default), `LankaConfigError`.
- [x] `src/resolve.ts` — `resolveLocale`, `parseAcceptLanguage`.
- [x] `src/index.ts` — named exports only (no default export).

### Tests (`src/*.test.ts`)

- [x] Every `LankaConfigError` code thrown for the matching bad input.
- [x] Returned config is frozen (`Object.isFrozen`).
- [x] `parseLocale` normalises case, `_`, bare language; rejects `"fr"`, `""`.
- [x] `resolveLocale` picks first supported candidate, skips null/unsupported, falls back.
- [x] `parseAcceptLanguage("ta-LK,ta;q=0.9,en;q=0.8")` → ordered list; malformed header → `[]`.
- [x] Type tests (`expectTypeOf`): `createLankaConfig({ locales: ["si-LK"], defaultLocale: "en-LK" })` is a type error.

### As built

- `LankaConfigError` lives in `src/errors.ts` (shared by `locales.ts` and `config.ts`, avoids an import cycle).
- `defaultLocale` / `fallbackLocale` use `NoInfer<L>` so they cannot widen the inferred locale union (the type-error test above). Requires TS ≥ 5.4 (ADR-0005).
- Extra export `isConfiguredLocale(config, value)` — type guard narrowing to the config's locales; used by `resolveLocale`, needed again by React/Next.
- `parseLocale` also accepts the language's own script subtag (`si-Sinh-LK`, `ta-Taml`). It returns `null` for other regions (`en-US`, `ta-IN`); `resolveLocale` handles those by RFC 4647 lookup (truncate to the language, then move to the next candidate).
- `parseAcceptLanguage` skips individual malformed entries (bad tag, bad `q`, extra parameters), drops `q=0`, keeps `*`, sorts stably, and reads at most 64 entries.
- Non-string input from untyped JavaScript never throws in `parseLocale` / `resolveLocale` / `parseAcceptLanguage`. A missing or non-array `locales` (or missing input) throws `EMPTY_LOCALES`.
- Coverage gate is enforced: `@lankadev/core` runs `vitest run --coverage` with 100 % thresholds (lines, branches, functions, statements) on `src/{locales,config,resolve,errors}.ts`.

### Exit gate

- [x] 100 % line coverage on `core/src/{locales,config,resolve}.ts` (also 100 % branches).

---

## M3 — Formatting: LKR, numbers, dates

**Branch:** `feat/m3-core-formatting`
**Package:** `@lankadev/core` (subpath `@lankadev/core/formatting` also exported)
**Goal:** Thin, documented wrappers over `Intl` with Sri Lankan defaults.

### Public API

```ts
export interface FormatLKROptions {
  locale: LankaLocale; // explicit — no hidden global
  display?: "symbol" | "code" | "name" | "narrowSymbol"; // default "symbol"
  minimumFractionDigits?: number; // default 2
  maximumFractionDigits?: number; // default 2
}
export function formatLKR(amount: number | bigint, options: FormatLKROptions): string;

export function formatNumber(
  value: number | bigint,
  options: { locale: LankaLocale } & Intl.NumberFormatOptions,
): string;

export interface FormatDateOptions extends Intl.DateTimeFormatOptions {
  locale: LankaLocale;
  timeZone?: string; // default "Asia/Colombo"
}
export function formatDate(date: Date | number, options: FormatDateOptions): string;
export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  options: { locale: LankaLocale },
): string;

/** Cached Intl formatter factory (keyed by locale+options). */
export function getNumberFormatter(
  locale: LankaLocale,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat;
```

### Tasks

- [x] `src/formatting/cache.ts` — `Map` cache keyed by `locale + JSON.stringify(options)`.
- [x] `src/formatting/currency.ts` — `formatLKR` (`style: "currency", currency: "LKR"`). Reject `NaN`/`Infinity` with `RangeError`.
- [x] `src/formatting/number.ts`, `date.ts`, `relative.ts`.
- [x] Add `"./formatting"` entry in `exports` and `tsup` entry list.
- [x] `docs/formatting.md` — document real output per locale per runtime, and state clearly: _formatting only; use decimal-safe arithmetic (integer cents or a decimal lib) for money_.

### Tests

- [x] Snapshot table: `formatLKR(12500.5, { locale })` for each locale × each `display`. Snapshots are **per Node major** (ICU differs) — store under `__snapshots__/node-<major>/`.
- [x] `formatDate` defaults to `Asia/Colombo` (UTC+5:30): `new Date("2026-01-01T20:00:00Z")` → 2 Jan.
- [x] Bigint support; negative values; `RangeError` on `NaN`.
- [x] Cache returns the same instance for identical args.

### As built

- **Cache:** bounded (100 entries, oldest evicted) with sorted-key serialisation, so `{ a, b }` and `{ b, a }` share an entry. Date and relative-time formatters are cached too.
- **`formatLKR` extras:** setting one fraction-digit bound adjusts the other; `signDisplay: "negative"` means no `-0`. Needs ES2023 `Intl` typings, so `tsconfig.base.json` `lib` is now `ES2023` (target stays ES2022; supported in every runtime in ADR-0005).
- **`formatRelativeTime`** also accepts `numeric` and `style`. **`DEFAULT_TIME_ZONE`** is exported.
- **Errors:** unsupported locales throw `RangeError` (same as `Intl`), not `LankaConfigError`. With CJS output, each entry point bundles its own copy of shared code, so `instanceof LankaConfigError` would be unreliable across `@lankadev/core` and `@lankadev/core/formatting`.
- **`formatNumber`** passes non-finite values through as `Intl` does (`"NaN"`, `"∞"`). Only `formatLKR` rejects them.
- **Snapshots:** `output.snapshot.test.ts` writes `__snapshots__/node-<major>/formatting-output.json` with `toMatchFileSnapshot`, and escapes invisible characters such as NBSP. In CI, majors without a snapshot are skipped rather than failed. Exact Sinhala/Tamil strings live only in the snapshot; other tests check runtime-independent behaviour.
- **tsconfig split (core):** `tsconfig.lib.json` (sources, no Node types) for tsup and the first typecheck pass; `tsconfig.json` (sources, tests and configs with `@types/node`) for ESLint and the second pass.
- **Coverage gate** widened to 100 % on all core sources.
- **Findings** recorded in `docs/formatting.md` and as open items in `SCOPE.md`: CLDR has no `en-LK` data (month-first numeric dates); `ta-LK` uses lakh grouping; the `si-LK` currency name has no space before the number.

### Exit gate

- [x] Output documented for Node 24 (ICU 78.3 / CLDR 48) in `docs/formatting.md`.
- [ ] Node 22 and 26 snapshots: run `pnpm --filter @lankadev/core test` on each major and commit the generated file. Downloading other Node binaries was not possible in the build session.
- [ ] Manual Chrome/Firefox/Safari check: the console snippet and results table are in `docs/formatting.md`.

---

## M4 — Unicode utilities + test corpus

**Branch:** `feat/m4-unicode`
**Package:** `@lankadev/unicode`
**Goal:** Correct, non-destructive script detection, normalization and grapheme-aware text helpers.

### Reference ranges

| Script  | Block                              | Notes                                                                                                     |
| ------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Sinhala | U+0D80–U+0DFF                      | Al-lakuna (virama) U+0DCA. ZWJ U+200D forms yansaya/rakaransaya/touching letters — **must be preserved**. |
| Sinhala | U+111E0–U+111FF (Archaic Numbers)  | Detect as Sinhala.                                                                                        |
| Tamil   | U+0B80–U+0BFF                      | Pulli (virama) U+0BCD.                                                                                    |
| Tamil   | U+11FC0–U+11FFF (Tamil Supplement) | Fractions/symbols; detect as Tamil.                                                                       |
| Latin   | Basic Latin + Latin-1 letters      |                                                                                                           |

### Public API

```ts
export type Script = "sinhala" | "tamil" | "latin" | "common" | "other";

export function getCharScript(codePoint: number): Script;
/** Dominant script by letter count, ignoring "common" (digits, punctuation, spaces, emoji). */
export function detectScript(text: string): Script | "mixed" | "unknown";
export interface ScriptBreakdown {
  sinhala: number;
  tamil: number;
  latin: number;
  other: number;
  total: number;
}
export function analyzeScripts(text: string): ScriptBreakdown;
export function containsSinhala(text: string): boolean;
export function containsTamil(text: string): boolean;

/** NFC + script-specific canonical fixes; never strips ZWJ/ZWNJ. Display-safe. */
export function normalizeSinhalaText(text: string): string;
export function normalizeTamilText(text: string): string;
/** Aggressive key for search/compare only (NFC, collapse whitespace, lowercase Latin, optional ZWJ removal). Never store or display. */
export function toSearchKey(text: string, options?: { stripJoiners?: boolean }): string;

/** Grapheme-aware helpers (Intl.Segmenter with documented fallback). */
export function graphemes(text: string, locale?: string): string[];
export function graphemeLength(text: string, locale?: string): number;
export function truncate(
  text: string,
  maxGraphemes: number,
  options?: { ellipsis?: string; locale?: string },
): string;
export function words(text: string, locale?: string): string[]; // Intl.Segmenter granularity "word", isWordLike only
export function isSegmenterSupported(): boolean;
```

### Tasks

- [x] `src/ranges.ts` — range table + `getCharScript` (iterate by code point with `for…of`, never by UTF-16 index).
- [x] `src/detect.ts` — `detectScript`, `analyzeScripts`, `contains*`. Rule: `mixed` when second script ≥ 20 % of letters (document threshold).
- [x] `src/normalize.ts` — NFC; Sinhala: reorder known non-canonical vowel-sign sequences only if verified in corpus; Tamil: NFC handles split vowel signs (e.g. U+0BCA ↔ U+0BC6 U+0BBE). Document every rule.
- [x] `src/segment.ts` — `Intl.Segmenter` path + fallback (code-point split that keeps combining marks U+0DCA–U+0DDF, U+0DF2–U+0DF3, U+0BBE–U+0BCD, U+0BD7, ZWJ/ZWNJ attached to the previous cluster).
- [x] `fixtures/language-corpus/` — create `sinhala.json`, `tamil.json`, `mixed.json` with shape `{ id, input, expected: { script, graphemes, nfc }, notes, reviewedBy: null }` and `PROVENANCE.md` (all synthetic/self-authored).
- [x] Corpus-driven test file reading those fixtures.

### Tests (minimum cases)

- [x] Sinhala vowels, consonants, consonant + every vowel sign, al-lakuna, yansaya (`ය` + `්` + ZWJ), rakaransaya, repaya, touching letters.
- [x] Tamil vowels, consonants, uyirmei, pulli, grantha letters (ஜ ஷ ஸ ஹ க்ஷ ஸ்ரீ), split vs composed vowel signs.
- [x] Mixed: Sinhala + English, Tamil + digits, emoji (👍🏽 = 1 grapheme), Sinhala numerals.
- [x] `truncate` never splits a grapheme; `normalize*` is idempotent and keeps ZWJ.
- [x] Fallback segmenter produces the same graphemes as `Intl.Segmenter` for the whole corpus (run test with `Intl.Segmenter` stubbed out).

### As built

- **Detection:** Sinhala/Tamil by block; Latin uses the full `Script=Latin` property (superset of Basic Latin + Latin-1); `common` = `Script=Common` + `Script=Inherited`. `analyzeScripts` counts code points. `detectScript` returns `"sinhala" | "tamil" | "latin" | "other" | "mixed" | "unknown"` (exported as `DetectedScript`); `MIXED_SCRIPT_THRESHOLD = 0.2` and `SCRIPT_RANGES` are exported.
- **Normalization:** NFC composes Sinhala and Tamil split vowel signs (verified in the corpus). Sinhala also replaces 11 vowel-letter + sign look-alikes (e.g. `එ` + `්` → `ඒ`, two kombuvas → `ෛ`), exported as `SINHALA_SEQUENCE_FIXES`. Visual-order typing is not reordered. ZWJ/ZWNJ are never removed or moved. A seeded random test checks idempotency on 2,000 Sinhala and 2,000 Tamil sequences.
- **`toSearchKey`** also removes soft hyphen, ZWSP, word joiner and BOM, and runs NFC after removing joiners.
- **Segmentation:** ICU has no conjunct rule for Sinhala/Tamil, so `ක්‍ය` is two clusters. `truncate` never stops on a cluster ending in ZWJ, so conjuncts stay whole; the ellipsis counts toward the limit and trailing whitespace is trimmed. The fallback implements UAX #29 except GB6–8 (Hangul), GB9b (Prepend) and GB9c (Indic conjuncts, not used by Sinhala/Tamil); `words` has a regex fallback. Segmenters are cached (bounded).
- **Corpus:** `fixtures/language-corpus` has 47 Sinhala, 34 Tamil and 19 mixed fixtures. Clusters were written by hand and checked against `Intl.Segmenter` (ICU 78.3). Optional `expected.normalized` holds the normalizer output when it differs from NFC.
- **Package setup:** same tsconfig split and 100 % coverage gate as core; `PACKAGE_NAME` placeholder removed. Rules documented in `docs/unicode.md`.

### Exit gate

- [x] ≥ 60 reviewed-shape fixtures (30 si, 30 ta) committed; corpus test green.
- [ ] Native-speaker review (`reviewedBy`), tracked in `SCOPE.md`. Can happen later.

---

## M5 — React provider, hooks, language switcher

**Branch:** `feat/m5-react-provider`
**Package:** `@lankadev/react`
**Goal:** Expose locale + formatting helpers to React with controlled/uncontrolled modes; no i18n engine inside.

### Public API

```tsx
export interface LankaProviderProps<L extends LankaLocale> {
  config: LankaConfig<L>;
  children: React.ReactNode;
  /** Controlled mode */
  locale?: L;
  onLocaleChange?: (next: L) => void;
  /** Uncontrolled initial value (defaults to config.defaultLocale). Must match server render. */
  initialLocale?: L;
  /** Sets <html lang> on change. Default true. Client-only effect. */
  syncHtmlLang?: boolean;
}
export function LankaProvider<L extends LankaLocale>(props: LankaProviderProps<L>): JSX.Element;

export interface LankaContextValue<L extends LankaLocale = LankaLocale> {
  locale: L;
  setLocale: (next: L) => void;
  config: LankaConfig<L>;
  info: LocaleInfo;
  formatLKR: (amount: number | bigint, opts?: Omit<FormatLKROptions, "locale">) => string;
  formatNumber: (v: number | bigint, opts?: Intl.NumberFormatOptions) => string;
  formatDate: (d: Date | number, opts?: Omit<FormatDateOptions, "locale">) => string;
}
export function useLanka<L extends LankaLocale = LankaLocale>(): LankaContextValue<L>; // throws LankaProviderMissingError outside provider
export function useLocale(): LankaLocale;

/** Headless switcher: you render; it gives props. */
export function useLanguageSwitcher(): {
  options: { value: LankaLocale; label: string; lang: string }[];
  getSelectProps: () => React.SelectHTMLAttributes<HTMLSelectElement>;
};
/** Optional styled-free default. */
export function LanguageSwitcher(props: { label?: string; className?: string }): JSX.Element;
```

### Tasks

- [x] `src/context.ts`, `src/LankaProvider.tsx` (memoise context value; `setLocale` validates against `config.locales`, warns in dev, ignores invalid).
- [x] `src/hooks.ts`, `src/LanguageSwitcher.tsx` — native `<select>` with `<label>`, each `<option lang="si">සිංහල</option>`.
- [x] `syncHtmlLang` via `useEffect` (never during render; SSR-safe).
- [x] Mark entry with `"use client"` banner in `tsup.config.ts` (`banner: { js: '"use client";' }`).
- [x] peerDependencies `react >=18.3`, `react-dom >=18.3`; devDeps `@testing-library/react`, `@testing-library/user-event`, `jsdom`.

### Tests

- [x] `useLanka` outside provider throws a readable error.
- [x] Uncontrolled: switcher changes locale; formatted output re-renders.
- [x] Controlled: `setLocale` calls `onLocaleChange` and does **not** change locale until parent updates prop.
- [x] Invalid locale passed to `setLocale` is ignored with dev warning.
- [x] `renderToString` works (no `window` access); `<html lang>` updated after mount.
- [x] Accessibility: switcher has accessible name (`getByRole("combobox", { name: /language/i })`).

### As built

- **Extra API:** `useLanka` also returns `formatRelativeTime`; formatter options are the core option types minus `locale` (`formatNumber` takes `Omit<FormatNumberOptions, "locale">`). `useLanguageSwitcher` also returns `locale` and `setLocale`, and `getSelectProps(props?)` merges your props (your `onChange` runs first). `LankaProviderMissingError` and the option/state types are exported.
- **Provider rules:** `setLocale` ignores the current locale and unconfigured locales (dev warning). An unconfigured `locale` prop falls back to `config.fallbackLocale`; an unconfigured `initialLocale` to `config.defaultLocale`; if a new config drops the uncontrolled locale, `config.defaultLocale` is used. Switching controlled ↔ uncontrolled warns (ADR-0003). `onLocaleChange` is also called in uncontrolled mode.
- **Dev warnings** use the literal `process.env.NODE_ENV` (bundlers strip them in production); without `process` they are on.
- **Peers** stay `^18.3.0 || ^19.0.0` (stricter than `>=18.3`, so a future React 20 is opt-in).
- **Tests:** Testing Library + user-event in jsdom; SSR test runs in the Node environment (no `window`/`document`). 100 % coverage gate, as in core and unicode.
- **CI:** new `react-compat` job runs typecheck and tests with React 18.3.1 and 19. Checked locally on both.

### Exit gate

- [x] Works under React 18.3 and 19 (CI matrix job installs both).

---

## M6 — Transliteration engine (pure, framework-agnostic)

**Branch:** `feat/m6-transliteration-engine`
**Package:** `@lankadev/transliteration`
**Goal:** Deterministic Singlish→Sinhala and Tanglish→Tamil conversion, plus an incremental API for live typing. **Highest-risk milestone** — if accuracy is not acceptable by its end, ship as `experimental` and continue (source plan §13).

### Engine design

1. **Scheme = data**, not code: `schemes/singlish-v1.json`, `schemes/tanglish-v1.json` with sections `vowels` (independent), `vowelSigns` (dependent), `consonants`, `specials` (e.g. anusvara `ං`, visarga `ඃ`, aytham `ஃ`), `clusters` (e.g. Sinhala `kSh`, Tamil `ksh` → க்ஷ, `sri` → ஸ்ரீ), `passthrough` rules.
2. **Tokenizer:** greedy longest-match over a trie built from scheme keys (case-sensitive: `t` vs `T`, `n` vs `N`).
3. **Composer state machine:** states `START`, `AFTER_CONSONANT`.
   - consonant after consonant → emit virama (U+0DCA / U+0BCD) between them (or ZWJ conjunct if a cluster rule matches).
   - vowel after consonant → emit vowel **sign** (inherent `a` emits nothing).
   - vowel at start → emit independent vowel.
   - word end while `AFTER_CONSONANT` → emit virama (configurable `finalConsonant: "virama" | "inherent"`).
4. **Non-scheme characters** (digits, punctuation, spaces, existing Sinhala/Tamil) pass through unchanged and reset state.
5. **Escape hatch:** text inside a configurable delimiter (default `` ` ``…`` ` ``) stays Latin.

### Public API

```ts
export type TransliterationScheme = "singlish-v1" | "tanglish-v1";
export interface TransliterateOptions {
  finalConsonant?: "virama" | "inherent";
  escapeDelimiter?: string | null;
}

export function transliterate(
  input: string,
  scheme: TransliterationScheme,
  options?: TransliterateOptions,
): string;

/** Incremental API for live typing. Pure: returns new state, never mutates. */
export interface TransliterationState {
  readonly raw: string;
  readonly output: string;
}
export interface Transliterator {
  scheme: TransliterationScheme;
  empty(): TransliterationState;
  feed(state: TransliterationState, chunk: string): TransliterationState;
  backspace(state: TransliterationState): TransliterationState; // removes last raw char, re-derives output
  convertWord(raw: string): string;
}
export function createTransliterator(
  scheme: TransliterationScheme,
  options?: TransliterateOptions,
): Transliterator;

export function getSchemeTable(
  scheme: TransliterationScheme,
): ReadonlyArray<{ input: string; output: string; kind: string }>; // for docs/cheat sheet
```

Subpath exports so users only ship the language they need: `@lankadev/transliteration/sinhala`, `@lankadev/transliteration/tamil`.

### Tasks

- [x] Write `docs/transliteration/singlish-v1.md` and `tanglish-v1.md` **first**: full mapping table, ambiguity decisions (e.g. `th` → ත vs ථ, `d` → ද vs ඩ, Tamil `n` → ந/ன/ண rules), escape rules.
- [x] `src/schemes/*.json` + `src/schemes/PROVENANCE.md` (self-authored, MIT).
- [x] `src/trie.ts`, `src/tokenize.ts`, `src/compose.ts`, `src/transliterate.ts`, `src/incremental.ts`.
- [x] Golden fixtures: `fixtures/language-corpus/transliteration/{singlish,tanglish}.json` — ≥ 150 entries each: common words, names, places, phrases, punctuation, mixed English, edge cases. Shape `{ input, expected, category, reviewedBy }`.
- [x] `scripts/translit-report.ts` → prints exact-match rate per category (feeds the "quality measurement" table; do not publish a headline % until reviewed).
- [x] Micro-benchmark (`vitest bench`): 1 000-char input, target p95 < 1 ms on Node.

### Tests

- [x] Golden fixtures (exact match).
- [x] Property tests (`fast-check`): output contains no Latin letters for pure-scheme input; non-scheme chars preserved; `feed` over chars equals `transliterate` of whole string; `backspace(feed(s, x))` equals `s`.
- [x] Escape delimiter keeps Latin text.

### As built

| Planned                                               | Actual                                                                                                                                                                                        | Why                                                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Scheme sections `vowels`, `vowelSigns`, `passthrough` | Each vowel holds `{ letter, sign }`; extra `virama`, `joiners`; clusters may set `ends: "syllable"` or `noViramaBefore`. No `passthrough` section: anything that is not a key passes through. | One entry per vowel keeps letter and sign in step. Format documented in `src/schemes/PROVENANCE.md`. |
| `scripts/translit-report.ts`                          | `packages/transliteration/scripts/translit-report.mjs` (`pnpm --filter @lankadev/transliteration report [--verbose]`), runs on `dist`                                                         | No TS loader needed; exits 1 below 90 %.                                                             |
| `vitest bench` with `bench()`                         | Vitest 5 benchmarks use the test-context `bench`; tinybench has no p95, so the bench asserts **p99 < 1 ms** (stricter). Measured: ~0.06 ms mean, < 0.2 ms p99. Not run in CI.                 | API changed in Vitest 5.                                                                             |
| Dependency graph: transliteration depends on unicode  | No runtime dependencies.                                                                                                                                                                      | The engine needs no segmentation or normalization; scheme outputs are already NFC (tested).          |

- **Rules decided in the scheme docs:** Sinhala `nk`/`ng`/`nh` give anusvara (`ලංකා`); `y`/`r` after a consonant give yansaya/rakaransaya with ZWJ, except after `ර` or `ය` (`kaaryaalaya` → `කාර්යාලය`); repaya is not automatic; prenasalised letters use a `z` prefix. Tamil `n` is ந at word start and ன elsewhere; clusters cover ண்ட, ன்ற, ங்க, ஞ்ச, ற்ற, ஸ்ரீ.
- **Golden set:** 318 Singlish and 272 Tanglish entries, all self-authored (`reviewedBy: null`). Exact match: **96.9 %** and **97.1 %**. Every category is at 100 % except `natural-spelling` (common spellings the scheme converts differently, e.g. `kaema`), which the golden test reports but does not require.
- **Extra API:** `TRANSLITERATION_SCHEMES`; subpath helpers `transliterateSinglish`/`createSinglishTransliterator`/`getSinglishTable`/`SINGLISH_SCHEME` and the Tanglish equivalents. `getSchemeTable` kinds: `vowel`, `vowel-sign`, `consonant`, `consonant-initial`, `cluster`, `special`. Invalid options and unknown schemes throw `RangeError`.
- **Incremental:** `feed` and `backspace` re-derive from the whole raw text, so they always agree with `transliterate`; `backspace` removes a code point, not a UTF-16 unit.
- **Tests:** unit, golden, `fast-check` property tests, scheme validation (outputs in the right Unicode block, every key documented). 100 % coverage gate.

### Exit gate

- [x] Exact-match ≥ 90 % on self-authored golden set (96.9 % / 97.1 %).
- [ ] Native-speaker review requested (issue opened per language). Until reviewed, the README says the schemes are unreviewed.

---

## M7 — Transliteration input component

**Branch:** `feat/m7-transliteration-input`
**Package:** `@lankadev/react`
**Goal:** Controlled `<input>`/`<textarea>` that converts the word being typed, preserves cursor/selection, and never breaks native IME.

### Behaviour spec

- Conversion is **word-scoped**: the component tracks the Latin raw buffer for the word at the caret. On each keystroke inside that word, it replaces the word's output with `convertWord(raw)`.
- Word boundary (space, punctuation, Enter, caret moved by click/arrow) **commits** the word; buffer resets.
- `Escape` (while buffer active) reverts the current word to raw Latin. `Ctrl/Cmd+Z` uses native undo where possible.
- **Composition events**: while `isComposing` (between `compositionstart` and `compositionend`), do nothing — native Sinhala/Tamil keyboards and mobile IMEs pass straight through.
- **Paste**: by default pasted text is inserted as-is (`pasteMode: "raw"`); `"transliterate"` converts it.
- `enabled={false}` → plain controlled input. Toggle hotkey optional (`toggleKey="Ctrl+Space"`).
- Caret restoration done in `useLayoutEffect` with `setSelectionRange` after value change.

### Public API

```tsx
export interface UseTransliterationOptions {
  scheme: TransliterationScheme;
  value: string;
  onChange: (value: string) => void;
  enabled?: boolean; // default true
  pasteMode?: "raw" | "transliterate"; // default "raw"
}
export function useTransliteration<T extends HTMLInputElement | HTMLTextAreaElement>(
  opts: UseTransliterationOptions,
): {
  ref: React.RefObject<T>;
  inputProps: Pick<
    React.InputHTMLAttributes<T>,
    | "value"
    | "onChange"
    | "onKeyDown"
    | "onBeforeInput"
    | "onCompositionStart"
    | "onCompositionEnd"
    | "onPaste"
    | "onSelect"
    | "lang"
  >;
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  pendingRaw: string; // current uncommitted Latin buffer (for hint UI)
};

export function TransliterationInput(
  props: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> &
    UseTransliterationOptions & { as?: "input" | "textarea" },
): JSX.Element;
```

Note: the source plan's `script="sinhala" method="singlish"` maps to `scheme="singlish-v1"`; offer `script`/`method` as aliases only if users ask.

### Tasks

- [x] `src/transliteration/editor.ts` — **pure** edit model: `(value, selection, rawBuffer, event) → (value, selection, rawBuffer)`. No DOM. This is where 90 % of tests live.
- [x] `src/transliteration/useTransliteration.ts` — wires DOM events to the editor model.
- [x] `src/transliteration/TransliterationInput.tsx`; sets `lang="si"`/`"ta"` and `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}` by default (overridable).
- [x] Import from `@lankadev/transliteration/sinhala|tamil` lazily per scheme to keep bundle small.

### Tests

- [x] Editor model unit tests: type at end, type mid-string, selection replacement, backspace inside buffer, caret jump commits, Escape reverts, paste raw/transliterate.
- [x] RTL + user-event: typing `"amma "` yields expected Sinhala + space; caret position correct after each key.
- [x] Composition: fire `compositionstart` → input → `compositionend`; value must equal native input unchanged.
- [x] `enabled={false}` behaves like a plain input.
- [ ] Playwright (added in M9 example): real Chromium/Firefox/WebKit typing, mobile viewport emulation.

### As built

| Planned                                    | Actual                                                                                                                                                                                                                                              | Why                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `inputProps` includes `onBeforeInput`      | Typed text is read from a native `beforeinput` listener the hook attaches to `ref`. `inputProps` has `value`, `lang`, `onChange`, `onKeyDown`, `onPaste`, `onSelect`, `onBlur`, `onCompositionStart`, `onCompositionEnd`.                           | React's `onBeforeInput` has no `inputType` and does not report deletions.          |
| `TransliterationInput(props): JSX.Element` | `forwardRef` component; the ref points at the field. Props type `TransliterationInputComponentProps`.                                                                                                                                               | Hosts need the element (focus, forms). `forwardRef` works in React 18.3 and 19.    |
| `ref: React.RefObject<T>`                  | A plain `{ readonly current }` object (nullable).                                                                                                                                                                                                   | A nullable `RefObject` does not fit `<input ref>` in the React 18 typings.         |
| Lazy import per scheme                     | One `import()` per scheme; the CJS build turns it into a lazy `require()`. `preloadTransliteration(scheme)` loads one early. Until the engine loads, typed letters stay Latin and the word converts on the next key. The hook also returns `ready`. | Code splitting in ESM; CJS hosts such as Jest cannot run `import()` without flags. |

- **Editor model rules:** only ASCII letters build a word. Text without Latin letters (digits, spaces, punctuation, Sinhala/Tamil) is left to the browser, which keeps native undo for it. Backspace inside the word drops its last Latin letter; outside it is native. A word ends when the caret is not at its end or the value no longer shows its output (click, arrow keys, outside change).
- **Extra options:** `toggleKey` (`"Ctrl+Space"`, `"Alt+T"`, `"Meta+K"`; exact modifiers). A change of the `enabled` prop resets the toggle; a scheme change ends the word.
- **Props:** with `as="textarea"` the props type takes `<textarea>` attributes (`rows`). Your handlers run first; if one calls `preventDefault()`, the component skips its own. `lang`, `autoCorrect`, `autoCapitalize` and `spellCheck` defaults can be overridden.
- **Caret:** restored with `setSelectionRange` in a layout effect (a plain effect on the server). Skipped if the parent did not accept the value, and for fields without a text selection (`type="email"`).
- **Known limits:** Android Gboard sends Latin words as composition, which passes through unconverted. Undo does not step through converted words. Both are documented in the README.
- **Manual checklist:** [docs/testing/input-manual-checklist.md](testing/input-manual-checklist.md).

### Exit gate

- [ ] No caret jumps in the manual test script (`docs/testing/input-manual-checklist.md`) on Chrome, Firefox, Safari, Android Chrome (Gboard), iOS Safari.

---

## M8 — i18n integration + React/Vite example

**Branch:** `feat/m8-i18next-vite-example`
**Goal:** Prove "works with the i18n tool you already use". Ships examples and docs, not a new engine.

### Tasks

- [x] `examples/react-vite` (Vite + React + TS) using `i18next` + `react-i18next`:
  - `locales/{en-LK,si-LK,ta-LK}/common.json` with sample strings.
  - `LankaProvider` in **controlled mode** bound to `i18n.language` (`onLocaleChange={(l) => i18n.changeLanguage(l)}`).
  - Pages: home (translated UI), formatting demo, unicode demo, transliteration input demo.
- [x] Optional helper in `@lankadev/core`: `i18nextFallbackLng(config)` → returns `{ "si-LK": ["en-LK"], "ta-LK": ["en-LK"], default: [fallback] }`. Only add if it removes real boilerplate. **Decided: not added** (see As built).
- [x] `docs/guides/i18next.md` — 5-minute quick start with copy-paste code.
- [x] Workspace link: example consumes packages via `workspace:*`.

### Tests

- [x] Vitest smoke test in example: renders each locale without errors.
- [x] CI job builds the example.

### As built

- **Example:** `examples/react-vite` (private `@lankadev/example-react-vite`): Vite 8, React 19, i18next 27, react-i18next 18. Messages live in `src/locales/{en-LK,si-LK,ta-LK}/common.json` (the plan's `locales/`, under `src` so they are bundled). Pages switch with a tab bar, not a router, to keep the example small.
- **Binding:** `LankaI18nProvider` reads `i18n.resolvedLanguage` through `useTranslation` and passes it to `LankaProvider` as `locale`; `onLocaleChange` calls `i18n.changeLanguage`. Changing the language from outside LankaDev also updates it (tested).
- **i18next setup:** `supportedLngs` and `fallbackLng` come from the LankaDev config, `load: "currentOnly"`, bundled resources with `initAsync: false`. `createI18n()` makes a fresh instance so tests stay independent. Type-checked keys via `CustomTypeOptions`.
- **No `i18nextFallbackLng` helper:** `fallbackLng: config.fallbackLocale` already gives every locale the right fallback, so a helper would remove no boilerplate.
- **CI:** no new job. The example is a workspace package, so the existing Node 22/24/26 job builds, typechecks and tests it with `pnpm build`, `pnpm typecheck` and `pnpm test`. Lint covers it, with the React hooks rules.
- **Bundle check:** the production build puts the Sinhala and Tamil engines in separate chunks (M7 lazy loading works through Vite).
- **Messages:** the Sinhala and Tamil strings are samples, not reviewed by native speakers.

### Exit gate

- [ ] A new developer can follow `docs/guides/i18next.md` from an empty Vite app to tri-lingual UI in ≤ 10 minutes (time it once).

---

## M9 — Next.js App Router package + example

**Branch:** `feat/m9-nextjs-app-router`
**Package:** `@lankadev/next`
**Goal:** SSR-safe locale handling with next-intl; zero hydration warnings.

### Package API (two entry points — server never imports client code)

```ts
// @lankadev/next/server   (no "use client"; safe in middleware / RSC)
export function getLocaleFromRequest(
  config: LankaConfig,
  req: { headers: Headers; cookies?: { get(name: string): { value: string } | undefined } },
  opts?: { cookieName?: string },
): LankaLocale;
export function createLankaMiddleware(
  config: LankaConfig,
  opts?: { cookieName?: string; localePrefix?: "always" | "as-needed" },
): (req: NextRequest) => NextResponse | undefined;
export const LANKA_LOCALE_COOKIE = "LANKA_LOCALE";

// @lankadev/next/client   ("use client")
export function LankaNextProvider(props: {
  config: LankaConfig;
  locale: LankaLocale;
  children: React.ReactNode;
}): JSX.Element;
// wraps LankaProvider in controlled mode; setLocale → router.replace to new locale segment + sets cookie
```

If next-intl's own middleware covers routing (likely), `createLankaMiddleware` is **not** needed — document composing next-intl middleware with `config` instead, and skip building it (decide during milestone; record in ADR-0002 update).

### Example: `examples/next-app-router`

```
app/
  [locale]/
    layout.tsx           # <html lang={locale}>, NextIntlClientProvider + LankaNextProvider
    page.tsx             # landing (/, /si, /ta via localePrefix "as-needed")
    demo/
      input/page.tsx       # TransliterationInput (client component)
      unicode/page.tsx     # detectScript / normalize demo (server-rendered!)
      formatting/page.tsx  # formatLKR / dates rendered on server
i18n/routing.ts  i18n/request.ts  middleware.ts
messages/{en-LK,si-LK,ta-LK}.json
```

### Tasks

- [x] `@lankadev/next` with `server` and `client` subpath exports; `next` + `react` as peers.
- [x] Example routes listed above (match source plan §9 demo routes).
- [x] Fonts via `next/font/google` (Noto Sans Sinhala, Noto Sans Tamil) — referenced, not bundled.
- [x] `docs/guides/nextjs-app-router.md` — server/client boundary rules, persistence options (URL vs cookie vs profile) and trade-offs.
- [x] Playwright tests in example: each route loads with **no console errors and no hydration warnings** (fail test on `console.error`); locale switch updates URL + `<html lang>`; transliteration typing on `/demo/input` across Chromium/Firefox/WebKit + mobile viewport.

### As built

- **No `createLankaMiddleware`:** next-intl's middleware covers routing, so it was not built (ADR-0002 update). The example composes it with the LankaDev config, and next-intl's `localeCookie.name` is `LANKA_LOCALE_COOKIE`, so both libraries share one cookie.
- **Server entry:** `getLocaleFromRequest(config, request, { cookieName })` reads the cookie (parsed `cookies` or the raw `Cookie` header), then `Accept-Language`, through `resolveLocale`. Accepts `NextRequest`, `Request` and the `next/headers` values. Extra: the pure helpers `localizePathname` and `getPathnameLocale` (`always` / `as-needed` / `never`, custom prefixes such as `/si`), exported from both entries with `LANKA_LOCALE_COOKIE`. A test checks the server sources never import React, Next.js or client code.
- **`LankaNextProvider`:** controlled `LankaProvider`. On a switch it writes the cookie, then `router.replace`s the same path for the new locale, keeping query and hash (`router.refresh()` with `"never"`). Extra props: `localePrefix`, `prefixes`, `cookieName` (`false` for none), `cookieMaxAge`, `onLocaleChange` (replaces the navigation), `syncHtmlLang`. Imports `next/navigation.js` so Node ESM resolves it. 100 % coverage gate, as in the other packages.
- **Example:** `examples/next-app-router` (private): Next.js 16.5, next-intl 4.16, React 19. URLs are `/`, `/si`, `/ta` (`as-needed` with custom prefixes). Next.js 16 names the middleware `proxy.ts`. Locale comes from `next/root-params` in `i18n/request.ts` (next-intl deprecated `setRequestLocale`/`requestLocale`); pages read it with `getLocale()`. Pages are statically generated per locale except `/demo/unicode`, which reads `?text=` from a plain GET form. Extra: `/api/greeting` route handler shows `getLocaleFromRequest`. The input demo preloads its scheme and sets `data-ready`; a `HydrationMarker` lets the tests wait for hydration.
- **Playwright:** 120 tests in Chromium, Firefox, WebKit, Pixel 7 and iPhone 15 against `next start`. The `page` fixture fails on any `console.error`, hydration warning or page error, except cancelled requests reported by Firefox (font) and WebKit (`?_rsc=` prefetch). Covers every route in every locale, locale switching (URL, `<html lang>`, text, cookie, next visit), nav links, server formatting, the Unicode form, Singlish/Tanglish typing with Backspace and Escape, and the route handler.
- **CI:** new `e2e` job builds the example and runs the suite (one retry in CI). The Node 22/24/26 job also runs `next build` and `next typegen && tsc` through `pnpm build` and `pnpm typecheck`.
- **Messages:** the Sinhala and Tamil strings are samples, not reviewed by native speakers.

### Exit gate

- [x] `next build` passes; zero hydration warnings (Playwright, all five projects, local run).
- [ ] Playwright suite green in CI (first run on this PR).

---

## M10 — Typography presets + documentation site

**Branch:** `docs/m10-typography-docs-site`
**Goal:** Font guidance, optional CSS, and a docs site with a live playground.

### Tasks

- [x] `@lankadev/react/styles.css` (optional import) — CSS variables only:
  ```css
  :root {
    --lanka-font-sinhala: "Noto Sans Sinhala", "Iskoola Pota", "Nirmala UI", sans-serif;
    --lanka-font-tamil: "Noto Sans Tamil", "Latha", "Nirmala UI", sans-serif;
    --lanka-line-height-sinhala: 1.7;
    --lanka-line-height-tamil: 1.6;
  }
  :lang(si) {
    font-family: var(--lanka-font-sinhala);
    line-height: var(--lanka-line-height-sinhala);
  }
  :lang(ta) {
    font-family: var(--lanka-font-tamil);
    line-height: var(--lanka-line-height-tamil);
  }
  ```
  (Verify line-height values visually; document font licenses — Noto = OFL.)
- [x] `apps/docs` (VitePress): Quick start, React guide, Next.js guide, i18next/next-intl guides, Transliteration guide (scheme tables auto-generated from `getSchemeTable`), Unicode guide, Typography guide, API reference (TypeDoc → markdown), Troubleshooting, FAQ, Limitations.
- [x] Playground page: live `TransliterationInput`, `detectScript`, `formatLKR` — runs fully client-side.
- [x] Deploy docs (GitHub Pages or Vercel) from `main`. (Workflow added; Pages must be enabled once, see As built.)

### As built

- **styles.css:** `packages/react/styles.css`, exported as `@lankadev/react/styles.css`; `sideEffects: ["*.css"]` so bundlers keep the import; `attw` skips the CSS entry. Font stacks add the Apple fonts (`Sinhala Sangam MN`, `Tamil Sangam MN`) to the sketch. A test checks the variables, the two `:lang()` rules and the package fields. `@lankadev/react` now splits `tsconfig.lib.json` from tests, like the other packages.
- **Line heights checked:** Sinhala and Tamil samples rendered with the Noto variable fonts at 16 px in Chromium at 1.4–1.8. Sinhala signs of neighbouring lines almost touch at 1.4–1.5 and are clear at 1.7; Tamil is slightly tight at 1.5 and comfortable at 1.6. Defaults kept; the Typography guide records this and the OFL terms.
- **Site:** `apps/docs` (private `@lankadev/docs`), VitePress 1.6 with local search, base `/LankaDev/`. Fonts are self-hosted with Fontsource (no font CDN). Pages written for the site: home, quick start, transliteration, typography, playground, troubleshooting, FAQ, limitations.
- **One source per page:** the React, i18next, Next.js (the next-intl guide), formatting and Unicode guides and the two scheme references stay in `docs/` and `packages/react/README.md`. `scripts/sync-docs.mjs` copies them in at build time and rewrites relative links to site pages or GitHub (failing on a broken link). Copies are git-ignored.
- **Scheme tables:** a VitePress data loader calls `getSchemeTable()` at build time; `SchemeTable.vue` groups the rows by kind.
- **API reference:** TypeDoc 0.28 + typedoc-plugin-markdown + typedoc-vitepress-theme in packages mode, one `typedoc.json` per package. Entry modules are named after their import specifier with `@module`. `scripts/check-api.mjs` reads every entry point with the TypeScript compiler and fails the build if a public export (types included) has no page: 111 of 111 covered. Fixes found on the way: `LetterScript` is now exported from `@lankadev/unicode` (`DetectedScript` used it), and `TransliterationInput` props no longer reference an unexported helper type.
- **Playground:** a React app (`TransliterationInput`, `detectScript`/`analyzeScripts`/`graphemeLength`/`toSearchKey`, `formatLKR` for all three locales) mounted by a client-only Vue component. Checked on a Pixel 7 viewport: Singlish typing converts, no horizontal scroll, no console errors.
- **Deploy:** `.github/workflows/docs.yml` builds with Turbo and deploys to GitHub Pages on every push to `main`. The docs app also builds in the regular CI job (`pnpm build`), so dead links and missing API pages fail PRs.

### Exit gate

- [ ] Docs site live (enable GitHub Pages with source "GitHub Actions", then merge).
- [x] Every public export appears in the API reference (`check-api.mjs`, enforced in the build).
- [x] Playground works on mobile (Pixel 7 viewport, local check).

---

## M11 — Quality hardening

**Branch:** `chore/m11-quality-hardening`
**Goal:** Production-grade confidence before any public release.

### Tasks

- [ ] **Bundle size:** `size-limit` per package in CI. Initial budgets (min+gzip): core ≤ 3 KB, unicode ≤ 3 KB, transliteration per language ≤ 6 KB, react (excl. peers) ≤ 5 KB.
- [ ] **Package checks:** `npm pack` each package → install tarballs into a clean Vite app and clean Next app in CI (`scripts/smoke-pack.ts`); verify ESM import, CJS require, types resolve (`attw`).
- [ ] **Tree-shaking test:** import only `formatLKR`, confirm transliteration code absent from bundle.
- [ ] **Accessibility:** `@axe-core/playwright` on all example routes; keyboard-only walkthrough.
- [ ] **Compatibility matrix:** document tested Node/React/Next/browser versions in `docs/compatibility.md`; CI matrix for React 18.3/19 and Next 15/16.
- [ ] **Security & supply chain:** `pnpm audit`, pinned devDeps, GitHub CodeQL, no `eval`/`dangerouslySetInnerHTML`; `SECURITY.md` contact.
- [ ] **License/provenance review:** every JSON scheme/fixture has `PROVENANCE.md` entry; `license-checker` on deps.
- [ ] API review pass: rename anything awkward now (pre-1.0 is the cheap time).

### Exit gate

- All CI jobs green including size, pack-smoke, axe, compatibility matrix.

---

## M12 — Beta release

**Branch:** `release/m12-beta`
**Goal:** Publish `0.1.0-beta.x` and collect real feedback.

### Tasks

- [ ] Create npm org `lankadev`; enable 2FA for all maintainers.
- [ ] Configure **npm Trusted Publishing** (OIDC) for the GitHub repo; no npm tokens in secrets if possible.
- [ ] `.github/workflows/release.yml` using `changesets/action`: on `main` → open "Version Packages" PR; on merge → `changeset publish` with provenance.
- [ ] Enter prerelease mode: `pnpm changeset pre enter beta`.
- [ ] Publish; verify on npm: provenance badge, files list, README renders.
- [ ] Recruit 10–20 testers + ≥ 1 Sinhala and ≥ 1 Tamil native-speaker reviewer; issue template `language-review`.
- [ ] Feedback window (1–2 weeks); triage into `critical` / `v1` / `later`.
- [ ] Technical launch post draft (problem, architecture, limitations).

### Exit gate

- No open `critical` issues; native-speaker review of golden fixtures recorded (`reviewedBy` filled).

---

## M13 — v1.0 stable release

**Branch:** `release/m13-v1`
**Goal:** Stable API under semver.

### Tasks

- [ ] `pnpm changeset pre exit`; major bump to `1.0.0`.
- [ ] Write `docs/semver-policy.md` and `docs/support-policy.md` (supported versions, deprecation process).
- [ ] Migration guide from beta.
- [ ] Final acceptance checklist (below) ticked in the PR.
- [ ] If transliteration accuracy is still below bar → keep `@lankadev/transliteration` on `0.x` with `experimental` label; release the rest as `1.0.0`.
- [ ] GitHub release with changelog; announce in Sri Lankan dev communities.

### Final acceptance checklist (from source plan §19)

- [ ] Quick start shows English, Sinhala and Tamil UI.
- [ ] Works in clean React app and Next.js App Router app.
- [ ] Integrates with i18next and next-intl without duplicating them.
- [ ] Native keyboards work; transliteration is optional.
- [ ] Unicode utilities documented with regression tests.
- [ ] Formatting verified in supported runtimes/browsers.
- [ ] Components accessible and mobile-usable.
- [ ] No user text sent anywhere by default.
- [ ] All code, fonts and data have reviewed licenses and provenance.
- [ ] Packages install cleanly with correct types; support policy published.
- [ ] Docs explain limitations honestly with working examples.

---

## Appendix A — Risk triggers during build

| Trigger                                 | Action                                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| M0 audit finds a good MIT/Apache engine | Replace M6 with "adapter around X"; keep the same public API.                             |
| M6 exact-match < 90 % after milestone   | Mark transliteration `experimental`; proceed to M7 with the toggle off by default.        |
| Caret/IME bugs on a platform in M7      | Disable transliteration on that platform (feature-detect), document; don't block release. |
| next-intl covers routing fully          | Shrink `@lankadev/next` to the client provider + `getLocaleFromRequest`.                  |
| Bundle budget exceeded                  | Split scheme JSON to lazy subpath imports before adding features.                         |

## Appendix B — Prompts to drive each milestone with Claude

- "Start M1: scaffold the monorepo exactly as in docs/IMPLEMENTATION_PLAN.md M1, then run the gate."
- "Implement M2 API and tests; stop when coverage is 100 % on core."
- "For M4, generate the first 30 Sinhala and 30 Tamil corpus fixtures and mark them `reviewedBy: null`."
- "For M6, draft docs/transliteration/singlish-v1.md mapping table first; wait for my review before coding."
- "Run the M11 checks and list failures."
