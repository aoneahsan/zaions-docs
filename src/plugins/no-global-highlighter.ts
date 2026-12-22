import type {Plugin} from '@docusaurus/types';

/**
 * The classic theme loads its code highlighter on every page, only to teach it `additionalLanguages`. This site names
 * none, so that start-up module is left out and the highlighter comes with the first code block (src/theme/CodeBlock).
 */
export default function noGlobalHighlighter(): Plugin {
  return {
    name: 'no-global-highlighter',
    configureWebpack: () => ({resolve: {alias: {[require.resolve('@docusaurus/theme-classic/lib/prism-include-languages')]: false}}}),
  };
}
