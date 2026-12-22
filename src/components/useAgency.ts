import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {agencyIn} from '@site/src/data/site';

/**
 * The agency's pages on zaions.com in the language being read.
 * @returns the page addresses
 */
export function useAgency(): ReturnType<typeof agencyIn> {
  const {i18n} = useDocusaurusContext();
  return agencyIn(i18n.currentLocale);
}
