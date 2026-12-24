import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import faqSchemaPlugin from './src/plugins/faq-schema';
import noGlobalHighlighter from './src/plugins/no-global-highlighter';
import rehypeTableLabels from './src/plugins/rehype-table-labels';
import rehypeZaionsLinks from './src/plugins/rehype-zaions-links';
import {resetSearchLanguage} from './src/plugins/search-per-language';
import {BLOG_DESCRIPTION, BLOG_PATH, BLOG_TITLE} from './src/data/blog';
import {DEFAULT_LOCALE, LOCALES, builtLocales, localeInfo, zaionsHref} from './src/data/locales';
import {agencyIn, companyEmail} from './src/data/site';
import {OTHER_PLATFORMS} from './src/data/platforms';

// Public site. Nothing here may carry a secret, a private repository or an internal tool name.
const SITE_URL = 'https://docs.zaions.com';

/** Docusaurus loads this file once per language and names it here: its links, script font and search follow it. */
const LOCALE = localeInfo(process.env.DOCUSAURUS_CURRENT_LOCALE ?? DEFAULT_LOCALE);
const BUILT = builtLocales(process.env.DOCS_LOCALES);
resetSearchLanguage();
const agency = agencyIn(LOCALE.code);
const SCRIPT_FACE = `./src/css/script-faces/${LOCALE.code}.css`;
/** The language's code.json also holds the site's own name and tagline, which Docusaurus does not translate itself. */
const WORDS = JSON.parse(readFileSync(fileURLToPath(new URL(`./i18n/${LOCALE.code}/code.json`, import.meta.url)), 'utf8')) as Record<string, {message: string} | undefined>;
const TAGLINE =
  'How a Zaions project runs, step by step: writing the brief, the written estimate, milestone links, the packages, the handover and paying an invoice.';
const HAS_SCRIPT_FACE = existsSync(fileURLToPath(new URL(SCRIPT_FACE, import.meta.url)));

/**
 * The site's two self-hosted OFL faces (static/fonts, licences beside them). They are declared in the head, not in
 * custom.css: the bundler gives a stylesheet's font a second address, so the preloaded file was fetched twice and the
 * page was laid out again when the late copy arrived.
 */
const FACES = [
  {family: 'Mona Sans', file: 'MonaSans-wdth-wght', range: 'font-weight:200 900;font-stretch:75% 125%'},
  {family: 'Atkinson Hyperlegible Next', file: 'AtkinsonHyperlegibleNext-wght', range: 'font-weight:200 800'},
];

/**
 * Whether blog/ holds a post yet. Until it does, the blog stays off: an empty blog page would sit in sitemap.xml with
 * nothing on it, and a Blog link would point at it. The first post added to blog/ turns on the blog, its RSS and Atom
 * feeds, its search index, its dated sitemap entries, its place on /sitemap, /feed and /feed.xml, and the Blog links.
 */
const BLOG_DIR = fileURLToPath(new URL('./blog', import.meta.url));
const HAS_POSTS = existsSync(BLOG_DIR) && readdirSync(BLOG_DIR).some((name) => name.endsWith('.md') || name.endsWith('.mdx'));

// Page counting. The ID comes from a git-ignored `.env` (see `.env.example`); without one nothing is counted.
try {
  process.loadEnvFile('.env');
} catch {
  // no .env: the site builds without page counting
}
const gaMeasurementId = process.env.GA_MEASUREMENT_ID?.trim() ?? '';

