import React, {type ReactNode} from 'react';
import LocaleDropdownNavbarItem from '@theme-original/NavbarItem/LocaleDropdownNavbarItem';
import type LocaleDropdownNavbarItemType from '@theme/NavbarItem/LocaleDropdownNavbarItem';
import type {WrapperProps} from '@docusaurus/types';
import LanguageMenu from '@site/src/components/LocaleChoice/LanguageMenu';

type Props = WrapperProps<typeof LocaleDropdownNavbarItemType>;

/**
 * The header's language control: our own list, which opens on a tap at every width. The theme's menu opens on hover,
 * so it stays only as the "Languages" entry inside the phone menu.
 * @param props - the navbar item's props
 * @returns the control
 */
export default function LocaleDropdownNavbarItemWrapper(props: Props): ReactNode {
  return props.mobile ? <LocaleDropdownNavbarItem {...props} /> : <LanguageMenu place="header" />;
}
