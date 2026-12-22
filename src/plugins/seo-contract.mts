/**
 * The build-output SEO contract (SA-P24, P26, P29, P30): the build fails instead of a search console finding it a
 * month later. `yarn build` runs it last (`yarn seo:contract`; `.mts` so Node runs it as a module), on the files
 * GitHub Pages will serve, after every plugin has written its output.
 *
 * - `trailingSlash: true`: every page is `<route>/index.html`, so GitHub Pages 301s `/x` to `/x/` and never
 *   404s the slashed form (SA-P26).
 * - Every page: one `<title>`, one description, one self-canonical in the slashed form, no `noindex` except
 *   the 404 page and `/search`; every JSON-LD block parses (SA-P24, P29, P30).
 * - Every `sitemap.xml` URL is slashed and exists in the output.
 * - Every language's search index holds that language's own words, not only what English rules leave of them.
 */
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const PAGE_EXCEPTIONS = new Set(['404.html', 'search/index.html']);

function htmlFiles(dir: string, base = dir): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full, base);
    return entry.name.endsWith('.html') ? [path.relative(base, full)] : [];
  });
}

const count = (html: string, pattern: RegExp): number => html.match(pattern)?.length ?? 0;
const isRedirectPage = (html: string): boolean => /http-equiv=["']?refresh/i.test(html);

/**
 * Checks one built page against the contract.
 *
 * @param html - the page's HTML
 * @param file - its path relative to the locale's output folder
 * @param siteUrl - the site origin; a canonical on another origin (a page sharing a sister site's words) keeps
 *   that site's URL form, so only same-origin canonicals must be slashed
 * @returns the problems found, empty when the page passes
 */
export function pageProblems(html: string, file: string, siteUrl: string): string[] {
  if (PAGE_EXCEPTIONS.has(file) || isRedirectPage(html)) return [];
  const problems: string[] = [];
  const titles = count(html, /<title[\s>]/g);
  const descriptions = count(html, /<meta[^>]+name=["']?description["']?[\s>/]/g);
  const canonicals = [...html.matchAll(/<link[^>]+rel=["']?canonical["']?[^>]*>/g)];
  if (titles !== 1) problems.push(`${titles} <title> tags`);
  if (descriptions !== 1) problems.push(`${descriptions} meta descriptions`);
  if (canonicals.length !== 1) problems.push(`${canonicals.length} canonicals`);
  const href = /href=["']?([^"'\s>]+)/.exec(canonicals[0]?.[0] ?? '')?.[1] ?? '';
  if (canonicals.length === 1 && href.startsWith(siteUrl) && !href.endsWith('/')) problems.push(`canonical ${href} is not in the slashed form`);
  if (/<meta[^>]+name=["']?robots["']?[^>]+noindex/i.test(html)) problems.push('noindex on a public page');
  for (const [, json] of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json ?? '');
    } catch {
      problems.push('a JSON-LD block does not parse');
    }
  }
  return problems.map((problem) => `${file}: ${problem}`);
}

/**
 * Turns a route into the file GitHub Pages serves for it under `trailingSlash: true`.
 *
 * @param outDir - the locale's output folder
 * @param route - a route such as `/domains/health` or `/`
 * @returns the absolute path of `<route>/index.html`
 */
const servedFile = (outDir: string, route: string): string => path.join(outDir, route.replace(/^\/|\/$/g, ''), 'index.html');

/** The product band: every main product is a followed link in the served home page, and the roster carries no private path. */
function checkProductBand(siteDir: string, buildDir: string): string[] {
  const raw = readFileSync(path.join(siteDir, 'src/data/ecosystem.json'), 'utf8');
  const roster = JSON.parse(raw) as {products: {id: string; mainOrder: number; liveUrl: string}[]};
  const home = readFileSync(path.join(buildDir, 'index.html'), 'utf8');
  const links = [...home.matchAll(/<a\b[^>]*>/g)].map(([tag]) => tag);
  const problems = roster.products.filter((product) => product.mainOrder > 0).flatMap((product) => {
    const own = links.filter((tag) => new RegExp(`href=["']?${product.liveUrl.replaceAll('.', '\\.')}/?["'\\s>]`).test(tag));
    if (own.length === 0) return [`index.html: the product band has no link to ${product.id}`];
    return own.some((tag) => /rel=["'][^"']*(nofollow|ugc|sponsored)/.test(tag)) ? [`index.html: the link to ${product.id} is not followed`] : [];
  });
  if (/production-projects|brandKit|"source"|\.md"/.test(raw)) problems.push('src/data/ecosystem.json carries a private path');
  return problems;
}

/**
 * Checks one locale's output folder.
 *
 * @param params.outDir - the locale's output folder (`build` for English, `build/<locale>` otherwise)
 * @param params.prefix - the locale's path prefix (`''` or `/fr`)
 * @param params.siteUrl - the site origin
 * @param params.skip - top-level folders that belong to other locales
 * @returns the problems found
 */
export function checkLocale({outDir, prefix, siteUrl, skip}: {
  outDir: string; prefix: string; siteUrl: string; skip: ReadonlySet<string>;
}): string[] {
  const problems: string[] = [];
  const files = readdirSync(outDir, {withFileTypes: true}).flatMap((entry) => {
    if (entry.isDirectory()) return skip.has(entry.name) ? [] : htmlFiles(path.join(outDir, entry.name), outDir);
    return entry.name.endsWith('.html') ? [entry.name] : [];
  });
  for (const file of files) {
    const relative = file.split(path.sep).join('/');
    if (!relative.endsWith('index.html') && !PAGE_EXCEPTIONS.has(relative)) {
      problems.push(`${relative}: a page outside <route>/index.html is a 404 for its slashed address`);
    }
    problems.push(...pageProblems(readFileSync(path.join(outDir, file), 'utf8'), relative, siteUrl));
  }
  const sitemap = path.join(outDir, 'sitemap.xml');
  if (existsSync(sitemap)) {
    for (const [, loc = ''] of readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
      if (!loc.startsWith(siteUrl)) continue;
      if (!loc.endsWith('/') && !/\.[a-z]+$/.test(loc)) problems.push(`sitemap: ${loc} is not in the slashed form`);
      const route = loc.slice(siteUrl.length);
      const own = route === prefix || route.startsWith(`${prefix}/`) ? route.slice(prefix.length) : null;
      if (own !== null && !/\.[a-z]+$/.test(own) && !existsSync(servedFile(outDir, own))) problems.push(`sitemap: ${loc} has no page in the output`);
    }
  }
  return problems.map((problem) => `${prefix || '/'} ${problem}`);
}

/** The letters a language's indexed words are written in; English rules drop words made only of the first six. */
const SCRIPTS: Record<string, RegExp> = {
  'zh-Hans': /^\p{Script=Han}{2,}$/u,
  ja: /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]{2,}$/u,
  hi: /^\p{Script=Devanagari}{2,}$/u,
  ar: /^\p{Script=Arabic}{2,}$/u,
  ur: /^\p{Script=Arabic}{2,}$/u,
  ru: /^\p{Script=Cyrillic}{2,}$/u,
};
const LATIN_STEMMERS: Record<string, string> = {es: 'stemmer-es', fr: 'stemmer-fr', 'pt-BR': 'stemmer-pt'};
const LEAST_WORDS = 300;

/**
 * Checks that a language's pages were indexed by its own rules.
 * @param outDir - the locale's output folder
 * @param locale - the locale code
 * @returns the problems found
 */
export function searchProblems(outDir: string, locale: string): string[] {
  const file = readdirSync(outDir).find((name) => /^search-index.*\.json$/.test(name));
  if (!file) return [`/${locale} has no search index`];
  const parts = JSON.parse(readFileSync(path.join(outDir, file), 'utf8')) as {index: {pipeline: string[]; invertedIndex: [string, unknown][]}}[];
  const stemmer = LATIN_STEMMERS[locale];
  if (stemmer) return parts.every(({index}) => index.pipeline.includes(stemmer)) ? [] : [`/${locale} search index was built without ${stemmer}`];
  const script = SCRIPTS[locale];
  if (!script) return [`/${locale} has no search check: add its script to SCRIPTS`];
  const words = new Set(parts.flatMap(({index}) => index.invertedIndex.map(([word]) => word)).filter((word) => script.test(word)));
  return words.size >= LEAST_WORDS ? [] : [`/${locale} search index holds ${words.size} words in its own script, expected ${LEAST_WORDS} or more`];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // The site root is the nearest folder above this file holding docusaurus.config.ts (plugins/ or src/plugins/).
  let siteDir = path.dirname(fileURLToPath(import.meta.url));
  while (!existsSync(path.join(siteDir, 'docusaurus.config.ts')) && path.dirname(siteDir) !== siteDir) siteDir = path.dirname(siteDir);
  const config = readFileSync(path.join(siteDir, 'docusaurus.config.ts'), 'utf8');
  const siteUrl = /const SITE_URL\s*=[^\n]*?'(https?:\/\/[^']+)'/.exec(config)?.[1] ?? '';
  const problems: string[] = [];
  if (!/^\s*trailingSlash: true,/m.test(config)) problems.push('trailingSlash must be true: GitHub Pages 404s the slashed form otherwise');
  const buildDir = path.join(siteDir, 'build');
  const i18nDir = path.join(siteDir, 'i18n');
  const locales = existsSync(i18nDir) ? readdirSync(i18nDir).filter((locale) => locale !== 'en') : [];
  const builtLocales = locales.filter((locale) => existsSync(path.join(buildDir, locale, 'index.html')));
  const skip = new Set(locales);
  problems.push(...checkLocale({outDir: buildDir, prefix: '', siteUrl, skip}));
  problems.push(...checkProductBand(siteDir, buildDir));
  for (const locale of builtLocales) {
    problems.push(...checkLocale({outDir: path.join(buildDir, locale), prefix: `/${locale}`, siteUrl, skip: new Set()}));
    problems.push(...searchProblems(path.join(buildDir, locale), locale));
  }
  if (problems.length > 0) {
    process.stderr.write(`seo-contract: ${problems.length} problem(s)\n${problems.slice(0, 60).join('\n')}\n`);
    process.exit(1);
  }
  process.stdout.write(`seo-contract: ${1 + builtLocales.length} locale(s) pass\n`);
}
