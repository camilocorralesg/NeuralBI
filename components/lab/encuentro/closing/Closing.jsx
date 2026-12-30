'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import b from '../../base/Base.module.css';
import { clamp } from '../../base/clock';
import { whole } from '../../base/whole';
import PillButton from '../PillButton';
import { ASKED } from '../questions/Discs';
import { useRun } from '../sectors/show/Show';
import usePicture from '../usePicture';
import s from './Closing.module.css';
import Plain from './Plain';
import useLead from './useLead';

/** How long the symbol is seen lit before the page goes on, in milliseconds. */
const LIT = 1900;
/** The night begins to fall when the section has come in this much of the window. */
const DUSK = '0px 0px -9% 0px';

/**
 * The closing: night falls, printed in dots (`dusk.js`), and the two hands of the opening come back with the symbol between them, that only burns in its middle. What the
 * visitor writes fills it with blocks, and on sending it both hands touch it and it lights up whole. The hands are the ones of the opening,
 * alive (`meet.js`); without a graphics card they are two pictures (`Plain.jsx`).
 */
export default function Closing({ reduced, paused }) {
  const { t, language } = useLanguage();
  const c = t.footerCta;
  const router = useRouter();
  const lead = useLead(c.errors);
  const { values, state, problem, share } = lead;
  const uid = useId();
  const place = useRef(null);
  const picture = useRef(null);
  const host = useRef(null);
  const dusk = useRef(null);
  const form = useRef(null);
  const done = useRef(null);
  const [plain, setPlain] = useState(false);
  const { begun, runs } = useRun(place, { reduced, paused });
  const sent = state === 'sent';

  const engine = usePicture({
    place, host, view: 0, language, reduced, paused, begun, share, state, get: () => import('./meet'),
    make: ({ createMeet }, now) => {
      const made = createMeet({ root: place.current, host: host.current, picture: picture.current });
      made?.write(now.current.share);
      if (now.current.begun) made?.begin();
      return made;
    },
    onPlain: () => setPlain(true),
  });
  useEffect(() => { if (begun) engine.current?.begin?.(); }, [engine, begun]);
  // The night falls once, as soon as its edge comes into the window. If its engine gets here late, it has already fallen.
  const falls = useRef(false);
  const night = usePicture({
    place, host: dusk, view: 0, language, reduced, paused, begun, get: () => import('./dusk'),
    make: ({ createDusk }, now) => {
      const made = createDusk({ host: dusk.current, edge: () => place.current.getBoundingClientRect().top - dusk.current.getBoundingClientRect().top, onReady: () => { place.current.dataset.dusk = ''; } });
      if (falls.current || now.current.reduced) made?.begin(now.current.begun || now.current.reduced);
      return made;
    },
  });
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const watch = new IntersectionObserver((records) => { if (!records.at(-1).isIntersecting) return; watch.disconnect(); falls.current = true; night.current?.begin(); }, { rootMargin: DUSK });
    watch.observe(place.current);
    return () => watch.disconnect();
  }, [night]);
  // Without a graphics card, two pictures and a sheet of paper.
  const drawn = useRef(null);
  useEffect(() => { drawn.current?.play(runs); if (paused || reduced) drawn.current?.settle(); }, [runs, paused, reduced]);

  /** Where the letters go in, from the corner of the section: the blocks set off from there. */
  const caret = (field) => {
    const [home, box] = [place.current.getBoundingClientRect(), field.getBoundingClientRect()];
    const along = clamp((field.value.length * 8.4) / Math.max(box.width, 1), 0.03, 0.94);
    return [box.left - home.left + box.width * along, box.top - home.top + box.height / 2];
  };
  const from = useRef(null);
  useEffect(() => { engine.current?.write(share, from.current ?? undefined); }, [engine, share]);
  useEffect(() => {
    if (state === 'sending') engine.current?.wait();
    else if (state === 'failed') engine.current?.back();
    if (state !== 'sent') return undefined;
    engine.current?.touch();
    done.current?.focus({ preventScroll: true });
    const timer = setTimeout(() => router.push('/thank-you'), reduced ? 0 : LIT);
    return () => clearTimeout(timer);
  }, [engine, state, reduced, router]);
  // A question that had no answer comes already written.
  const { write } = lead;
  useEffect(() => {
    const hear = ({ detail }) => { from.current = caret(form.current.elements.message); write('message', detail); };
    window.addEventListener(ASKED, hear);
    return () => window.removeEventListener(ASKED, hear);
  }, [write]);

  const submit = async (event) => {
    event.preventDefault();
    const wrong = await lead.send();
    if (wrong) form.current.elements[wrong].focus({ preventScroll: true });
  };
  const fields = [{ name: 'name', type: 'text', autoComplete: 'name' }, { name: 'email', type: 'email', autoComplete: 'email', inputMode: 'email' }, { name: 'message', rows: 1 }];

  return (
    <section ref={place} id="contact" className={s.section} data-mark="closing" data-waits={begun ? undefined : ''} data-state={state} aria-labelledby="audit-title" onPointerMove={(event) => { if (drawn.current && event.pointerType === 'mouse') { const box = picture.current.getBoundingClientRect(); drawn.current.aim(clamp((event.clientY - box.top - box.height / 2) / box.height, -1, 1)); } }}>
      <div className={s.night} aria-hidden="true"><div ref={host} className={s.film} /></div>
      <div ref={dusk} className={s.dusk} aria-hidden="true" />
      {plain && <Plain place={place} picture={picture} engine={engine} drawn={drawn} still={reduced} />}
      <header className={s.words}>
        <h2 id="audit-title" className={b.sectionTitle}>{c.headlinePart1} <span>{c.headlinePart2.replace(/\*/g, '')}</span></h2>
        <p>{whole(c.subtitle)}</p>
      </header>
      <div ref={picture} className={s.picture} aria-hidden="true" />
      <div id="audit" className={s.foot}>
        <form ref={form} className={s.form} onSubmit={submit} noValidate aria-labelledby="audit-title" inert={sent || undefined}>
          {fields.map(({ name, ...rest }) => {
            const wrong = lead.wrong(name);
            const shared = {
              id: `${uid}-${name}`, name, value: values[name], placeholder: c[`${name}Placeholder`], required: true, readOnly: state === 'sending',
              'aria-invalid': Boolean(wrong), 'aria-describedby': wrong ? `${uid}-${name}-wrong` : undefined,
              onChange: (event) => { from.current = caret(event.target); lead.write(name, event.target.value); }, onBlur: (event) => { if (event.target.value) lead.leave(name); },
            };
            return (
              <div key={name} className={s.field} data-field={name}>
                <label htmlFor={shared.id}>{c[`${name}Label`]}</label>
                {name === 'message' ? <textarea {...shared} {...rest} /> : <input {...shared} {...rest} />}
                {wrong && <p id={`${uid}-${name}-wrong`}>{whole(wrong)}</p>}
              </div>
            );
          })}
          <PillButton type="submit" className={s.send} busy={state === 'sending'} arrow onPointerEnter={() => engine.current?.setCall?.(true)} onPointerLeave={() => engine.current?.setCall?.(false)}>{state === 'sending' ? c.submittingBtn : c.submitBtn}</PillButton>
          {problem && <p className={s.problem} role="alert">{problem}</p>}
          <p className={s.note}><Lock aria-hidden="true" />{whole(c.confidentialNote)}</p>
        </form>
        {sent && <div className={s.done} role="status"><h3 ref={done} tabIndex={-1}>{whole(c.success.headline)}</h3><p>{whole(c.success.body)}</p></div>}
      </div>
    </section>
  );
}
