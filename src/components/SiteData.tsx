import React, {type ReactNode} from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {companyEmail, formatFloor, productCount, type PackageKey} from '@site/src/data/site';

/**
 * A package floor from `src/data/site.ts`, formatted as US dollars.
 * @param props.pkg - the package whose floor to show
 * @returns the formatted amount, e.g. "$3,000"
 */
export function Price({pkg}: {pkg: PackageKey}): ReactNode {
  const {i18n} = useDocusaurusContext();
  return <bdi dir="ltr">{formatFloor(pkg, i18n.currentLocale)}</bdi>;
}

/**
 * The company mailbox as a mail link.
 * @returns the email link
 */
export function Email(): ReactNode {
  return (
    <a href={`mailto:${companyEmail}`} className="z-nowrap" dir="ltr">
      {companyEmail}
    </a>
  );
}

/**
 * The product count as a floor, e.g. "15+".
 * @returns the count followed by a plus sign
 */
export function ProductCount(): ReactNode {
  return <bdi dir="ltr">{`${productCount}+`}</bdi>;
}
