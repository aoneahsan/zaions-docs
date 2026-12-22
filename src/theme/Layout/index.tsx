import React from 'react';
import Layout from '@theme-original/Layout';
import type LayoutType from '@theme/Layout';
import type {WrapperProps} from '@docusaurus/types';
import {useLocation} from '@docusaurus/router';

/** The search plugin's page has no `<main>`, so a screen reader had nowhere to jump to. Every other page brings its own. */
export default function LayoutWrapper(props: WrapperProps<typeof LayoutType>): React.JSX.Element {
  const isSearch = /\/search\/?$/.test(useLocation().pathname);
  return <Layout {...props}>{isSearch ? <main>{props.children}</main> : props.children}</Layout>;
}