const config: Config = {
  title: WORDS['docs.site.title']?.message ?? 'Zaions docs',
  tagline: WORDS['docs.site.tagline']?.message ?? TAGLINE,
  favicon: 'favicon.ico',

  future: {
    v4: true,
    faster: true,
  },

  url: SITE_URL,
  baseUrl: '/',
  // GitHub Pages serves /brief from brief.html with no redirect, so URLs stay exactly the approved slugs.
  // Every page is `<route>/index.html`: GitHub Pages then 301s `/x` to `/x/`. With `false` it served `x.html` and
  // 404ed every slashed link (`/PACKAGES/` and the rest, zaions-docs#1, SA-P26).
  trailingSlash: true,
  organizationName: 'aoneahsan',
  projectName: 'zaions-docs',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',

  markdown: {
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'throw',
      onBrokenMarkdownImages: 'throw',
    },
  },

  // The ten languages, their direction and their names: src/data/locales.ts.
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: BUILT,
    localeConfigs: Object.fromEntries(
      LOCALES.map((locale) => [
        locale.code,
        {label: locale.name, direction: locale.dir, htmlLang: locale.code},
      ]),
    ),
  },

  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', type: 'image/svg+xml', href: '/img/favicon.svg'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png'}},
    // The site's own RSS feed (src/plugins/site-pages.ts), so readers and crawlers find it from any page.
    {
      tagName: 'link',
      attributes: {rel: 'alternate', type: 'application/rss+xml', title: 'Zaions docs', href: `${SITE_URL}${LOCALE.code === DEFAULT_LOCALE ? '' : `/${LOCALE.code}`}/feed.xml`},
    },
    ...FACES.map(({file}) => ({
      tagName: 'link',
      attributes: {rel: 'preload', href: `/fonts/${file}.woff2`, as: 'font', type: 'font/woff2', crossorigin: 'anonymous'},
    })),
    {
      tagName: 'style',
      attributes: {},
      innerHTML: FACES.map(({family, file, range}) => `@font-face{font-family:'${family}';src:url('/fonts/${file}.woff2') format('woff2');${range};font-style:normal;font-display:swap}`).join(''),
    },
  ],

  customFields: { pageCount: { id: gaMeasurementId } },

  clientModules: ['./src/clientModules/pageCount.ts'],

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          breadcrumbs: true,
          // Labels table cells with their column header, so phones can show each row as a card.
          rehypePlugins: [rehypeTableLabels, [rehypeZaionsLinks, {locale: LOCALE.code}]],
          showLastUpdateTime: true,
          showLastUpdateAuthor: false,
          // `exclude` replaces the defaults, so they are restated. Internal records never publish.
          exclude: [
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            'MANUAL-TASKS.md',
            'PACKAGES.md',
            // docs/search-consoles/ is the fleet's fixed-path record of search-console work, never a page.
            'search-consoles/**',
            'story/**',
          ],
        },
        blog: HAS_POSTS && {
          path: 'blog',
          routeBasePath: BLOG_PATH.slice(1),
          blogTitle: BLOG_TITLE,
          blogDescription: BLOG_DESCRIPTION,
          blogSidebarTitle: 'Recent posts',
          blogSidebarCount: 10,
          postsPerPage: 10,
          showReadingTime: false,
          // A post is dated by the day it was published (its own front matter), in the feed and in sitemap.xml.
          showLastUpdateTime: false,
          showLastUpdateAuthor: false,
          // Every author and tag is defined once, in blog/authors.yml (and blog/tags.yml when a post uses one).
          onInlineAuthors: 'throw',
          onInlineTags: 'throw',
          // markdown.format is 'detect', so a post written as .md marks its excerpt with <!-- truncate -->.
          onUntruncatedBlogPosts: 'throw',
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
            title: BLOG_TITLE,
            description: BLOG_DESCRIPTION,
            copyright: 'Made by the Zaions team.',
            language: 'en-US',
          },
        },
        pages: false,
        theme: {
          customCss: ['./src/css/custom.css', ...(LOCALE.dir === 'rtl' ? ['./src/css/right-to-left.css'] : []), ...(HAS_SCRIPT_FACE ? [SCRIPT_FACE] : [])],
        },
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
          // The blog's tag, author, archive and later list pages only repeat its posts; each post is listed once.
          // Slashed forms too: under `trailingSlash: true` routes end in `/`.
          ignorePatterns: ['/search', '/search/', '/search/**', ...BUILT.map((locale) => `/${locale}/search/**`), '/tags/**', '/blog/tags/**', '/blog/authors/**', '/blog/archive', '/blog/archive/', '/blog/page/**'],
          filename: 'sitemap.xml',
          // Every URL dated: a doc by its git date, /sitemap and /feed by the newest doc (src/plugins/site-pages.ts).
          createSitemapItems: async ({defaultCreateSitemapItems, ...params}) =>
            (require('./src/plugins/site-pages') as typeof import('./src/plugins/site-pages')).withLastmod(
              await defaultCreateSitemapItems(params),
            ),
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexDocs: true,
        indexBlog: HAS_POSTS,
        blogRouteBasePath: BLOG_PATH,
        indexPages: false,
        docsRouteBasePath: '/',
        language: [...LOCALE.search],
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 10,
        searchResultContextMaxLength: 60,
        explicitSearchResultPath: true,
      },
    ],
  ],

  plugins: [
    faqSchemaPlugin,
    noGlobalHighlighter,
    // Search Console still requests /PACKAGES/ (zaions-docs#1).
    // Search Console still requests /PACKAGES/; the generated tag pages were retired (zaions-docs#1).
    ['@docusaurus/plugin-client-redirects', {
      redirects: [
        {from: '/PACKAGES', to: '/packages'},
        {from: ['/tags', '/tags/zaions-com', '/tags/phone', '/tags/appearance', '/tags/privacy'], to: '/using-zaions-com'},
        {from: ['/tags/tours', '/tags/getting-started'], to: '/tours-and-how-it-works'},
      ],
    }],
    // /sitemap, /feed and /feed.xml (every frontend ships the four routes; src/plugins/site-pages.ts).
    (require('./src/plugins/site-pages') as typeof import('./src/plugins/site-pages')).default,
  ],

  themeConfig: {
    image: 'img/zaions-mark.png',
    metadata: [
      { name: 'yandex-verification', content: 'ffc2cf741c9b8c71' },
      {name: 'theme-color', content: '#9434de'},
      {property: 'og:site_name', content: 'Zaions docs'},
      {name: 'twitter:card', content: 'summary'},
    ],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: false,
        autoCollapseCategories: false,
      },
    },
    navbar: {
      title: 'Zaions docs',
      logo: {
        alt: 'Zaions',
        src: 'img/zaions-mark.svg',
        width: 32,
        height: 32,
      },
      items: [
        ...(HAS_POSTS ? [{to: BLOG_PATH, label: 'Blog', position: 'left' as const}] : []),
        {
          type: 'dropdown',
          label: 'Get Zaions',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({label: platform.name, href: zaionsHref(platform.href, LOCALE.code)})),
            {label: 'All apps', to: '/apps'},
          ],
        },
        {type: 'search', position: 'right'},
        {type: 'localeDropdown', position: 'right'},
        {
          href: agency.startProject,
          label: 'Start a project',
          position: 'right',
          className: 'navbar-cta',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: 'Get Zaions',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({label: platform.name, href: zaionsHref(platform.href, LOCALE.code)})),
            {label: 'All apps', to: '/apps'},
          ],
        },
        {
          title: 'Company',
          items: [
            {label: 'Zaions', href: agency.home},
            {label: 'Services', href: agency.services},
            {label: 'Pricing', href: agency.pricing},
            {label: 'Products from Zaions', to: '/ecosystem'},
            {label: 'About the developer', to: '/about-developer'},
          ],
        },
        {
          title: 'Talk to us',
          items: [
            {label: 'Start a project', href: agency.startProject},
            {label: 'Book a free consultation', href: agency.consultation},
            {label: 'Contact', href: agency.contact},
            {html: `<a class="footer__link-item" href="mailto:${companyEmail}">${companyEmail}</a>`},
          ],
        },
        {
          title: 'Legal',
          items: [
            {label: 'Privacy Policy', href: agency.privacy},
            {label: 'Terms of Service', href: agency.terms},
          ],
        },
        {
          title: 'This site',
          items: [
            ...(HAS_POSTS ? [{label: 'Blog', to: BLOG_PATH}] : []),
            {label: 'Every page', to: '/sitemap'},
            {label: 'What changed', to: '/feed'},
          ],
        },
      ],
      // `{year}` is filled in by src/theme/Footer/Copyright, so the translations never carry a year.
      copyright: '© {year} Zaions · Zaions — developed with love by the Zaions team',
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
