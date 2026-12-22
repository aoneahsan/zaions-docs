/**
 * The language gate (`yarn i18n:check`, first in `yarn build`). A ready language must carry every page and every key
 * of the English source with the same links, components, placeholders and headings count, valid plural forms, and no
 * English left behind. `yarn i18n:check ar` checks one language while it is being written.
 */
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DEFAULT_LOCALE, LOCALES, localeInfo} from '../data/locales.ts';

type Catalogue = Record<string, {readonly message?: string} | undefined>;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CATALOGUES = [
  'code.json',
  'docusaurus-theme-classic/navbar.json',
  'docusaurus-theme-classic/footer.json',
  'docusaurus-plugin-content-docs/current.json',
];
const INTERNAL = /^(?:MANUAL-TASKS|PACKAGES)\.md$|^(?:search-consoles|story)\//;
/** Names, addresses and file names that read the same in every language. */
const SAME_EVERYWHERE = /^(?:Zaions( docs)?|zaions\.com|Google Play|[a-z-]+\.(?:xml|txt)|RSS|Blog|[\w.+-]+@[\w.-]+)$/;
/** Languages not written in Latin letters: words there with none of their own letters were left in English. */
const OWN_SCRIPT = new Set(['zh-Hans', 'hi', 'ar', 'ru', 'ja', 'ur']);
const problems: string[] = [];

const read = (file: string): string => readFileSync(path.join(ROOT, file), 'utf8');
const sorted = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map(([, found = '']) => found).sort();
const same = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((value, at) => value === b[at]);

/** How many plural forms a message needs: one per category the language uses for whole numbers and beyond. */
const pluralCount = (locale: string): number => new Intl.PluralRules(locale).resolvedOptions().pluralCategories.length;

function checkMessage(where: string, source: string, target: string, locale: string): void {
  if (target.trim() === '') problems.push(`${where}: empty`);
  const slots = (text: string): string[] => [...new Set(sorted(text, /\{(\w+)\}/g))];
  if (!same(slots(source), slots(target))) problems.push(`${where}: placeholders differ`);
  if (source.includes('|') && target.split('|').length !== pluralCount(locale)) {
    problems.push(`${where}: ${target.split('|').length} plural forms, ${locale} needs ${pluralCount(locale)}`);
  }
  if (source === target && /[A-Za-z]{3}/.test(source.replace(/\{\w+\}/g, '')) && !SAME_EVERYWHERE.test(source) && source.split(/\s+/).length > 1) {
    problems.push(`${where}: still English`);
  } else if (OWN_SCRIPT.has(locale) && /[A-Za-z]{3}/.test(target.replace(/\{\w+\}/g, '')) && !/(?!\p{Script=Latin})\p{L}/u.test(target) && !SAME_EVERYWHERE.test(target)) {
    problems.push(`${where}: no letters of its own script: ${target}`);
  }
}

function checkCatalogue(file: string, locale: string): void {
  const target = `i18n/${locale}/${file}`;
  if (!existsSync(path.join(ROOT, target))) return void problems.push(`${target}: missing file`);
  const english = JSON.parse(read(`i18n/${DEFAULT_LOCALE}/${file}`)) as Catalogue;
  const words = JSON.parse(read(target)) as Catalogue;
  for (const [key, entry] of Object.entries(english)) {
    const message = words[key]?.message;
    if (message === undefined) problems.push(`${target}: ${key} is missing`);
    else checkMessage(`${target}: ${key}`, entry?.message ?? '', message, locale);
  }
  for (const key of Object.keys(words)) if (!(key in english)) problems.push(`${target}: ${key} is not in English`);
}

/** The Markdown pages under a folder, internal records left out. */
function pages(folder: string): string[] {
  const root = path.join(ROOT, folder);
  if (!existsSync(root)) return [];
  return readdirSync(root, {recursive: true, encoding: 'utf8'})
    .map((name) => name.split(path.sep).join('/'))
    .filter((name) => /\.mdx?$/.test(name) && !INTERNAL.test(name))
    .sort();
}

const field = (page: string, name: string): string => new RegExp(`^${name}: *(.+)$`, 'm').exec(page)?.[1]?.trim() ?? '';
const body = (page: string): string => page.replace(/^---\n[\s\S]*?\n---\n/, '');
/** Paragraphs joined onto one line, so a re-wrapped English paragraph is still recognised. */
const paragraphs = (page: string): string[] => body(page).split(/\n\s*\n/).map((part) => part.replace(/\s+/g, ' ').trim());

function checkPage(name: string, locale: string): void {
  const target = `i18n/${locale}/docusaurus-plugin-content-docs/current/${name}`;
  if (!existsSync(path.join(ROOT, target))) return void problems.push(`${target}: missing page`);
  const english = read(`docs/${name}`);
  const page = read(target);
  for (const kept of ['slug', 'sidebar_position', 'sidebar_class_name', 'displayed_sidebar', 'pagination_next', 'pagination_prev']) {
    if (field(english, kept) !== field(page, kept)) problems.push(`${target}: ${kept} changed`);
  }
  for (const words of ['title', 'description', 'sidebar_label']) {
    if (field(english, words) && !field(page, words)) problems.push(`${target}: ${words} is missing`);
    if (field(english, words).split(/\s+/).length > 3 && field(english, words) === field(page, words)) problems.push(`${target}: ${words} is still English`);
  }
  const shapes: readonly [string, RegExp][] = [
    ['links', /\]\(([^)\s]+)/g],
    ['components', /<([A-Z]\w*(?: pkg="\w+")?)/g],
    ['heading levels', /^(#{1,4}) /gm],
    ['heading ids', /\{(#[\w-]+)\}/g],
    ['imports', /^(import .+)$/gm],
  ];
  for (const [label, pattern] of shapes) {
    if (!same(sorted(english, pattern), sorted(page, pattern))) problems.push(`${target}: ${label} differ from the English page`);
  }
  if (sorted(english, /^(\|)/gm).length !== sorted(page, /^(\|)/gm).length) problems.push(`${target}: table rows differ from the English page`);
  if (!same(sorted(body(english), /(\$\d[\d,]*)/g), sorted(body(page), /(\$\d[\d,]*)/g))) problems.push(`${target}: typed prices differ from the English page; use <Price />`);
  const own = new Set(paragraphs(page));
  for (const part of paragraphs(english)) {
    const words = part.replace(/\]\([^)]*\)|<[^>]+>|[^A-Za-z' ]/g, ' ').trim().split(/\s+/);
    if (words.length >= 5 && !part.startsWith('import ') && own.has(part)) problems.push(`${target}: still English: ${part.slice(0, 70)}`);
  }
}

const asked = process.argv.slice(2).map((code) => localeInfo(code).code);
const checked = LOCALES.filter(({code, ready}) => code !== DEFAULT_LOCALE && (asked.length > 0 ? asked.includes(code) : ready)).map(({code}) => code);
for (const locale of checked) {
  CATALOGUES.forEach((file) => checkCatalogue(file, locale));
  pages('docs').forEach((name) => checkPage(name, locale));
  const extra = pages(`i18n/${locale}/docusaurus-plugin-content-docs/current`).filter((name) => !existsSync(path.join(ROOT, 'docs', name)));
  extra.forEach((name) => problems.push(`i18n/${locale}: ${name} has no English page`));
}
if (problems.length > 0) {
  process.stderr.write(`language-gate: ${problems.length} problem(s)\n${problems.slice(0, 80).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(`language-gate: ${checked.length} translated language(s) pass (${checked.join(', ') || 'none ready yet'})\n`);
