/**
 * Joins the languages' sitemaps into the one `/sitemap.xml` (`yarn build` runs it after Docusaurus): every page in
 * every language, each naming the same page in the other languages (`hreflang`, with English as `x-default`). The
 * per-language files are then removed, so search engines read one list.
 */
import {existsSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DEFAULT_LOCALE, LOCALES, withoutLocale} from '../data/locales.ts';

const build = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../build');
const locales = LOCALES.map((locale) => locale.code).filter((code) => code === DEFAULT_LOCALE || existsSync(path.join(build, code, 'index.html')));
const pages = new Map<string, Map<string, {url: string; lastmod: string}>>();

for (const locale of locales) {
  const file = path.join(build, locale === DEFAULT_LOCALE ? '' : locale, 'sitemap.xml');
  for (const [, entry = ''] of readFileSync(file, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const url = /<loc>([^<]+)<\/loc>/.exec(entry)?.[1];
    const lastmod = /<lastmod>([^<]+)<\/lastmod>/.exec(entry)?.[1];
    if (!url || !lastmod) throw new Error(`locale-sitemap: ${locale} lists a page with no address or date`);
    const route = withoutLocale(new URL(url).pathname);
    pages.set(route, (pages.get(route) ?? new Map()).set(locale, {url, lastmod}));
  }
}

const urls = [...pages].flatMap(([route, versions]) => {
  const missing = locales.filter((locale) => !versions.has(locale));
  if (missing.length > 0) throw new Error(`locale-sitemap: ${route} is missing in ${missing.join(', ')}`);
  const link = (hreflang: string, href: string): string => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`;
  const links = [...versions].map(([locale, {url}]) => link(locale, url)).join('') + link('x-default', versions.get(DEFAULT_LOCALE)?.url ?? '');
  return [...versions.values()].map(({url, lastmod}) => `<url><loc>${url}</loc><lastmod>${lastmod}</lastmod>${locales.length > 1 ? links : ''}</url>`);
});
writeFileSync(
  path.join(build, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
);
for (const locale of locales) if (locale !== DEFAULT_LOCALE) rmSync(path.join(build, locale, 'sitemap.xml'));
process.stdout.write(`locale-sitemap: ${pages.size} pages in ${locales.length} language(s)\n`);
