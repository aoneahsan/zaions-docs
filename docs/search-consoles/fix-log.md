# Search-console fix log — zaions-docs

Fixed path in every repo (`aoneahsan-cccs-search-issue-remediation`). Newest first. Not published: excluded in
`docusaurus.config.ts`. The audit session retests with the commands under **Retest**.

## Comparison guides: checked date · 2026-12-20 · commit: see `git log -- docs/search-consoles/fix-log.md`

| What was wrong | Root fix | Contract |
|---|---|---|
| The six guides under `/compare` said "Last checked November 24, 2026" | The example dates behind zaions.com/compare were read again on 2026-12-20; the guides and their `last_update` now say December 20, 2026. No guide repeats a figure that changed | none added; live proof live 2026-12-20 |

## zaions-portfolio-company-app#1, box B: the link from docs.zaions.com · 2026-12-20 · commit: see `git log -- docs/search-consoles/fix-log.md`

| What was wrong | Root fix | Contract |
|---|---|---|
| The band before the footer wrote one product into the HTML and swapped it in the browser | `src/theme/Footer/index.tsx`: all 20 main products are in the HTML of every page as followed links | `yarn seo:contract` fails when one is missing or nofollow (it failed on the previous build) |
| The product list was from 2026-11-27: SlackVault and aoneahsan.com missing, old addresses for macleanup and Strata Storage, sentences that had stopped being true, and paths from our own machine in the data file | `src/data/ecosystem.json` taken again from the central roster (`c9741fb`); the 14 pages whose facts changed rewritten; each page links the product's documentation | fails on a private path in the data file |

Pending: Google re-crawl (signed-in console).

## zaions-docs#1 (and the docs.zaions.com boxes of zaions-portfolio-company-app#1) · 2026-11-27 · commit: see `git log -- docs/search-consoles/fix-log.md`

Status: live-verified, google-pending (commit `7e72502`, gh-pages `665b54b`, IndexNow 200): `/PACKAGES/` and `/tags/phone/`
answer redirect pages to the live equivalents; FAQPage, sameAs and founder in the home's raw HTML; 0 unslashed sitemap URLs. `yarn build` (zero warnings) ends with
`yarn seo:contract` (`src/plugins/seo-contract.mts`), which caught 6 tag pages with no meta description and failed on a
planted noindex on `/faq/`, then passed. Rendered `/` at 1440.

| Box | SA | What was wrong (evidence) | Root fix (file) | Contract | Live proof |
|---|---|---|---|---|---|
| 1 · `docs.zaions.com/PACKAGES/` 404 | P31 / P26 | an old upper-case address; also `trailingSlash: false` 404ed every slashed URL | `docusaurus.config.ts`: `trailingSlash: true`, and a redirect `/PACKAGES` → `/packages` (`@docusaurus/plugin-client-redirects`); `src/plugins/site-pages.ts` dates sitemap URLs slashless (`served`) | fails on any `x.html` page, unslashed canonical or sitemap URL | see Retest |
| 2 · publisher without sameAs | P20 | the Organization node had no sameAs and no person | `src/theme/DocItem/Layout/index.tsx`: Organization gains alternateName and sameAs, and a founder Person `https://aoneahsan.com/#person` with the sameAs list aoneahsan.com publishes (values from `owner-profile.json`) | JSON-LD must parse | see Retest |
| 3 · FAQ without FAQPage | P30 | the docs home asks three questions as section headings (`/faq` already had FAQPage) | `src/plugins/faq-schema.ts` now marks up every page in `FAQ_PAGES`: `/faq/` (16) and `/` (3, headings ending in `?`, answers from the paragraphs and lists under them) | the build fails if a count changes | see Retest |
| found · 6 tag pages with no description | P32 | generated `/tags/*` lists | two docs' `tags:` → `topics:` (the `/sitemap` chips keep them); `/tags/*` redirect to the matching page | redirects present | see Retest |

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| Google re-crawl and Validate fix | console | daily audit | Validate fix |

### Retest

```bash
H=https://docs.zaions.com
for p in /PACKAGES/ /tags/phone/ /faq; do printf '%s %s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$H$p")"; done
curl -s "$H/" | grep -oE '"@type":"FAQPage"|"sameAs"|"founder"' | sort | uniq -c
curl -s "$H/sitemap.xml" | grep -oE '<loc>[^<]*</loc>' | grep -vc '/</loc>'   # 0
```

### 2026-12-21 · seo-submit · docs

- IndexNow: 46 addresses, 200
- Google sitemap: sc-domain:zaions.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-22 · seo-submit · docs

- IndexNow: 460 new or changed addresses in groups of 100, 200
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-22 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: not sent, no service account
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)
