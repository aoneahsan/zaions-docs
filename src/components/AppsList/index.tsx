import type { ReactNode } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import { zaionsHref } from '@site/src/data/locales';
import { agency } from '@site/src/data/site';
import { CURRENT_SURFACE, PLATFORMS } from '@site/src/data/platforms';
import { platformWords } from './words';
import styles from './styles.module.css';

/** The same list for search engines: the Android app as software, the site and these docs as websites. */
function surfaceList(words: ReturnType<typeof platformWords>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: PLATFORMS.map((platform, i) => {
      const { title, text } = words[platform.id];
      const publisher = { '@id': agency.organizationId };
      return {
        '@type': 'ListItem',
        position: i + 1,
        url: platform.href,
        item: platform.id === 'android'
          ? {
              '@type': 'SoftwareApplication', name: 'Zaions', operatingSystem: 'Android', applicationCategory: 'BusinessApplication',
              url: platform.href, installUrl: platform.href, description: text, publisher,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            }
          : { '@type': 'WebSite', name: title, url: platform.href, description: text, publisher },
      };
    }),
  };
}

/** The `/apps` cards: every released surface, from `src/data/platforms.ts`. */
export default function AppsList(): ReactNode {
  const { i18n } = useDocusaurusContext();
  const words = platformWords();
  return (
    <div className={styles.grid}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(surfaceList(words))}</script>
      </Head>
      {PLATFORMS.map((platform) => {
        const { kicker, title, text, cta } = words[platform.id];
        return (
          <article key={platform.id} className={styles.card}>
            <span className={styles.kicker}>{kicker}</span>
            <Heading as="h2" className={styles.title}>{title}</Heading>
            <p>{text}</p>
            {platform.id === CURRENT_SURFACE
              ? <span className={styles.here}>{cta}</span>
              : <Link className={platform.primary ? 'button button--primary' : 'button button--secondary'} href={zaionsHref(platform.href, i18n.currentLocale)}>{cta}</Link>}
          </article>
        );
      })}
    </div>
  );
}
