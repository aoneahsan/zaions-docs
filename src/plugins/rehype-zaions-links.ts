import {zaionsHref} from '../data/locales';

interface Node {
  readonly type: string;
  readonly tagName?: string;
  readonly properties?: Record<string, unknown>;
  readonly children?: readonly Node[];
}

/**
 * Points every zaions.com link in a page at the reader's language, so a translated page keeps the English page's
 * addresses in its source and cannot drift from them.
 * @param options.locale - the locale this build makes
 * @returns the rehype transformer
 */
export default function rehypeZaionsLinks({locale}: {readonly locale: string}): (tree: Node) => void {
  const visit = (node: Node): void => {
    if (node.tagName === 'a' && node.properties && typeof node.properties.href === 'string') {
      node.properties.href = zaionsHref(node.properties.href, locale);
    }
    node.children?.forEach(visit);
  };
  return visit;
}
