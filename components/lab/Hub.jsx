'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { titleOf } from './base/Bar';
import Header from './base/Header';
import { ANCHOR, BEST, LAB_COPY, LATEST, PICK, PROTOTYPES, SHOWN, SITE_COPY } from './catalog';
import PillButton from './encuentro/PillButton';
import s from './Hub.module.css';

const FRAMES = [0, 1, 2, 3];
const PREFIX = { why: '', services: 'servicios-', phases: 'fases-', integrations: 'integraciones-', industries: 'industrias-', results: 'resultados-', instead: 'blueprint-', questions: 'preguntas-', closing: 'cierre-' };
/** The pictures of a prototype: four moments of it, from its beginning to its end. */
const pictureOf = (section, number, frame) => `/NeuralBI/assets/lab/encuentro/${PREFIX[section]}${number}-${frame}.webp`;

/** The index: the site, its button and what there is to compare in each section. */
export default function Hub() {
  const { language, t } = useLanguage();
  const c = LAB_COPY[language];
  const { idea } = SITE_COPY[language];
  const samples = [
    { arrow: true, children: t.hero.cta },
    { quiet: true, children: c.second },
    { small: true, children: t.nav.bookCall },
    { busy: true, children: c.send[0] },
    { disabled: true, children: c.send[1] },
  ];
  return (
    <>
      <Header />
      <main className={s.hub}>
        <div className={s.intro}>
          <h1>{c.title}</h1>
          <p>{idea}</p>
        </div>
        <Link href={LATEST} className={s.door} tabIndex={-1} aria-hidden="true">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet="/NeuralBI/assets/lab/encuentro/tall.webp" />
            <img src="/NeuralBI/assets/lab/encuentro/wide.webp" alt="" width="1440" height="900" />
          </picture>
        </Link>
        <div className={s.enter}>
          <PillButton arrow href={LATEST}>{c.enter}</PillButton>
          <p>{c.enterNote}</p>
        </div>

        {SHOWN.map((section) => (
          <section key={section} className={s.part} aria-labelledby={`${section}-name`}>
            <h2 id={`${section}-name`} className={s.partName}>{titleOf(section, t, language)}</h2>
            {!(section in PICK) && !(section in BEST) && <p className={s.none}>{c.none}</p>}
            <ol className={s.entries}>
              {PROTOTYPES.filter((one) => one.section === section).map(({ number, item, path: page }) => {
                const words = item[language];
                const path = `${page}${ANCHOR[section]}`;
                const says = PICK[section] === number ? c.pick : BEST[section] === number ? c.best : null;
                return (
                  <li key={item.es.name}>
                    <Link href={path} className={s.strip} aria-label={`${c.open}: ${words.name}`}>
                      {FRAMES.map((frame) => <img key={frame} src={pictureOf(section, number, frame)} alt="" width="720" height="450" loading="lazy" decoding="async" />)}
                    </Link>
                    <div className={s.words}>
                      <h3>
                        <Link href={path}>{words.name}</Link>
                        {says && <small>{says}</small>}
                      </h3>
                      {['way', 'section', 'tryIt'].map((part) => (
                        <p key={part}><strong>{c[part]}</strong>{words[part]}</p>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        <section className={s.part} aria-labelledby="button-name">
          <h2 id="button-name" className={s.partName}>{c.buttons}</h2>
          <ul className={s.buttons}>
            {samples.map((props, i) => (
              <li key={c.states[i]}>
                <p>{c.states[i]}</p>
                <PillButton {...props} />
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
