'use client';

import React, { useRef } from 'react';
import { SectionTitle } from '../../../base/Words';
import Still from '../../Still';
import Work from '../../work/Work';
import { bring, stacked } from '../bring';
import { PHASES } from '../phases';
import PhaseWords from '../PhaseWords';
import s from './Light.module.css';

/** Its engine is fetched after the opening (DESIGN.md, The Lazy Drawing Rule). */
const light = () => import('./engine').then(({ createLight }) => createLight);

/** Tells a phase again; for a picture that is still, that is another picture. */
const tell = (engine, i) => { engine.current?.tell('pick', i); engine.current?.remeasure(); };

/**
 * «Plano, obra y luz». The same symbol three times on one screen, each a step further than the one before. It goes on from the
 * panel of «Por qué NeuralBI». The page can go on from there: `then` is what the blocks do next, and `children` the section that
 * says it, or a function that gives it back.
 */
export default function Light({ then, children }) {
  const scene = useRef(null);
  // Side by side, the three are read from the same place.
  const reach = (i) => () => bring(scene.current, stacked(scene.current) ? [0.2, -0.47, -1.1][i] : 0.1);
  return (
    <Work sequels={then ? [light, then] : [light]}>
      {(engine, motion) => (<>
        <section id="protocol" className={s.section} aria-labelledby="phases-title">
          <SectionTitle section="phases" className={s.header} data-mark="phases" data-caption="phases" />
          <div ref={scene} className={s.scene} data-mark="scene">
            <div className={s.row} data-row>
              {PHASES.map((id, i) => (
                <article key={id} className={s.phase} data-product={id}>
                  <Still name={`light-${id}`} width={720} height={860} />
                  <PhaseWords i={i} onPick={() => tell(engine, i)} onReach={reach(i)} className={s.words} />
                </article>
              ))}
            </div>
          </div>
        </section>
        {typeof children === 'function' ? children(engine, motion) : children}
      </>)}
    </Work>
  );
}
