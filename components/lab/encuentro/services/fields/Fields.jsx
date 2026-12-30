'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { PRODUCTS } from '../../../base/products';
import useAddress from '../../../base/useAddress';
import { whole } from '../../../base/whole';
import { SectionTitle } from '../../../base/Words';
import { FIELD_WORDS, FIELDS_LEAD } from '../../../words/encuentro';
import Light from '../../phases/light/Light';
import Still from '../../Still';
import usePicture from '../../usePicture';
import s from './Fields.module.css';
import { createMeeting } from './meeting';

/** Its engine is fetched after the opening (DESIGN.md, The Lazy Drawing Rule). */
const landing = (meeting) => () => import('./landing').then(({ createLanding }) => (world, lent) => createLanding(world, lent, meeting));

/** All of them shut, each with its first characteristic for cover. The first place is the large one; the rest, the three cards. */
const SHUT = { open: -1, slots: PRODUCTS.map(() => [0, 1, 2, 3]) };
/** The same places with one characteristic in the first, and in its own the one that was there. */
const leading = (slots, zone) => slots.map((one, slot) => (!slot ? zone : one === zone ? slots[0] : one));
/** How the four share the row: all alike, or nearly all of it for the one that is open. */
const tracks = (open) => PRODUCTS.map((_, i) => (open < 0 || open === i ? 'minmax(0, 1fr)' : 'var(--thin)')).join(' ');

/** The still of a characteristic, for who has no graphics card. One of them writes a word, so there is one in each language. */
const stillOf = (id, zone, language) => `fields-${id}-${zone}${id === 'powerBi' && zone === 3 ? `-${language}` : ''}`;

/** Brings into sight, for who has just opened a field, all of the row; and if that does not fit, the field. When the address opened it (not `byHand`), only for who is there: a page that is loaded again stays where it was. */
function settle(row, field, byHand) {
  const [edge, screen] = [12, window.innerHeight];
  const from = row.getBoundingClientRect().top;
  if (!byHand && (from > screen || from + row.offsetHeight < 0)) return;
  const fits = (tall) => tall <= screen - 2 * edge;
  const [top, tall] = fits(row.offsetHeight) || !field ? [from, row.offsetHeight] : [from + field.offsetTop, field.offsetHeight];
  const by = top < edge || !fits(tall) ? top - edge : Math.max(top + tall - screen + edge, 0);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (Math.abs(by) > 4) window.scrollBy({ top: by, behavior: byHand && !calm ? 'smooth' : 'instant' });
}

