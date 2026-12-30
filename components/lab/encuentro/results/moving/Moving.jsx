'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useLanguage } from '../../../../../context/LanguageContext';
import b from '../../../base/Base.module.css';
import { whole } from '../../../base/whole';
import { RESULT_WORDS } from '../../../words/encuentro-results';
import paper from '../../paper/Paper.module.css';
import { lend } from '../../pass';
import { useRun } from '../../sectors/show/Show';
import usePicture from '../../usePicture';
import useHover from '../useHover';
import useSeen from '../useSeen';
import s from './Moving.module.css';

/**
 * Six pictures printed in one ink. Each card comes in blank and is printed when it is seen. The one somebody is on does, moving, what its words say, and the
 * disc behind it is filled with Volt. Four of those discs go on to the questions (`pass.js`).
 */
export default function Moving({ reduced, paused }) {
  const { language } = useLanguage();
  const c = RESULT_WORDS[language];
  const place = useRef(null);
  const host = useRef(null);
  const cells = useRef([]);
  const from = useRef([0, 0]);
  const [hot, on] = useHover();
  const { begun } = useRun(place, { reduced, paused });
  const seen = useSeen(cells, Boolean(reduced));
  const view = useMemo(() => ({ hot, seen }), [hot, seen]);
  const engine = usePicture({ place, host, view, language, reduced, paused, get: () => import('./reel'), make: ({ createReel }) => createReel({ host: host.current, cells: () => cells.current, from: () => from.current }) });
  useEffect(() => lend((colours) => engine.current?.lend?.(colours)), [engine]);
  // Where the pointer comes in by is where the Volt begins.
  const comes = (event) => { from.current = [event.clientX, event.clientY]; };
  return (
    <section ref={place} id="results" className={`${s.section} ${paper.paper}`} data-mark="results" data-waits={begun ? undefined : ''} aria-labelledby="results-title">
      <h2 id="results-title" className={b.sectionTitle}>{whole(c.title)}</h2>
      <div className={s.wall}>
        <ul role="list" aria-label={c.list} onPointerOverCapture={comes} onPointerUpCapture={comes}>
          {c.results.map(({ name, says }, i) => (
            <li key={i} ref={(cell) => { cells.current[i] = cell; }} data-hot={hot === i ? '' : undefined} data-blank={seen[i] < 0 ? '' : undefined} style={{ '--late': Math.max(seen[i], 0) }} {...on(i)}>
              <i className={s.picture} data-picture="" style={{ '--at': i }} aria-hidden="true" />
              <div><h3>{whole(name)}</h3><p>{whole(says)}</p></div>
            </li>
          ))}
        </ul>
        <div ref={host} className={s.ink} aria-hidden="true" />
      </div>
    </section>
  );
}
