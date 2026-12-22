import React, {Suspense, lazy, type ComponentProps, type ReactNode} from 'react';
import type CodeBlockType from '@theme/CodeBlock';

const Highlighted = lazy(() => import('@theme-original/CodeBlock'));

/**
 * The theme's code block in a file of its own. Its highlighter is a sixth of the shared script and ran on every page,
 * while almost no page shows code.
 * @param props - the code block props from MDX
 * @returns the rendered code block
 */
export default function CodeBlock(props: ComponentProps<typeof CodeBlockType>): ReactNode {
  return (
    <Suspense fallback={<pre>{props.children}</pre>}>
      <Highlighted {...props} />
    </Suspense>
  );
}
