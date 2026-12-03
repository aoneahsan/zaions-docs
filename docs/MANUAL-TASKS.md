# Manual tasks (owner only)

Last Updated: 2026-12-02. Excluded from the site build (`docusaurus.config.ts` → docs `exclude`).

## ⏳ Pending

| # | Task | Why only you | Detailed runbook | Status |
|---|---|---|---|---|
| 1 | Add a Google Search Console property for `https://docs.zaions.com` (and Bing Webmaster Tools), then submit `https://docs.zaions.com/sitemap.xml` | Property verification needs your Google/Bing account | Search Console → Add property → URL prefix → verify (HTML tag or DNS TXT) → Sitemaps | ⏳ |

**Readback, 2026-12-02:** The signed-in Google `sc-domain:docs.zaions.com` and Bing `https://docs.zaions.com/` properties exist. Both show `https://docs.zaions.com/sitemap.xml` successful with 19 discovered URLs, matching the live file. The dated evidence is in the private parent project's `docs/search-consoles/2026-12-02-desktop-followup.md`. Row 1 remains pending for owner confirmation.

## ✅ Completed

- 2026-10-08 — DNS: `docs` CNAME → `aoneahsan.github.io` (verified with dig).
