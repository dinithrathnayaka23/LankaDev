# LankaDev docs site

VitePress site published to GitHub Pages from `main` (`.github/workflows/docs.yml`).

```sh
pnpm --filter @lankadev/docs... build   # packages, then the site
pnpm --filter @lankadev/docs dev        # http://localhost:5173/LankaDev/
pnpm --filter @lankadev/docs preview    # serve the built site
```

## Where the pages come from

| Pages                                                            | Source                                                                        |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Home, quick start, transliteration, typography, playground, help | Written here                                                                  |
| React, i18next, Next.js, formatting, Unicode, scheme references  | Copied from `docs/` and `packages/react/README.md` by `scripts/sync-docs.mjs` |
| Scheme tables on the transliteration page                        | `getSchemeTable()` at build time (`data/schemes.data.ts`)                     |
| API reference (`api/`)                                           | TypeDoc from each package's `typedoc.json`                                    |

Copied and generated pages are git-ignored: edit their sources. The sync script rewrites relative
links to site pages or to GitHub, and fails on a broken link.

The build fails when a page has a dead link (VitePress) or when a public export has no API page
(`scripts/check-api.mjs`).

The playground (`.vitepress/theme/playground`) is a React app mounted in the browser only.
