'use client';

import React from 'react';
import SmoothScroll from '../../../SmoothScroll';
import useReducedMotionSafe from '../../../useReducedMotionSafe';
import Both from '../../base/Both';
import CallLabel from '../../base/CallLabel';
import Header from '../../base/Header';
import { UI_WORDS } from '../../words/ui';
import Foot from '../foot/Foot';
import PillButton from '../PillButton';
import s from './Legal.module.css';

/** A page of the terms the site works under: the same header and footer, and the text in a column to be read. The text is only in English, and says so to whoever reads in Spanish. */
export default function Legal({ title, date, children }) {
  const reduced = useReducedMotionSafe();
  return (
    <>
      <SmoothScroll />
      <Header action={<PillButton small href="/#contact"><CallLabel /></PillButton>} asks />
      <div className={s.page}>
        <main className={s.text}>
          <Both words={UI_WORDS}>{({ onlyEnglish }, language) => language === 'es' && <span className={s.only}>{onlyEnglish}</span>}</Both>
          <article lang="en">
            <h1>{title}</h1>
            <p className={s.date}>{date}</p>
            {children}
          </article>
        </main>
        <Foot reduced={reduced} />
      </div>
    </>
  );
}
