import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// One curated list, in reading order. A new page is added here in the same change.
const sidebars: SidebarsConfig = {
  docs: [
    'intro',
    'brief',
    'tours-and-how-it-works',
    'using-zaions-com',
    'how-a-project-runs',
    'packages',
    'handover',
    'paying-an-invoice',
    'open-source',
    {
      type: 'category',
      label: 'Products from Zaions',
      link: {type: 'doc', id: 'ecosystem/index'},
      items: [
        'ecosystem/rentparty', 'ecosystem/lifewell', 'ecosystem/native-update',
        'ecosystem/aoneahsan-portfolio', 'ecosystem/labflow', 'ecosystem/video-controls-plus',
        'ecosystem/ztools', 'ecosystem/windowsweep', 'ecosystem/achat',
        'ecosystem/clearhire', 'ecosystem/netcage', 'ecosystem/habitforge',
        'ecosystem/empora', 'ecosystem/trizlink', 'ecosystem/callvault',
        'ecosystem/pregnancypal', 'ecosystem/tilawah', 'ecosystem/macleanup',
        'ecosystem/linux-cleanup', 'ecosystem/waylock', 'ecosystem/capacitor-auth-manager',
        'ecosystem/eatthis', 'ecosystem/slackvault', 'ecosystem/smsapp',
        'ecosystem/strata-storage',
      ],
    },
    'about-developer',
    {
      type: 'category',
      label: 'Compare',
      link: {type: 'doc', id: 'compare/index'},
      items: [
        'compare/big-agency',
        'compare/solo-freelancer',
        'compare/ai-builder',
        'compare/in-house',
        'compare/hourly-developers',
      ],
    },
    'faq',
  ],
};

export default sidebars;
