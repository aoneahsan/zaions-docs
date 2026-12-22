import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {translate} from '@docusaurus/Translate';
import OriginalFooter from '@theme-original/Footer';
import {bandWords} from './words';
import roster from '@site/src/data/ecosystem.json';

/** The main products, in the roster's own order; the full list is /ecosystem/. */
const products = roster.products.filter(
  (product) => product.mainOrder > 0 && product.id !== roster.currentProductId,
);

const SLIDE_MS = 10000;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The first and last card in view, counted from 1. */
function readInView(track: HTMLElement): [number, number] {
  const box = track.getBoundingClientRect();
  const seen = [...track.children].flatMap((card, i) => {
    const r = card.getBoundingClientRect();
    return Math.min(r.right, box.right) - Math.max(r.left, box.left) > r.width * 0.6 ? [i + 1] : [];
  });
  return [seen[0] ?? 1, seen[seen.length - 1] ?? 1];
}

/** Every main product is in the served page; the buttons and the timer only scroll the row. */
export default function Footer(props: React.ComponentProps<typeof OriginalFooter>): React.JSX.Element {
  const words = bandWords();
  const track = useRef<HTMLUListElement>(null);
  const [[from, to], setInView] = useState<[number, number]>([1, 1]);
  const [manualPause, setManualPause] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const sync = () => setInView(readInView(el));
    const sizes = new ResizeObserver(sync);
    sizes.observe(el);
    el.addEventListener('scroll', sync, {passive: true});
    return () => {
      sizes.disconnect();
      el.removeEventListener('scroll', sync);
    };
  }, []);

  const move = useCallback((by: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const [first, last] = readInView(el);
    const total = products.length;
    const next = by === 1 ? (last >= total ? 1 : first + 1) : first <= 1 ? total : first - 1;
    const start = el.children[0] as HTMLElement;
    const card = el.children[next - 1] as HTMLElement;
    el.scrollTo({left: card.offsetLeft - start.offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth'});
  }, []);

  useEffect(() => {
    if (manualPause || interacting) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion()) move(1);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [manualPause, interacting, move]);

  return <>
    <section
      className="zaions-ecosystem"
      aria-label={words.title}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);}}
    >
      <div className="container">
        <div className="zaions-ecosystem__head">
          <div><h2>{words.title}</h2><p>{words.intro}</p></div>
          <div className="zaions-ecosystem__controls">
            <button type="button" onClick={() => move(-1)} aria-label={words.previousLabel}>{words.previous}</button>
            <span dir="ltr" aria-live={manualPause || interacting ? 'polite' : 'off'}>{to > from ? `${from}–${to}` : from} / {products.length}</span>
            <button type="button" onClick={() => move(1)} aria-label={words.nextLabel}>{words.next}</button>
            <button type="button" aria-pressed={manualPause} onClick={() => setManualPause(!manualPause)}>{manualPause ? words.play : words.pause}</button>
          </div>
        </div>
        <ul className="zaions-ecosystem__track" ref={track}>
          {products.map((product) => (
            <li className="zaions-ecosystem__card" key={product.id}>
              <img src={`/img/ecosystem/${product.id}.svg`} alt="" width="48" height="48" loading="lazy" />
              <h3><bdi>{product.name}</bdi></h3>
              <p>{translate({id: `docs.band.line.${product.id}`, message: product.line})}</p>
              <div className="zaions-ecosystem__links"><a href={product.liveUrl}>{words.visit(product.visitName)}</a><Link to={`/ecosystem/${product.id}/`} aria-label={words.detailsLabel(product.name)}>{words.details}</Link></div>
            </li>
          ))}
        </ul>
        <Link className="zaions-ecosystem__all" to="/ecosystem/">{words.all}</Link>
      </div>
    </section>
    <OriginalFooter {...props} />
  </>;
}
