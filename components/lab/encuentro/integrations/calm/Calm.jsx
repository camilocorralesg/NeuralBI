'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { useNear } from '../../../../lazyModule';
import b from '../../../base/Base.module.css';
import { PRODUCTS } from '../../../base/products';
import { whole } from '../../../base/whole';
import { CALM_WORDS, CHANNEL_WORDS } from '../../../words/encuentro';
import Fields from '../../services/fields/Fields';
import paper from '../../paper/Paper.module.css';
import usePicture from '../../usePicture';
import { createSpill } from '../channel/spill';
import s from './Calm.module.css';
import { createJoint } from './joint';

const LOGOS = ['integrations/sap', 'lab/encuentro/oracle', 'integrations/salesforce', 'integrations/hubspot', 'integrations/azure', 'integrations/fabric'].map((name) => `/NeuralBI/assets/${name}.svg`);
/** The product each end is made with: Power BI, Power Apps and Copilot Studio. */
const ENDS = ['powerBi', 'powerApps', 'copilotStudio'].map((id) => PRODUCTS.find((one) => one.id === id));

/** The picture, and how the page gets from the black of the fields to the ground of the section. */
const get = () => Promise.all([import('./engine'), import('./ways/horizon')]);

function Panel({ spill, joint, reduced, paused }) {
  const { language } = useLanguage();
  const c = CHANNEL_WORDS[language];
  const { does, ...draws } = CALM_WORDS[language];
  const [told, setTold] = useState(0);
  const [focusedEnd, setFocusedEnd] = useState(-1);
  const [shown, setShown] = useState(0);           // which of the three is seen where there is room for one
  const panel = useRef(null);
  const host = useRef(null);
  const said = useRef(null);
  said.current = draws;
  // It is brought long before it is made: a section that is late would let the one after it be seen first.
  const soon = useNear(panel, '400% 0px');
  useEffect(() => { if (soon) get().catch(() => {}); }, [soon]);
  const engine = usePicture({
    place: panel, host, view: told, language, reduced, paused, get,
    make: ([{ createCalm }, { default: way }]) => createCalm({ panel: panel.current, host: host.current, way, spill, joint, said: () => said.current, onTell: setTold, onShow: setShown }),
    onPlain: () => { joint.set({ day: true }); return import('./plain').then(({ drawPlain }) => { if (panel.current) drawPlain(panel.current, host.current, () => said.current); }).catch(() => {}); },
  });
  return (
    <section ref={panel} id="integrations" className={`${s.panel} ${paper.paper}`} data-mark="channel" data-focus-end={focusedEnd >= 0 ? focusedEnd : undefined} aria-labelledby="integrations-title">
      <div ref={host} className={s.picture} aria-hidden="true" />
      <header className={s.header}>
        <h2 id="integrations-title" className={b.sectionTitle}>{whole(c.title)}</h2>
      </header>
      <ul className={s.systems} role="list">
        {c.systems.map(([name, brings], i) => (
          <li key={name} data-told={told === i || undefined}>
            <button type="button" data-system="" aria-pressed={told === i} onClick={() => setTold(i)} onFocus={() => setTold(i)} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setTold(i); }}>
              <span className={s.badge}><img src={LOGOS[i]} alt="" width="26" height="26" /></span>
              <strong>{name}</strong>
              <span className={s.brings}>{whole(brings)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={s.neck} data-neck="" role="img" aria-label="NeuralBI" />
      <p className={s.inside}>{whole(c.inside).split(/(?<=\.) /).map((one) => <React.Fragment key={one}><span>{one}</span>{' '}</React.Fragment>)}</p>
      <ul className={s.ends} role="list" onPointerLeave={() => setFocusedEnd(-1)}>
        {ENDS.map(({ id, logo }, k) => (
          <li key={id} data-end="" data-shown={shown === k || undefined} style={{ '--k': k }} data-focused={focusedEnd === k || undefined} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setFocusedEnd(k); }}>
            <span className={s.badge}><img src={logo} alt="" width="26" height="26" /></span>
            <strong>{whole(c.ends[k])}</strong>
            <span className={s.does}>{whole(does[told][k])}</span>
            <button type="button" className={s.pick} aria-pressed={shown === k} aria-label={c.ends[k]} onClick={() => { setShown(k); engine.current?.hold(k); }} />
            <div className={s.art} data-art="" aria-hidden="true"><svg /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The integrations with one colour at a time: the one of the system that is being told, that is followed from its card to the report, the
 * app and the agent; all the rest is ground, paper and ink. It comes up from under the fields as «Horizonte» (`ways/horizon.js`). The page can
 * go on from there: `children` is a function of the motion that gives back the next section, that is in the dark until the day has come here.
 * With the motion it is told when it is day here (`joint`).
 */
export default function Calm({ children }) {
  const [spill] = useState(createSpill);
  const [joint] = useState(createJoint);
  return <Fields spill={spill}>{(motion) => <><Panel spill={spill} joint={joint} {...motion} />{children && <div className={s.after}>{children({ ...motion, joint })}</div>}</>}</Fields>;
}
