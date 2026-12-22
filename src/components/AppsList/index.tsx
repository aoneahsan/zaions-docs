import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import { zaionsHref } from '@site/src/data/locales';
import { CURRENT_SURFACE, PLATFORMS } from '@site/src/data/platforms';
import { platformWords } from './words';
import styles from './styles.module.css';

/** The `/apps` cards: every released surface, from `src/data/platforms.ts`. */
export default function AppsList(): ReactNode {
  const { i18n } = useDocusaurusContext();
  const words = platformWords();
  return (
    <div className={styles.grid}>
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
