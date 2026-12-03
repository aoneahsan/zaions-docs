# Packages

**Last updated:** 2026-12-03

`package.json` and `yarn.lock` are the exact version authority. This Docusaurus site uses Yarn 4.19.0 on
Node 26.14.0 LTS (`.nvmrc`, `engines.node >=26.14.0`). TypeScript is on `~7.0.2`: this site runs no
`typescript-eslint` and no Capacitor CLI, the two tools that hold the rest of the fleet on 6.0, and its
`tsconfig.json` carries no `baseUrl` and no `@docusaurus/tsconfig` extend (fleet ledger, Docusaurus on TS 7).

After any update, run `yarn install --immutable`, `yarn typecheck`, and `yarn build`, then serve the exact
`build/` output and check desktop and mobile Chrome. Production output must contain no source maps.

`build` runs with `NODE_OPTIONS=--no-experimental-webstorage`: Docusaurus' SSG touches Node 26's disabled
`localStorage` and prints an ExperimentalWarning. Upstream has no option; re-check on each Docusaurus minor and
remove the flag when a build without it prints nothing.

## History

- 2026-12-03 — Refreshed Node to 26.14.0 LTS, Yarn to 4.19.0 and `@types/node` to 26.6.11. `npm-check-updates` found no other direct package update. The existing TypeScript 7 check remains valid for this docs-only site; the app has a separate toolchain.
- 2026-12-03 — Refreshed compatible transitive releases with `yarn up -R '*'`. Recursive high/critical audit entries fell from 43 to 27. The remaining four package names are build/development dependencies constrained by upstream ranges: `serialize-javascript@6.0.2` through `copy-webpack-plugin@11` (`^6`), `tinypool@1.1.1` through Docusaurus 3.10.2 (`^1`), `websocket-driver@0.7.5` through `sockjs@0.3.24` (`^0.7`), and `tar@7.5.24` through `node-gyp@13.1.0` (`^7`). Their fixed latest majors are outside those declared ranges. Recheck after the corresponding upstream consumer releases; do not override its peer/dependency contract to silence the audit.
- 2026-11-16 — Node 26.13.1 LTS pass: `.nvmrc` created at 26.13.1, `engines.node` `>=20.0` → `>=26.13.1`. Every
  package was already on its latest stable (`npm-check-updates` reported nothing to move).
