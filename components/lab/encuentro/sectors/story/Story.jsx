'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { PRODUCTS } from '../../../base/products';
import { whole } from '../../../base/whole';
import { SECTOR_WORDS } from '../../../words/encuentro-sectors';
import { INDUSTRY_WORDS } from '../../../words/industries';
import Calm from '../../integrations/calm/Calm';
import paper from '../../paper/Paper.module.css';
import { COLOURS } from '../../services/fields/colours';
import Show, { bringAll, useRun } from '../show/Show';
import { Told } from '../show/told';
import Top, { stepOf } from '../show/Top';
import s from './Story.module.css';

/** How far a finger has to go to change the product, in pixels. */
const SWIPE = 44;
const on = (value) => (value ? '' : undefined);

/**
 * The industries come on a wall of tiles that turn over: it shows the four of them, whoever points at one lights it, and it opens from it on
 * what is made for it. Each industry is one story in four products, that are in a row; under them, the four products of Power Platform on
 * one line, that goes as far as the product that is shown has got. It goes on by itself, from product to product and from industry to
 * industry, until somebody chooses. `joint` tells when it is day in the integrations.
 */
export function Story({ reduced, paused, joint }) {
  const { language, t } = useLanguage();
  const c = SECTOR_WORDS[language];
  const [view, setView] = useState({ sector: 0, moment: 0 });
  const { sector, moment } = view;
  const [behind, setBehind] = useState(0);         // the industry whose products are in the row: they are changed when the tiles cover them
  const [clock, setClock] = useState({ turn: 0, long: 0 });
  const [waits, setWaits] = useState(false);
  const uid = useId();
  const place = useRef(null);
  const canvas = useRef(null);
  const stage = useRef(null);
  const wall = useRef(null);
  const steps = useRef([]);
  const finger = useRef(null);
  const chosen = useRef({ sector: false, moment: false });
  const now = useRef(view);
  now.current = view;
  const held = useRef(view);
  if (sector === behind) held.current = view;
  const { near, runs } = useRun(place, { reduced, paused });
  const live = runs && !waits && sector === behind;
  // The other three come while the first one is being told, or at once if nothing is going to move: whoever chooses one finds it there.
  const brings = runs || (near && reduced);
  useEffect(() => { if (brings) bringAll(); }, [brings]);
  const one = c.sectors[sector];
  const { story } = INDUSTRY_WORDS[language][sector];
  const { product } = story[moment];

  const enter = useCallback((next) => { chosen.current = { sector: true, moment: false }; setView((was) => (was.sector === next ? was : { sector: next, moment: 0 })); }, []);
  const pick = (next) => { chosen.current = { sector: true, moment: true }; setView((was) => ({ ...was, moment: next })); };
  const onEnd = useCallback(() => {
    const { sector: stays, moment: rests } = chosen.current;
    if (!rests) setView((was) => (was.moment < 3 ? { ...was, moment: was.moment + 1 } : { sector: stays ? was.sector : (was.sector + 1) % 4, moment: 0 }));
  }, []);
  const tell = useCallback((long) => setClock((was) => ({ turn: was.turn + 1, long })), []);

  const show = useRef(null);
  show.current = () => { wall.current?.setMotion({ reduced, paused }); wall.current?.show({ sector, colour: COLOURS[product].own }); };
  // The wall comes after the page. Without it, everything is in its place from the start.
  useEffect(() => {
    let gone = false;
    import('./wall').then(({ createWall }) => {
      if (gone) return;
      wall.current = createWall({
        section: place.current, canvas: canvas.current, stage: stage.current, joint,
        onPoint: (next) => setView({ sector: next, moment: 0 }), onHold: setWaits, onCovered: () => setBehind(now.current.sector),
      });
      show.current();
    }).catch(() => {});
    return () => { gone = true; wall.current?.destroy(); wall.current = null; };
  }, [joint]);
  useEffect(() => { show.current(); }, [reduced, paused, sector, product]);
  // The products of another industry come when nobody sees them change.
  const asked = useRef(sector);
  useEffect(() => {
    if (asked.current === sector) return;
    asked.current = sector;
    const tab = place.current.querySelectorAll('[role=tab]')[sector].getBoundingClientRect();
    if (!wall.current?.cover(sector, tab.left + tab.width / 2 - place.current.getBoundingClientRect().left)) setBehind(sector);
  }, [sector]);
  // The row begins again from its first product without going back along it.
  const [jumps, setJumps] = useState(false);
  useEffect(() => { setJumps(true); const timer = setTimeout(() => setJumps(false), 60); return () => clearTimeout(timer); }, [behind]);

  const onKeyDown = (event) => {
    const next = stepOf(event.key, moment, 3);
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    steps.current[next]?.focus({ preventScroll: true });
  };
  const { moment: at } = held.current;
  const row = INDUSTRY_WORDS[language][behind].story;
  return (
    <section ref={place} id="verticals" className={`${s.section} ${paper.paper}`} data-mark="sectors" aria-labelledby="verticals-title" style={{ '--told': COLOURS[product].own, '--at': at }}>
      <canvas ref={canvas} className={s.wall} aria-hidden="true" />
      <div className={s.head}>
        <Top id="verticals-title" title={c.title} choose={c.choose} names={c.sectors.map(({ name }) => name)} at={sector} uid={uid} onEnter={enter} />
        <div key={one.id} className={s.words}><h3>{whole(one.headline)}</h3><p>{whole(one.body)}</p></div>
      </div>
      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${sector}`}>
        <div ref={stage} className={s.row} data-stage="" aria-hidden="true"
          onPointerDown={(event) => { if (event.pointerType !== 'mouse' && !wall.current?.closed) finger.current = event.clientX; }}
          onPointerUp={(event) => { const way = finger.current === null ? 0 : event.clientX - finger.current; finger.current = null; if (Math.abs(way) > SWIPE) pick(Math.min(Math.max(moment - Math.sign(way), 0), 3)); }}
          onPointerCancel={() => { finger.current = null; }}>
          <Told.Provider value={tell}>
            <div className={s.film} data-jumps={on(jumps)}>
              {row.map(({ product: each }, i) => (
                <div key={`${behind}-${each}`} className={s.frame} data-told={on(i === at)} style={{ '--told': COLOURS[each].own }} onClick={() => { if (i !== at) pick(i); }}>
                  <Show sector={behind} solution={each} near={near} live={live && i === at} onEnd={onEnd} language={language} />
                </div>
              ))}
            </div>
          </Told.Provider>
          <div className={s.names}>
            {c.sectors.map(({ id, name }, k) => <button key={id} type="button" tabIndex={-1} data-lit={on(k === sector)} onMouseDown={(event) => event.preventDefault()} onClick={() => { chosen.current = { sector: true, moment: false }; wall.current?.choose(k); }}><span>{name}</span></button>)}
          </div>
        </div>
        <ol key={sector} className={s.axis} role="list" aria-label={c.story} onKeyDown={onKeyDown} data-runs={on(live)} style={{ '--long': `${clock.long}ms` }}>
          {story.map(({ product: each, says: text }, i) => (
            <li key={each} data-told={on(i === moment)} data-past={on(i < moment)} style={{ '--told': COLOURS[each].own }}>
              <i key={i === moment ? clock.turn : 'rests'} className={s.line} />
              <button ref={(step) => { steps.current[i] = step; }} type="button" aria-pressed={i === moment} onClick={() => pick(i)}>
                <span className={s.badge}><img src={PRODUCTS[each].logo} alt="" width="24" height="24" /></span>
                <strong>{t.arsenal.tools[PRODUCTS[each].id].tool}</strong>
                <span className={s.text}>{whole(text)}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className={s.sample}>{c.sample}</p>
      </div>
    </section>
  );
}

/** The page as far as the industries: after the integrations that were chosen, on their same ground. */
export default function StoryPage() { return <Calm>{(motion) => <Story {...motion} />}</Calm>; }
