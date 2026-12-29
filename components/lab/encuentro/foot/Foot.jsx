'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { SYMBOL } from '../../../intro/logoGeometry';
import NeuralMark from '../../../NeuralMark';
import { PRODUCTS } from '../../base/products';
import { createField } from './field';
import { COLUMNS, LINKEDIN } from './links';
import s from './Foot.module.css';

const LOGO = Object.fromEntries(PRODUCTS.map(({ id, logo }) => [id, logo]));
/** The hill the page ends on: the same curve of the footer before this one. */
const HILL = 'M0 140 C 360 140 520 1 720 1 C 920 1 1080 140 1440 140';

/** How long the hill takes to rise, in milliseconds. */
const RISEN = 850;

/** Whether something has been seen, once: `share` of it. Without a way to know, it has. */
function useSeen(place, share, still) {
  const [state, setState] = useState(undefined);
  useEffect(() => {
    if (still || typeof IntersectionObserver === 'undefined') { setState(undefined); return undefined; }
    let first = true;
    const watch = new IntersectionObserver((records) => {
      const seen = records.at(-1);
      // What was already there when the page came is not played again.
      if (first) { first = false; if (seen.isIntersecting) { watch.disconnect(); return; } setState('waits'); return; }
      if (!seen.isIntersecting || seen.intersectionRatio < share * 0.98) return;
      setState('comes');
      watch.disconnect();
    }, { threshold: [0, share] });
    watch.observe(place.current);
    return () => watch.disconnect();
  }, [place, share, still]);
  return state;
}

/**
 * The footer of «Encuentro»: the one of the home before it, with its hill, its living mark on the top and its word at the end. Here the hill
 * rises over what the closing has at its foot, and both, the hill and the word, are printed in blocks (`field.js`): each time the mark is
 * whole, its light goes down the hill and through the letters.
 */
export default function Foot({ reduced = false, paused = false }) {
  const { t } = useLanguage();
  const { columns, links, copyright, trademarks } = t.footer;
  const [foot, sheet, hill, seat, word, letters] = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];
  const field = useRef(null);
  const rises = useSeen(hill, 0.6, reduced);
  const traced = useSeen(word, 0.35, reduced);
  useEffect(() => {
    field.current = createField({ foot: foot.current, sheet: sheet.current, hill: hill.current, seat: seat.current, letters: letters.current });
    return () => { field.current?.destroy(); field.current = null; };
  }, [foot, sheet, hill, seat, letters]);
  useEffect(() => { field.current?.setMotion({ reduced, paused }); }, [reduced, paused]);
  // The light goes once the hill is up; and as the word comes, that then is below what is seen, another one goes up through it.
  useEffect(() => {
    if (rises === 'waits') { field.current?.sink(); return undefined; }
    const timer = setTimeout(() => field.current?.rise(rises !== 'comes'), rises === 'comes' ? RISEN : 0);
    return () => clearTimeout(timer);
  }, [rises]);
  useEffect(() => { if (traced === 'comes') field.current?.trace(); }, [traced]);
  return (
    <footer ref={foot} className={s.foot} data-mark="foot" data-rises={rises} data-rests={paused ? '' : undefined}>
      <div ref={hill} className={s.hill} aria-hidden="true">
        <span className={s.dawn} />
        <svg viewBox="0 0 1440 140" preserveAspectRatio="none" focusable="false"><path className={s.ground} d={`${HILL} L1440 142 L0 142 Z`} /></svg>
        <svg className={s.rim} viewBox="0 0 1440 140" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="foot-rim" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" /><stop offset=".26" stopColor="#ffffff" stopOpacity=".3" /><stop offset=".42" stopColor="#c6ff34" stopOpacity=".9" />
              <stop offset=".5" stopColor="#f3ffd2" /><stop offset=".58" stopColor="#c6ff34" stopOpacity=".9" /><stop offset=".74" stopColor="#ffffff" stopOpacity=".3" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={HILL} stroke="url(#foot-rim)" />
        </svg>
        <div ref={seat} className={s.seat}>
          <svg className={s.trace} viewBox="-6 -6 173 182" focusable="false">{SYMBOL.map(({ d }) => <path key={d} d={d} />)}</svg>
          <NeuralMark className={s.mark} />
        </div>
      </div>
      <canvas ref={sheet} className={s.field} aria-hidden="true" />

      <div className={s.inside}>
        <div className={s.columns}>
          {COLUMNS.map(({ id, links: list }) => (
            <div key={id} className={s.column}>
              <h2>{LOGO[id] && <img src={LOGO[id]} alt="" width="22" height="22" loading="lazy" />}{columns[id]}</h2>
              <ul role="list">
                {list.map(([name, href]) => (
                  <li key={name}>
                    {href.startsWith('/') ? <Link href={href}>{links[name]}</Link>
                      : href.startsWith('mailto:') ? <a href={href}>{links[name]}</a>
                        : <a href={href} target="_blank" rel="noopener noreferrer">{links[name]}<ArrowUpRight aria-hidden="true" /></a>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={s.last}>
          <img src="/NeuralBI/assets/Neuralbi logo.svg" alt="NeuralBI" width="810" height="170" loading="lazy" decoding="async" />
          <p>{copyright}</p>
          <p>{trademarks}</p>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn<ArrowUpRight aria-hidden="true" /></a>
        </div>
      </div>

      <div ref={word} className={s.word} data-traced={traced} aria-hidden="true">
        <svg viewBox="0 0 1000 260" focusable="false">
          <text ref={letters} className={s.line} x="500" y="252" textAnchor="middle"><tspan>Neural</tspan><tspan>BI</tspan></text>
        </svg>
      </div>
    </footer>
  );
}
