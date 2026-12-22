# Zaions docs — project guide (AGENTS.md)

<!-- fleet:node-26-14-0 v1 --> Node 26.14.0 LTS (.nvmrc), package pass — 2026-12-03

**Last Updated:** 2026-12-22. Claude Code reads `CLAUDE.md`; other agents read `AGENTS.md`. The two are
identical except this header line. Change both together. Fleet law auto-loads from `~/.claude/rules/`;
never copy it here.

Context, Gitignore, build and browser output were verified 2026-10-21. The next routine context optimization
is eligible 2026-11-20. Fleet evidence lives in the private parent root's maintenance record.

## What this is

The public docs site for Zaions, https://docs.zaions.com. Docusaurus 3 (docs-only, `routeBasePath: '/'`),
TypeScript ~7.0.2, Yarn 4 (`nodeLinker: node-modules`). Public repo `aoneahsan/zaions-docs`, remote `o`,
primary branch `main`. The approved copy lives in the parent planning kit (`../`), outside this repo.

## Links

| What | URL |
|---|---|
| Docs (this site) | https://docs.zaions.com |
| Agency site | https://zaions.com |
| Repo | https://github.com/aoneahsan/zaions-docs |

## Hard rules

- **Words come only from the approved copy** in `../docs/story/drafts/docs.md` (GATE 4, 2026-10-09) and
  `../docs/story/drafts/ui.md`. A page change starts there, through the story workflow; never invent copy.
- **Figures live once** in `src/data/site.ts` (package floors, phone, product count). No price typed in MDX.
- **Public repo:** no secret, `.env`, private repo link or internal tool name, anywhere.
- **GitHub Pages only**, published by hand: `yarn build`, then copy `build/` onto the `gh-pages` branch (no GitHub Actions in his repos). Never Firebase.
- **No refund, warning or "before you pay" copy** on any page; no `:::warning`/`:::danger` on Packages or
  Paying an invoice.
- `docs/MANUAL-TASKS.md` is excluded from the build; keep the docs `exclude` list when editing config.
- Formatting-only commits stay out of `docs/*.mdx`: each page's "Page updated" date is its last commit.

## Commands

`yarn start` / `yarn serve` on port **5971** · `yarn build` (link check; needs ≥ 1 commit) · `yarn typecheck`.

## Languages

Ten: English at `/`, the other nine at `/<code>/`. `src/data/locales.ts` is the one list; `ready: true` puts a language in the
build. Pages live in `i18n/<code>/docusaurus-plugin-content-docs/current/`, interface words in `i18n/<code>/*.json`. A page
change in English is finished only when the nine others carry it: `yarn i18n:check` (first in `yarn build`) fails on a missing
page or key, a changed link, component, placeholder or plural set, and English left behind. `yarn i18n:check <code>` checks
one language, ready or not. Prices, email addresses and product counts stay components. The header globe and the footer button
open the same list (`src/components/LocaleChoice/`).

## Where things live

See `README.md` → "Where things live". Owner-only steps: `docs/MANUAL-TASKS.md`.

## Blog

`blog/` holds the team's posts, one `.md` each (front matter: `slug`, `title`, `description`, `authors: [team]`, `image`,
`date`). `markdown.format` is `detect`, so a `.md` post marks its excerpt with `<!-- truncate -->` after the opening line. Each
image goes in `static/img/social/`. Empty, the blog stays off; the first post turns on the blog, its RSS and Atom feeds, its
search index, its sitemap entries (a post dated by the day it was published, `/blog` by its newest post), its place on
`/sitemap`, `/feed` and `/feed.xml`, and the Blog links. The words live in `src/data/blog.ts` (2026-11-22).

## Stop-work Git gate

<!-- RULE:stop-work-git-gate v2026-10-21 -->

Before stopping, commit every legitimate change and work-progress checkpoint in this repository and each independent nested repository, fetch and merge the designated upstream, push the documented working branch, then verify an empty worktree and `0 0` ahead/behind. Never stash, discard, reset, rebase, or force-push. If synchronization is blocked, report the exact repository, branch, blocker, and next action instead of calling the work complete. The full workflow remains authoritative in `~/.claude/rules/git-workflow.md`.

## Owner-typed exceptions

| Date | His words (verbatim) | Thing | Exception |
| --- | --- | --- | --- |
| 2026-12-21 | "DEPLOY EACH AS YOU FINISH IT AS BEST AS POSSIBLE, I APPROVE" | The long home pages (site and docs home, 3,000+ words) written in the SEO + AEO programme on 21 December 2026 (projects-finalization-record#4, `seo-aeo-fix/home-content-brief.md`) | GATE 4 (owner sign-off before publishing new reader-facing words) is waived for these home pages: each deploys as it is finished. Approved words elsewhere stay as they are. |
