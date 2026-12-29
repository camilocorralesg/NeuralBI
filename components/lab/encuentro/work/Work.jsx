'use client';

import React from 'react';
import { useLanguage } from '../../../../context/LanguageContext';
import b from '../../base/Base.module.css';
import PauseControl from '../../base/PauseControl';
import useScene from '../../base/useScene';
import { whole } from '../../base/whole';
import { SectionTitle } from '../../base/Words';
import { NOTES, OPENING } from '../../words/encuentro';
import e from '../Encuentro.module.css';
import Opening from '../Opening';
import Still from '../Still';
import { createWorkEngine } from './engine';
import s from './Work.module.css';

const ACTS = ['one', 'two', 'three'];
/** What is written beside each act's still, and how high the still for a screen that stands is. */
const STILLS = [[['data'], 1368], [['done', 'quarter'], 1116], [[], 1022]];

/**
 * «Manos a la obra». The fingers touch, the symbol comes loose, and the same two hands build with its blocks. The page can go
 * on from there on the same picture: `sequels` is what the blocks do next, one thing after another, and `children` the sections
 * that say it, or a function of the engine, and of whether everything is
 * `still`, that gives them back.
 */
export default function Work({ sequels, children }) {
  const { t } = useLanguage();
  const { root, stage, host, engine, reduced, paused, toggle, language } = useScene((places) => createWorkEngine(places, sequels));
  const notes = NOTES[language];
  return (
    <div ref={root} className={`${b.root} ${e.root}`}>
      <div ref={stage} className={`${b.stage} ${s.stage}`}>
        <div ref={host} className={b.picture} role="img" aria-label={OPENING[language].drawing} />
        <div className={s.notes} aria-hidden="true">
          {Object.keys(notes).map((name) => <span key={name} data-label={name}>{notes[name]}</span>)}
        </div>
      </div>
      <PauseControl paused={paused} onToggle={toggle} />
      <div className={b.page}>
        <Opening engine={engine} />
        <div className={s.cross} data-mark="cross" aria-hidden="true" />
        <section aria-labelledby="why-title">
          <SectionTitle className={s.header} data-mark="title" data-caption="title" />
          {t.manifesto.cards.map((card, i) => (
            <article key={card.id} className={s.act} data-act={ACTS[i]} data-mark={ACTS[i]}>
              <div className={s.words} data-caption={ACTS[i]}>
                <h3>{whole(card.title)}</h3>
                <p>{whole(card.body)}</p>
              </div>
              <div className={s.scene} aria-hidden="true">
                <Still name={`act-${i + 1}`} width={1600} height={1000} tall={STILLS[i][1]} />
                {STILLS[i][0].map((name) => <span key={name} data-note={name}>{notes[name]}</span>)}
              </div>
            </article>
          ))}
        </section>
        {typeof children === 'function' ? children(engine, { reduced, paused }) : children}
      </div>
    </div>
  );
}
