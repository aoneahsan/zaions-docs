/**
 * The site-pages plugin: the readable `/sitemap` and `/feed` pages, the RSS 2.0 `/feed.xml`, and a truthful
 * `<lastmod>` on every `sitemap.xml` URL.
 *
 * The feed lists the docs pages themselves, each dated by the day its file last changed in git (`showLastUpdateTime`;
 * the site is built from a full local clone), and once the blog has posts, each post on the day it was published. A
 * page with no git date fails the build: a date is never invented. The pages and the XML read one list, so they
 * cannot disagree.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import type { BlogContent } from '@docusaurus/plugin-content-blog';
import type { LoadedContent as DocsContent } from '@docusaurus/plugin-content-docs';
import type { AllContent, LoadContext, Plugin } from '@docusaurus/types';
import { withoutLocale } from '../data/locales';

/**
 * Docusaurus writes every route module's path into the client bundle, so the absolute path createData returns
 * would publish this machine's folders and give each machine different chunk names. addRoute gets the alias.
 */
function generatedModule(generatedFilesDir: string, file: string): string {
  return `@generated/${relative(generatedFilesDir, file).split(sep).join('/')}`;
}

/** Fails the build when any client bundle still carries this site's absolute path. */
function assertNoLocalPaths(outDir: string, siteDir: string): void {
  const jsDir = join(outDir, 'assets', 'js');
  const forms = [siteDir.split(sep).join('/'), siteDir.split(sep).join('\\\\')];
  for (const file of readdirSync(jsDir).filter((name) => name.endsWith('.js'))) {
    const text = readFileSync(join(jsDir, file), 'utf8');
    const found = forms.find((form) => text.includes(form));
    if (found) throw new Error(`${file} carries the local path ${found}: pass createData paths to addRoute through generatedModule()`);
  }
}

/** One page as its `/sitemap` card shows it. */
export interface SitePage {
  readonly permalink: string;
  readonly title: string;
  readonly description: string;
  readonly tags: readonly string[];
}

/** One `/feed` entry: a doc and the day its file last changed (`YYYY-MM-DD`, UTC). */
export interface SiteEntry extends SitePage {
  readonly date: string;
}

/** A `/sitemap` group: the top-level pages together, or one sidebar's pages under its own label. */
export interface SiteGroup {
  readonly key: string;
  readonly label: string;
  readonly pages: readonly SitePage[];
}

/** What `/sitemap` and `/feed` draw, written once per build. */
export interface SitePagesData {
  readonly home: SitePage;
  readonly groups: readonly SiteGroup[];
  /** Every listed doc and blog post, newest change first: also the `/feed.xml` list. */
  readonly entries: readonly SiteEntry[];
  /** How many of the entries are blog posts: none until the first post is published. */
  readonly posts: number;
}

type DocsVersion = DocsContent['loadedVersions'][number];
type DocMetadata = DocsVersion['docs'][number];

const DOCS_PLUGIN = 'docusaurus-plugin-content-docs';
const PAGES_PLUGIN = 'docusaurus-plugin-content-pages';

/** A Markdown page (`src/pages/*.md`) as the pages plugin loads it, with its git date. */
interface MarkdownPage {
  readonly type: string;
  readonly permalink: string;
  readonly title?: string;
  readonly description?: string;
  readonly lastUpdatedAt?: number;
}

/** The Compare category's label, as `sidebars.ts` names it. Every other doc is the guide itself. */
const COMPARE_LABEL = 'Compare';

/** Doc ids in the order `sidebars.ts` lists them, flattened (a category's own page first, then its items). */
function sidebarOrder(): string[] {
  type Item = string | { type?: string; link?: { id?: string }; items?: Item[] };
  const flat = (items: readonly Item[]): string[] =>
    items.flatMap((item) =>
      typeof item === 'string' ? [item] : [...(item.link?.id ? [item.link.id] : []), ...flat(item.items ?? [])],
    );
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const sidebars = (require('../../sidebars') as { default: Record<string, readonly Item[]> }).default;
  return Object.values(sidebars).flatMap(flat);
}

/** Each doc's date by served path without its language prefix, read by {@link withLastmod}. */
const datedPages = new Map<string, string>();

/**
 * The address a doc is really served at: `trailingSlash: false` serves `/tutorials`, not `/tutorials/`.
 *
 * @param permalink - the docs plugin's permalink
 * @returns the served path
 */
function served(permalink: string): string {
  return permalink.length > 1 ? permalink.replace(/\/+$/, '') : permalink;
}

/**
 * A doc as its card shows it.
 *
 * @param doc - the docs plugin's metadata for one page
 * @returns the card data
 */
function docPage(doc: DocMetadata): SitePage {
  return {
    permalink: served(doc.permalink),
    title: doc.title,
    description: doc.description,
    // Topics are front matter, not tag routes: the /tags/* pages were retired (zaions-docs#1, SA-P32).
    tags: Array.isArray((doc.frontMatter as {topics?: unknown}).topics) ? ((doc.frontMatter as {topics: unknown[]}).topics).map(String) : [],
  };
}