function Field({ i, state, slots, onToggle, onPick, onPeek }) {
  const { language, t } = useLanguage();
  const { id, logo } = PRODUCTS[i];
  const { tool, title, body } = t.arsenal.tools[id];
  const open = state === 'open';
  return (
    <article id={id} className={s.field} data-field={id} data-state={state}>
      <h3 className={s.name}>
        <button type="button" aria-expanded={open} aria-controls={`${id}-zones`} onClick={onToggle}>
          <span className={s.badge}><img src={logo} alt="" width="26" height="26" /></span>
          <span className={s.tool}>{tool}</span>
          <span className={s.glyph} aria-hidden="true" />
        </button>
      </h3>
      <p className={s.promise}>{whole(title)}</p>
      <div className={s.cover} data-cover="" aria-hidden="true"><Still name={stillOf(id, slots[0], language)} width={600} height={504} className={s.still} /></div>
      <p className={s.body}>{whole(body)}</p>
      <ul id={`${id}-zones`} className={s.zones} role="list">
        {FIELD_WORDS[language][id].map(([name, says], zone) => {
          const slot = slots.indexOf(zone);
          return (
            <li key={name} data-zone="" data-slot={slot}>
              <button type="button" aria-pressed={open ? !slot : undefined} onClick={(event) => onPick(zone, event)} onPointerEnter={(event) => onPeek(zone, event)}>
                <span className={s.art} data-art=""><Still name={stillOf(id, zone, language)} width={600} height={504} className={s.still} /></span>
                <span className={s.says}><strong>{whole(name)}</strong><span>{whole(says)}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

function Row({ meeting, spill, reduced, paused }) {
  const { language } = useLanguage();
  const [view, setView] = useState(SHUT);
  const row = useRef(null);
  const host = useRef(null);
  const asked = useRef(null);                   // how a field was opened: by a hand on it, or by its address
  const lead = useCallback((i, zone, open) => setView((was) => ({
    open: open ?? was.open,
    slots: zone === was.slots[i][0] ? was.slots : was.slots.map((slots, k) => (k === i ? leading(slots, zone) : slots)),
  })), []);
  const engine = usePicture({
    place: row, host, view, language, reduced, paused, get: () => import('./engine'), onPlain: () => meeting.opens(),
    make: ({ createFields }, now) => createFields({ row: row.current, host: host.current, meeting, spill, language: now.current.language, onCover: lead }),
  });
  const show = useCallback((open) => { asked.current = 'hand'; setView((was) => ({ ...was, open })); }, []);
  useAddress((i) => { asked.current = 'address'; setView((was) => ({ ...was, open: i })); });
  useEffect(() => {
    if (asked.current === 'address' && view.open < 0) return;     // it is on its way
    if (asked.current) settle(row.current, row.current.querySelector('[data-state="open"]'), asked.current === 'hand');
    asked.current = null;
  }, [view.open]);

  const onKeyDown = (event) => {
    if (event.key !== 'Escape' || view.open < 0) return;
    row.current.querySelectorAll('h3 button')[view.open].focus({ preventScroll: true });
    show(-1);
  };
  return (
    <div ref={row} className={s.row} data-mark="fields" data-open={view.open < 0 ? undefined : ''} style={{ '--tracks': tracks(view.open) }} onKeyDown={onKeyDown}>
      <div ref={host} className={s.picture} aria-hidden="true" />
      {PRODUCTS.map(({ id }, i) => (
        <Field
          key={id}
          i={i}
          state={view.open < 0 ? 'shut' : view.open === i ? 'open' : 'thin'}
          slots={view.slots[i]}
          onToggle={() => show(view.open === i ? -1 : i)}
          onPick={(zone, event) => {
            // The one that is already there tells itself again; the pointer has already asked it to.
            if (view.open === i && view.slots[i][0] === zone) { if (!event.detail) engine.current?.tap(i); return; }
            if (view.open !== i) asked.current = 'hand';
            lead(i, zone, i);
          }}
          onPeek={(zone, event) => { if (view.open < 0 && event.pointerType === 'mouse') lead(i, zone); }}
        />
      ))}
    </div>
  );
}

/**
 * «Cuatro campos». Each product is a field of its own colour, and in it everything is drawn with the same few shapes, in ink. Shut,
 * its drawing goes from one of its four characteristics to the next; open, it takes the row and shows the four of them, and any one
 * can be brought to the large place. Nothing here depends on the scroll: the blocks of the phases leave by themselves, land on the
 * row and each one opens into a tile of a field (`landing`). The page can go on from there: `children` is a function of the motion that
 * gives back the next section, and `spill` is where its picture finds out how the fields are, to begin with what they leave.
 */
export default function Fields({ spill, children }) {
  const { language } = useLanguage();
  const [meeting] = useState(createMeeting);
  const then = useMemo(() => landing(meeting), [meeting]);
  return (
    <Light then={then}>
      {(_, motion) => (<>
        <section id="arsenal" className={s.section} data-joined={children ? '' : undefined} aria-labelledby="services-title">
          <SectionTitle section="services" lead={FIELDS_LEAD[language]} className={s.header} />
          <Row meeting={meeting} spill={spill} {...motion} />
        </section>
        {children?.(motion)}
      </>)}
    </Light>
  );
}
