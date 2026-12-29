'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import b from '../../base/Base.module.css';
import { useWay } from '../../base/here';
import { whole } from '../../base/whole';
import { QUESTION_WORDS } from '../../words/encuentro-questions';
import paper from '../paper/Paper.module.css';
import { taken } from '../pass';
import { useRun } from '../sectors/show/Show';
import { bestOf, finder } from './find';
import { createWeight, partsOf } from './weight';
import s from './Discs.module.css';

/** The one that opens by itself when they have landed, so that one sees what they do, and how long after they begin to fall, in milliseconds. */
const [FIRST, OPENS, LONGER] = [2, 2100, 700];
/** How much of the section is seen when they come down: the results, that they come from, are still in the window. */
const SEEN = 0.45;
/** The colour of each one, for the discs of the results to take it before they leave. They are the ones of the styles. */
export const COLOURS = [[0.039, 0.043, 0.031], [0.776, 1, 0.204], [1, 1, 1], [0.765, 0.8, 0.729]];
/** What the closing listens to: a question that was not here goes into its message. */
export const ASKED = 'encuentro:asked';

/**
 * The questions are four discs with weight: the ones that were behind the pictures of the results, that come down from there. The one that is asked for grows until its answer fits in, and pushes the others away; and with
 * what the visitor writes, the one that has more to do with it grows by itself.
 */
