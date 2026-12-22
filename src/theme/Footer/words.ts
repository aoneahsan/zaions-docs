import {translate} from '@docusaurus/Translate';

/**
 * The product band's words. Each product's own line is translated where it is drawn (`docs.band.line.<product>`),
 * with zaions.com's approved wording.
 * @returns the words in the current language
 */
export function bandWords() {
  return {
    title: translate({id: 'docs.band.title', message: 'More from Zaions'}),
    intro: translate({id: 'docs.band.intro', message: 'The team behind these docs runs other software too. Open a product, or read why it exists.'}),
    previous: translate({id: 'docs.band.previous', message: 'Previous'}),
    previousLabel: translate({id: 'docs.band.previous.label', message: 'Previous product'}),
    next: translate({id: 'docs.band.next', message: 'Next'}),
    nextLabel: translate({id: 'docs.band.next.label', message: 'Next product'}),
    play: translate({id: 'docs.band.play', message: 'Play'}),
    pause: translate({id: 'docs.band.pause', message: 'Pause'}),
    visit: (name: string) => translate({id: 'docs.band.visit', message: 'Visit {name}'}, {name}),
    details: translate({id: 'docs.band.details', message: 'Details'}),
    detailsLabel: (name: string) => translate({id: 'docs.band.details.label', message: 'Details about {name}'}, {name}),
    all: translate({id: 'docs.band.all', message: 'See all products from Zaions'}),
  };
}
