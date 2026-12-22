import {translate} from '@docusaurus/Translate';
import type {PlatformId} from '@site/src/data/platforms';

/** A surface's card: its small label, heading, one line and button. */
interface PlatformWords {
  readonly kicker: string;
  readonly title: string;
  readonly text: string;
  readonly cta: string;
}

/**
 * The `/apps` cards' words, by surface.
 * @returns the words in the current language
 */
export function platformWords(): Readonly<Record<PlatformId, PlatformWords>> {
  return {
    web: {
      kicker: 'zaions.com',
      title: translate({id: 'docs.apps.web.title', message: 'The website'}),
      text: translate({id: 'docs.apps.web.text', message: 'Our services, the packages, the products we run, and where to start a project.'}),
      cta: translate({id: 'docs.apps.web.cta', message: 'Open zaions.com'}),
    },
    android: {
      kicker: 'Google Play',
      title: translate({id: 'docs.apps.android.title', message: 'The Android app'}),
      text: translate({id: 'docs.apps.android.text', message: 'The same Zaions site on your phone.'}),
      cta: translate({id: 'docs.apps.android.cta', message: 'Get it on Google Play'}),
    },
    docs: {
      kicker: translate({id: 'docs.apps.docs.kicker', message: 'Documentation'}),
      title: translate({id: 'docs.apps.docs.title', message: 'These pages'}),
      text: translate({id: 'docs.apps.docs.text', message: 'How a Zaions project runs, step by step, and what moves into your name at the end.'}),
      cta: translate({id: 'docs.apps.docs.here', message: "You're reading them"}),
    },
  };
}
