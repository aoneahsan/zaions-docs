import {createRequire} from 'node:module';

/** The search package's build half and the lunr it writes into. */
const SEARCH_MODULES = /[\\/]node_modules[\\/](?:@easyops-cn[\\/]docusaurus-search-local[\\/]dist[\\/]server|lunr(?:-languages)?)[\\/].+\.js$/;

/**
 * Makes the search package set its language up again. It does that once per process, on the first language built, so
 * every later one was indexed by English rules (and Chinese failed). The config calls this as each language loads.
 */
export function resetSearchLanguage(): void {
  const {cache} = createRequire(__filename);
  for (const file of Object.keys(cache)) if (SEARCH_MODULES.test(file)) delete cache[file];
}
