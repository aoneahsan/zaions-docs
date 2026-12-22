import React, {type ReactNode} from 'react';
import type {Props} from '@theme/Footer/Copyright';
import LanguageMenu from '@site/src/components/LocaleChoice/LanguageMenu';

/** The build's year, so the served page and the browser print the same line. */
const YEAR = String(new Date().getFullYear());

/**
 * The footer's last line: the language button, then the copyright and credit. The translated line holds `{year}`.
 * @param props.copyright - the configured line in the current language
 * @returns the line
 */
export default function FooterCopyright({copyright}: Props): ReactNode {
  return (
    <div className="footer__copyright">
      <LanguageMenu place="footer" />
      <p className="margin-bottom--none">{copyright.replace('{year}', YEAR)}</p>
    </div>
  );
}