/**
 * The docs in two groups, in `sidebars.ts` order: the guide, then the Compare pages. A doc the sidebar does not list
 * goes last in its group, so nothing is left off the page.
 *
 * @param version - the docs version the site shows
 * @returns the non-empty groups
 */
function docsGroups(version: DocsVersion): SiteGroup[] {
  const order = sidebarOrder();
  const rank = (doc: DocMetadata): number => {
    const at = order.indexOf(doc.id);
    return at === -1 ? order.length : at;
  };
  const listed = version.docs
    .filter((doc) => !doc.unlisted && !doc.draft)
    .sort((a, b) => rank(a) - rank(b) || a.permalink.localeCompare(b.permalink));
  const isCompare = (doc: DocMetadata): boolean => doc.id === 'compare/index' || doc.id.startsWith('compare/');
  const groups: SiteGroup[] = [
    { key: 'start', label: 'Start here', pages: listed.filter((doc) => !isCompare(doc)).map(docPage) },
    { key: 'compare', label: COMPARE_LABEL, pages: listed.filter(isCompare).map(docPage) },
  ];
  return groups.filter((group) => group.pages.length > 0);
}

/**
 * Every listed doc as a feed entry, newest change first.
 *
 * @param version - the docs version the site shows
 * @returns the entries
 * @throws when a doc has no git date, title or description
 */
