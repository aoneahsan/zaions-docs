/**
 * The ten languages of the docs, in the fleet's fixed order: the one table the config, the plugins, the language
 * gate and the components read. English is written first and its addresses carry no prefix; the other nine live
 * under `/<code>/`, as they do on zaions.com.
 */
export interface DocsLocale {
  /** The folder in `i18n/` and the address prefix. */
  readonly code: string;
  /** The language in its own script, as the language list prints it. */
  readonly name: string;
  readonly dir: 'ltr' | 'rtl';
  /** The BCP 47 tag dates and prices are formatted with, the same one zaions.com uses. */
  readonly intl: string;
  /** The lunr languages of this build's search index. */
  readonly search: readonly string[];
  /** True once every page is written and the language gate passes. Until then the default build leaves it out. */
  readonly ready: boolean;
}

export const LOCALES: readonly DocsLocale[] = [
  {code: 'en', name: 'English', dir: 'ltr', intl: 'en-US', search: ['en'], ready: true},
  {code: 'zh-Hans', name: '简体中文', dir: 'ltr', intl: 'zh-Hans-CN', search: ['en', 'zh'], ready: false},
  {code: 'hi', name: 'हिन्दी', dir: 'ltr', intl: 'hi-IN', search: ['en', 'hi'], ready: false},
  {code: 'es', name: 'Español', dir: 'ltr', intl: 'es-419', search: ['en', 'es'], ready: false},
  {code: 'ar', name: 'العربية', dir: 'rtl', intl: 'ar-u-nu-latn', search: ['en', 'ar'], ready: false},
  {code: 'fr', name: 'Français', dir: 'ltr', intl: 'fr-FR', search: ['en', 'fr'], ready: false},
  {code: 'pt-BR', name: 'Português (Brasil)', dir: 'ltr', intl: 'pt-BR', search: ['en', 'pt'], ready: false},
  {code: 'ru', name: 'Русский', dir: 'ltr', intl: 'ru-RU', search: ['en', 'ru'], ready: false},
  {code: 'ja', name: '日本語', dir: 'ltr', intl: 'ja-JP', search: ['en', 'ja'], ready: false},
  // lunr has no Urdu pipeline. The Persian one's word characters take in every Urdu letter; the Arabic one's do not.
  {code: 'ur', name: 'اردو', dir: 'rtl', intl: 'ur-PK-u-nu-latn', search: ['en', 'fa'], ready: false},
];

export const DEFAULT_LOCALE = 'en';

/**
 * A language's row.
 * @param code - the locale code
 * @returns its row
 * @throws when the code is not one of the ten
 */
export function localeInfo(code: string): DocsLocale {
  const found = LOCALES.find((locale) => locale.code === code);
  if (!found) throw new Error(`Unknown docs locale: ${code}`);
  return found;
}

/**
 * The languages this build makes: every ready one, or the ones `DOCS_LOCALES=es,ar` names while they are written.
 * @param asked - the environment value
 * @returns locale codes, English first
 */
export function builtLocales(asked: string | undefined): string[] {
  const codes = asked?.split(',').map((code) => localeInfo(code.trim()).code);
  return LOCALES.filter((locale) => locale.code === DEFAULT_LOCALE || (codes ? codes.includes(locale.code) : locale.ready)).map((locale) => locale.code);
}

/**
 * `/ar/packages/` → `/packages/`; an English path is returned as it is.
 * @param pathname - a path on this site
 * @returns the path without its language prefix
 */
export function withoutLocale(pathname: string): string {
  const [, first = ''] = pathname.split('/');
  if (first === DEFAULT_LOCALE || !LOCALES.some((locale) => locale.code === first)) return pathname;
  return pathname.slice(first.length + 1) || '/';
}

/** zaions.com pages whose text exists in English only keep their one address, as the site itself does. */
const ONE_ADDRESS = /^\/(?:(?:blog|page)\/.|(?:admin|login)(?:\/|$))/;

/**
 * A zaions.com link in the reader's language: `https://zaions.com/pricing` → `https://zaions.com/ar/pricing`.
 * Any other address, a file, and an address that already names a language are returned as they are.
 * @param href - the link
 * @param locale - the reader's locale code
 * @returns the link to print
 */
export function zaionsHref(href: string, locale: string): string {
  if (locale === DEFAULT_LOCALE || !/^https:\/\/zaions\.com(?:[/?#]|$)/.test(href)) return href;
  const url = new URL(href);
  if (ONE_ADDRESS.test(url.pathname) || /\.[a-z0-9]+$/i.test(url.pathname) || withoutLocale(url.pathname) !== url.pathname) return href;
  return `${url.origin}/${locale}${url.pathname === '/' ? '' : url.pathname}${url.search}${url.hash}`;
}