export default function Discs({ reduced, paused }) {
  const { t, language } = useLanguage();
  const { sectionTitle, sectionSubtitle, items } = t.faq;
  const says = QUESTION_WORDS[language];
  const [open, setOpen] = useState(-1);
  const [text, setText] = useState('');
  const uid = useId();
  const form = useWay('contact');
  const place = useRef(null);
  const stage = useRef(null);
  const field = useRef(null);
  const weight = useRef(null);
  const gift = useRef(null);
  const parts = useRef([]);
  const touched = useRef(false);
  const dragged = useRef(false);
  const { begun } = useRun(place, { reduced, paused }, SEEN);
  const find = useMemo(() => finder(items, says), [items, says]);
  const scores = useMemo(() => { const all = find(text); const most = Math.max(...all); return most > 0 ? all.map((one) => one / most) : null; }, [find, text]);
  const missing = text.trim().length > 2 && !scores;

  useEffect(() => {
    const box = stage.current;
    const paint = (i, { x, y, r, said }, sizes) => {
      const [disc, face, button, word, answer] = parts.current[i] ?? [];
      if (!disc) return;
      const seen = partsOf(r, sizes);
      disc.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      face.style.transform = `scale(${(r / 100).toFixed(4)})`;
      button.style.width = button.style.height = `${(r * 2).toFixed(1)}px`;
      button.style.margin = `${(-r).toFixed(1)}px`;
      button.firstChild.style.opacity = (seen.question * said).toFixed(3);
      word.style.opacity = seen.word.toFixed(3);
      answer.style.opacity = seen.answer.toFixed(3);
      answer.style.visibility = seen.answer > 0 ? 'visible' : 'hidden';
      disc.style.zIndex = seen.open > 0.02 ? 3 : 2;
      gift.current?.put(i, x, y, r);
    };
    const engine = createWeight({ paint, still: reduced });
    weight.current = engine;
    const fit = () => { const sizes = engine.fit(box.clientWidth, box.clientHeight); Object.entries({ rest: sizes.rest, big: sizes.big, low: sizes.low }).forEach(([name, size]) => box.style.setProperty(`--${name}`, `${size.toFixed(1)}px`)); };
    fit();
    if (typeof ResizeObserver === 'undefined') return () => engine.end();
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => { watch.disconnect(); engine.end(); weight.current = null; };
  }, [reduced]);
  useEffect(() => { weight.current?.set(open, open < 0 ? scores : null); }, [open, scores, reduced]);
  useEffect(() => { weight.current?.pause(Boolean(paused)); }, [paused, reduced]);
  // They fall once, the first time they are seen, and then one of them opens.
  useEffect(() => {
    if (!begun) return undefined;
    if (reduced || paused) { if (!touched.current) setOpen(FIRST); return undefined; }
    if (touched.current) return undefined;
    const [box, given] = [stage.current, taken(COLOURS)];
    if (given) {
      // They come out from behind the wall of the results: over its edge they are painted there.
      const { left, top } = box.getBoundingClientRect();
      gift.current = { put: (i, x, y, r) => given.put(i, { x: x + left, y: y + top, r }) };
      box.dataset.falls = '';
      box.style.clipPath = `inset(${(given.edge - top).toFixed(1)}px -100vw -100vh)`;
      weight.current?.fall(given.discs.map(({ x, y, r }) => ({ x: x - left, y: y - top, r })), () => { gift.current = null; delete box.dataset.falls; box.style.clipPath = ''; given.done(); });
    } else weight.current?.fall();
    const timer = setTimeout(() => { if (!touched.current) setOpen(FIRST); }, OPENS + (given ? LONGER : 0));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [begun, reduced]);

  const pick = (i) => { touched.current = true; setText(''); setOpen((was) => (was === i ? -1 : i)); };
  const write = (next) => { touched.current = true; setText(next); setOpen(-1); };
  const answer = (event) => { event.preventDefault(); const best = bestOf(find(text)); if (best >= 0) { touched.current = true; setOpen(best); } };
  const whereOf = (event) => { const box = stage.current.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  const grab = {
    onPointerDown(event) {
      dragged.current = false;
      const i = parts.current.findIndex((all) => all?.[0].contains(event.target));
      if (event.pointerType !== 'mouse' || event.button || i < 0 || reduced || event.target.closest('[data-answer]')) return;
      weight.current?.hold(i, ...whereOf(event));
    },
    onPointerMove(event) { if (event.buttons && weight.current?.drag(...whereOf(event))) dragged.current = true; },
    onPointerUp() { weight.current?.drop(); },
    onPointerLeave() { weight.current?.drop(); weight.current?.hover(-1); },
  };

  return (
    <section ref={place} id="faq" className={`${s.section} ${paper.paper}`} data-mark="questions" data-waits={begun ? undefined : ''} aria-labelledby="faq-title" onKeyDown={(event) => { if (event.key === 'Escape') { setText(''); setOpen(-1); } }}>
      <header className={s.top}>
        <div><h2 id="faq-title" className={b.sectionTitle}>{whole(sectionTitle)}</h2><p>{whole(sectionSubtitle)}</p></div>
        <form role="search" className={s.ask} onSubmit={answer} noValidate>
          <label className={b.hidden} htmlFor={`${uid}-ask`}>{says.ask}</label>
          <input ref={field} id={`${uid}-ask`} type="text" autoComplete="off" spellCheck="false" enterKeyHint="search" placeholder={says.ask} value={text} onChange={(event) => write(event.target.value)} />
          <button type="submit" aria-label={says.find}><ArrowRight aria-hidden="true" /></button>
          <p role="status" data-seen={missing || undefined}>{missing && <>{says.none} <Link href={form} onClick={() => window.dispatchEvent(new CustomEvent(ASKED, { detail: text.trim() }))}>{says.write}</Link></>}</p>
        </form>
      </header>
      <div ref={stage} className={s.stage} role="group" aria-label={says.list} {...grab}>
        {items.map(({ q, a }, i) => (
          <div key={i} className={s.disc} data-disc={i} data-open={open === i || undefined} ref={(disc) => { parts.current[i] = disc && [disc, ...disc.children]; }} onPointerEnter={(event) => { if (event.pointerType === 'mouse') weight.current?.hover(i); }} onPointerLeave={() => weight.current?.hover(-1)}>
            <span className={s.face} />
            <button type="button" aria-expanded={open === i} aria-controls={`${uid}-a-${i}`} onClick={() => { if (dragged.current) return; pick(i); }}><span>{whole(q)}<Plus aria-hidden="true" /></span></button>
            <span className={s.word} aria-hidden="true">{says.short[i]}</span>
            <div className={s.answer} data-answer="" id={`${uid}-a-${i}`} aria-hidden={open === i ? undefined : 'true'}><strong aria-hidden="true">{whole(q)}</strong><p>{whole(a)}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}