function docsEntries(version: DocsVersion): SiteEntry[] {
  return version.docs
    .filter((doc) => !doc.unlisted && !doc.draft)
    .map((doc) => {
      if (typeof doc.lastUpdatedAt !== 'number') {
        throw new Error(`site-pages: ${doc.permalink} has no git date; refusing to invent a feed date.`);
      }
      if (!doc.title.trim() || !doc.description.trim()) {
        throw new Error(`site-pages: ${doc.permalink} needs a title and description for the feed.`);
      }
      return { ...docPage(doc), date: new Date(doc.lastUpdatedAt).toISOString().slice(0, 10) };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.permalink.localeCompare(b.permalink));
}

/**
 * The blog posts the blog plugin loaded, each dated by the day it was published. Drafts are already gone from a
 * production build; an unlisted post stays out, as it does from the blog's own lists. Empty while the blog is off.
 *
 * @param allContent - every plugin's loaded content
 * @returns one entry per listed post, newest first
 */
function blogEntries(allContent: AllContent): SiteEntry[] {
  const blog = allContent['docusaurus-plugin-content-blog']?.['default'] as BlogContent | undefined;
  return (blog?.blogPosts ?? [])
    .filter((post) => !post.metadata.unlisted)
    .map(({ metadata }) => ({
      permalink: metadata.permalink,
      title: metadata.title,
      description: metadata.description,
      tags: [],
      date: new Date(metadata.date).toISOString().slice(0, 10),
    }))
    .sort((a, b) => b.date.localeCompare(a.date) || a.permalink.localeCompare(b.permalink));
}

/**
 * The blog as one `/sitemap` group, led by the blog's own page: empty until the blog has a post. Its title and
 * description are the blog plugin's (`src/data/blog.ts`), so they have one source.
 *
 * @param allContent - every plugin's loaded content
 * @param posts - the blog's entries
 * @param baseUrl - the language's root path (`/` or `/ar/`)
 * @returns no group, or the Blog group
 */
function blogGroup(allContent: AllContent, posts: readonly SiteEntry[], baseUrl: string): SiteGroup[] {
  const blog = allContent['docusaurus-plugin-content-blog']?.['default'] as BlogContent | undefined;
  if (blog === undefined || posts.length === 0) return [];
  const index: SitePage = { permalink: `${baseUrl}blog`, title: blog.blogTitle, description: blog.blogDescription, tags: [] };
  return [{ key: 'blog', label: 'Blog', pages: [index, ...posts.map(({ date: _date, ...page }) => page)] }];
}

/**
 * Escapes text for XML.
 *
 * @param value - raw text
 * @returns escaped text
 */
function xml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * The RSS 2.0 document for the entries.
 *
 * @param entries - newest first
 * @param site - channel title, description, language and absolute site URL (with trailing slash)
 * @returns the XML
 */
function renderFeed(entries: readonly SiteEntry[], site: { title: string; description: string; url: string; language: string }): string {
  const newest = entries[0];
  if (newest === undefined) throw new Error('site-pages: refusing to write an empty feed.');
  const rfc822 = (date: string): string => new Date(`${date}T00:00:00Z`).toUTCString();
  const items = entries
    .map((entry) => {
      const link = new URL(entry.permalink, site.url).toString();
      const categories = entry.tags.map((tag) => `\n      <category>${xml(tag)}</category>`).join('');
      return `    <item>
      <title>${xml(entry.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${rfc822(entry.date)}</pubDate>
      <description>${xml(entry.description)}</description>${categories}
    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(site.title)}</title>
    <link>${xml(site.url)}</link>
    <description>${xml(site.description)}</description>
    <language>${xml(site.language)}</language>
    <lastBuildDate>${rfc822(newest.date)}</lastBuildDate>
    <atom:link href="${xml(new URL('feed.xml', site.url).toString())}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

/**
 * Dates every sitemap URL. A doc takes its own git date; a page that lists others (home, `/sitemap`, `/feed`, a
 * category index) takes the newest date of the docs it lists.
 *
 * @param items - the sitemap plugin's entries
 * @returns the same entries with a lastmod and no changefreq or priority
 * @throws when the plugin has not run, or naming a URL still undated
 */
export function withLastmod<Item extends { readonly url: string }>(items: readonly Item[]): Item[] {
  if (datedPages.size === 0) {
    throw new Error('site-pages: no doc dates were collected, so sitemap.xml cannot be dated.');
  }
  const newest = (inside: (pathname: string) => boolean): string | undefined =>
    [...datedPages]
      .filter(([pathname]) => inside(pathname))
      .reduce<string | undefined>((max, [, date]) => (max === undefined || date > max ? date : max), undefined);
  const listsEverything = new Set(['/', '/sitemap', '/feed']);
  return items.map((item) => {
    // Slashless, like the dated permalinks (`served`), whatever `trailingSlash` puts on the URL.
    const pathname = withoutLocale(served(new URL(item.url).pathname));
    const lastmod =
      datedPages.get(pathname) ??
      (listsEverything.has(pathname) ? newest(() => true) : newest((doc) => doc.startsWith(`${pathname}/`)));
    if (lastmod === undefined) throw new Error(`site-pages: ${item.url} has no date and lists no dated doc.`);
    return { ...item, lastmod, changefreq: null, priority: null };
  });
}

/**
 * The plugin: adds `/sitemap` and `/feed`, writes `/feed.xml`, and records each doc's date.
 *
 * @param context - the site's load context
 * @returns the plugin
 */
export default function sitePages(context: LoadContext): Plugin {
  let data: SitePagesData | undefined;
  return {
    name: 'site-pages',
    async allContentLoaded({ allContent, actions }) {
      const docs = (allContent as AllContent)[DOCS_PLUGIN]?.['default'] as DocsContent | undefined;
      const version = docs?.loadedVersions.find((loaded) => loaded.isLast) ?? docs?.loadedVersions[0];
      if (version === undefined) throw new Error('site-pages: the docs plugin (id "default") must be on.');
      // Markdown pages (About) join the "Start here" cards and carry their own git date into sitemap.xml.
      const mdPages = (((allContent as AllContent)[PAGES_PLUGIN]?.['default'] ?? []) as MarkdownPage[]).filter(
        (page) => page.type === 'mdx',
      );
      const groups = docsGroups(version);
      const extra: SitePage[] = mdPages.map((page) => ({
        permalink: served(page.permalink),
        title: page.title ?? page.permalink,
        description: page.description ?? '',
        tags: [],
      }));
      if (extra.length > 0) {
        const start = groups.find((group) => group.key === 'start');
        if (start === undefined) groups.unshift({ key: 'start', label: 'Start here', pages: extra });
        else groups[groups.indexOf(start)] = { ...start, pages: [...start.pages, ...extra] };
      }
      const posts = blogEntries(allContent as AllContent);
      data = {
        home: { permalink: context.baseUrl, title: context.siteConfig.title, description: context.siteConfig.tagline, tags: [] },
        groups: [...groups, ...blogGroup(allContent as AllContent, posts, context.baseUrl)],
        entries: [...docsEntries(version), ...posts].sort(
          (a, b) => b.date.localeCompare(a.date) || a.permalink.localeCompare(b.permalink),
        ),
        posts: posts.length,
      };
      datedPages.clear();
      for (const entry of data.entries) datedPages.set(withoutLocale(entry.permalink), entry.date);
      for (const page of mdPages) {
        if (typeof page.lastUpdatedAt !== 'number') {
          throw new Error(`site-pages: ${page.permalink} has no git date; enable pages.showLastUpdateTime.`);
        }
        datedPages.set(withoutLocale(served(page.permalink)), new Date(page.lastUpdatedAt).toISOString().slice(0, 10));
      }
      const site = generatedModule(context.generatedFilesDir, await actions.createData('site-pages.json', JSON.stringify(data)));
      actions.addRoute({ path: `${context.baseUrl}sitemap`, component: '@site/src/components/SitemapPage', exact: true, modules: { site } });
      actions.addRoute({ path: `${context.baseUrl}feed`, component: '@site/src/components/FeedPage', exact: true, modules: { site } });
    },
    async postBuild({ outDir, siteConfig }) {
      assertNoLocalPaths(outDir, context.siteDir);
      if (data === undefined) throw new Error('site-pages: postBuild ran before the content loaded.');
      const url = new URL(siteConfig.baseUrl, siteConfig.url).toString();
      await writeFile(
        join(outDir, 'feed.xml'),
        renderFeed(data.entries, { title: siteConfig.title, description: siteConfig.tagline ?? '', url, language: context.i18n.currentLocale }),
        'utf8',
      );
    },
  };
}
