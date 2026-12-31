# Packages

**Last updated:** 2027-01-01

`package.json` and `yarn.lock` are the exact version authority. This Docusaurus site uses Yarn 4.19.0 on
Node 26.14.0 LTS (`.nvmrc`, `engines.node >=26.14.0`). TypeScript is on `~7.0.2`: this site runs no
`typescript-eslint` and no Capacitor CLI, the two tools that hold the rest of the fleet on 6.0, and its
`tsconfig.json` carries no `baseUrl` and no `@docusaurus/tsconfig` extend (fleet ledger, Docusaurus on TS 7).

After any update, run `yarn install --immutable`, `yarn typecheck`, and `yarn build`, then serve the exact
`build/` output and check desktop and mobile Chrome. Production output must contain no source maps.

`build` runs with `NODE_OPTIONS=--no-experimental-webstorage`: Docusaurus' SSG touches Node 26's disabled
`localStorage` and prints an ExperimentalWarning. Upstream has no option; re-check on each Docusaurus minor and
remove the flag when a build without it prints nothing.

Search has two workarounds since the site is in ten languages (2026-12-22):

- `@easyops-cn/docusaurus-search-local` 0.55.3 sets its language up once per process, so every language after English
  was indexed by English rules. `src/plugins/search-per-language.ts` resets it as each language loads. Remove it when
  `buildIndex` no longer keeps `pluginInitialized` between languages.
- `lunr-languages` 1.24.0: the Hindi module cuts words with a Thai word-cutter and returns plain strings, which breaks the
  index. `.yarn/patches/lunr-languages-*.patch` removes that tokenizer; Hindi has spaces between words. Remove the patch
  and the `resolutions` entry when a release fixes `lunr.hi.js`.

Re-check both on each release of either package. `yarn seo:contract` fails if a language's index loses its own words.

## 2027-01-01: every package at its latest

- **`package.json`:** 8 updated; majors: `@fontsource-variable/noto-nastaliq-urdu` ^5.3.1 → ^6.0.1, `@fontsource-variable/noto-sans` ^5.3.1 → ^6.0.2, `@fontsource-variable/noto-sans-arabic` ^5.3.1 → ^6.0.1, `@fontsource-variable/noto-sans-devanagari` ^5.3.2 → ^6.0.1, `@fontsource-variable/noto-sans-jp` ^5.3.2 → ^6.0.2, `@fontsource-variable/noto-sans-sc` ^5.3.2 → ^6.0.2.
- Node 26.15.1; indirect packages refreshed inside their ranges.
- This section replaces older notes below that say otherwise.

## History

- 2026-12-03 — Refreshed Node to 26.14.0 LTS, Yarn to 4.19.0 and `@types/node` to 26.6.11. `npm-check-updates` found no other direct package update. The existing TypeScript 7 check remains valid for this docs-only site; the app has a separate toolchain.
- 2026-12-03 — Refreshed compatible transitive releases with `yarn up -R '*'`. Recursive high/critical audit entries fell from 43 to 27. The remaining four package names are build/development dependencies constrained by upstream ranges: `serialize-javascript@6.0.2` through `copy-webpack-plugin@11` (`^6`), `tinypool@1.1.1` through Docusaurus 3.10.2 (`^1`), `websocket-driver@0.7.5` through `sockjs@0.3.24` (`^0.7`), and `tar@7.5.24` through `node-gyp@13.1.0` (`^7`). Their fixed latest majors are outside those declared ranges. Recheck after the corresponding upstream consumer releases; do not override its peer/dependency contract to silence the audit.
- 2026-11-16 — Node 26.13.1 LTS pass: `.nvmrc` created at 26.13.1, `engines.node` `>=20.0` → `>=26.13.1`. Every
  package was already on its latest stable (`npm-check-updates` reported nothing to move).
