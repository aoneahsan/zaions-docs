import {DEFAULT_LOCALE, localeInfo, zaionsHref} from './locales';

/**
 * Every changeable figure the docs quote lives here, once.
 *
 * zaions.com renders the same figures from its admin records; this site cannot read them, so when a
 * price, the company email or the product count changes there, change it here too. zaions.com stays the
 * authority (its Pricing, Payments and Contact pages).
 */

/** Package floors in US dollars. Team is per month. */
export const packageFloors = {
  consultation: 0,
  launch: 1000,
  build: 3000,
  team: 5000,
} as const;

export type PackageKey = keyof typeof packageFloors;

/** The mailbox a client writes to, as zaions.com prints it on /contact. */
export const companyEmail = 'hi@zaions.com';

/** Products Zaions built and still runs. Rendered as a floor, e.g. "15+". */
export const productCount = 15;

/** Agency URLs the docs link to, in English. */
export const agency = {
  home: 'https://zaions.com',
  startProject: 'https://zaions.com/start-a-project',
  consultation: 'https://zaions.com/start-a-project?package=free-consultation',
  services: 'https://zaions.com/services',
  pricing: 'https://zaions.com/pricing',
  contact: 'https://zaions.com/contact',
  privacy: 'https://zaions.com/privacy',
  terms: 'https://zaions.com/terms',
  organizationId: 'https://zaions.com/#organization',
} as const;

/**
 * The agency's pages in the reader's language. The organization id names an entity, not a page, so it never changes.
 * @param locale - the reader's locale code
 * @returns the same keys as {@link agency}
 */
export function agencyIn(locale: string): Record<keyof typeof agency, string> {
  const pages = Object.entries(agency).map(([key, href]) => [key, zaionsHref(href, locale)]);
  return {...(Object.fromEntries(pages) as Record<keyof typeof agency, string>), organizationId: agency.organizationId};
}

/**
 * Formats a package floor as US dollars with no cents, e.g. 3000 → "$3,000". Arabic and Urdu print the figure the
 * way the English page does, as zaions.com does.
 * @param key - the package whose floor to format
 * @param locale - the reader's locale code
 * @returns the formatted amount
 */
export function formatFloor(key: PackageKey, locale: string): string {
  const {dir, intl} = localeInfo(locale);
  return new Intl.NumberFormat(dir === 'rtl' ? localeInfo(DEFAULT_LOCALE).intl : intl, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(packageFloors[key]);
}
