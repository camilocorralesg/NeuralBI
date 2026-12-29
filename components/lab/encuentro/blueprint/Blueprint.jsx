'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import b from '../../base/Base.module.css';
import { whole } from '../../base/whole';
import { BLUEPRINT } from '../../words/encuentro-blueprint';
import paper from '../paper/Paper.module.css';
import PillButton from '../PillButton';
import { useRun } from '../sectors/show/Show';
import { stepOf } from '../sectors/show/Top';
import s from './Blueprint.module.css';
import Sheet from './Sheets';

/** How long each sheet is in front, in milliseconds, and how far a finger has to go to change it, in pixels. */
const [LOOKS, SWIPE] = [5200, 44];

/** What the visitor gets first, laid out on the table: the four sheets of the blueprint. The one that is asked for comes to the front. */
export default function Blueprint({ reduced, paused }) {
  const { t, language } = useLanguage();
  const c = BLUEPRINT[language];
  const [told, setTold] = useState(0);
  const [chosen, setChosen] = useState(false);
  const place = useRef(null);
  const names = useRef([]);
  const finger = useRef(null);
  const { begun, runs } = useRun(place, { reduced, paused });
  useEffect(() => {
    if (!runs || chosen) return undefined;
    const timer = setTimeout(() => setTold((was) => (was + 1) % 4), LOOKS);
    return () => clearTimeout(timer);
  }, [runs, chosen, told]);
  const pick = (next) => { setChosen(true); setTold(next); };
  const onKeyDown = (event) => {
    const next = stepOf(event.key, told, 3);
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    names.current[next]?.focus({ preventScroll: true });
  };
  return (
    <section ref={place} id="blueprint" className={`${s.section} ${paper.paper}`} data-mark="blueprint" data-waits={begun ? undefined : ''} aria-labelledby="blueprint-title">
      <div className={s.words}>
        <h2 id="blueprint-title" className={b.sectionTitle}>{whole(c.title)}</h2>
        <p className={s.lead}>{whole(c.lead)}</p>
        <div className={s.pages} role="group" aria-label={c.list} onKeyDown={onKeyDown}>
          {c.pages.map(({ name, says }, i) => (
            <button key={name} ref={(one) => { names.current[i] = one; }} type="button" aria-pressed={told === i} onClick={() => pick(i)}><strong>{name}</strong><span>{whole(says)}</span></button>
          ))}
        </div>
        <div className={s.go}><PillButton arrow href="#contact" className={s.call}>{t.nav.bookCall}</PillButton><p><ShieldCheck aria-hidden="true" />{whole(c.nda)}</p></div>
      </div>
      <div className={s.table} data-stage="" aria-hidden="true" style={{ '--told-page': told }}
        onPointerDown={(event) => { if (event.pointerType !== 'mouse') finger.current = event.clientX; }}
        onPointerUp={(event) => { const way = finger.current === null ? 0 : event.clientX - finger.current; finger.current = null; if (Math.abs(way) > SWIPE) pick(Math.min(Math.max(told - Math.sign(way), 0), 3)); }}
        onPointerCancel={() => { finger.current = null; }}>
        {c.pages.map(({ name }, i) => (
          <div key={name} className={s.sheet} data-told={told === i || undefined} style={{ '--i': i, '--off': i - told, zIndex: 5 - Math.abs(i - told) }} onClick={() => pick(i)}><Sheet page={i} words={c} /></div>
        ))}
      </div>
    </section>
  );
}
