'use client';

import React from 'react';
import Both from '../../base/Both';
import { whole } from '../../base/whole';
import PillButton from '../PillButton';
import Alone from './Alone';
import s from './Alone.module.css';

const EMAIL = 'automation@aineuralnet.onmicrosoft.com';

/** Where the form leads: the hands leave the symbol whole and lit, and the page says what happens next. */
export default function Thanks({ words }) {
  return (
    <Alone words={words} done>
      <div className={s.sheet}>
        <ol className={s.steps} role="list">
          {words.en.steps.map(({ title }, i) => (
            <li key={title}>
              <h2><Both words={words}>{({ steps }) => whole(steps[i].title)}</Both></h2>
              <p><Both words={words}>{({ steps }) => whole(steps[i].body)}</Both></p>
            </li>
          ))}
        </ol>
        <PillButton href="/"><Both words={words}>{({ back }) => back}</Both></PillButton>
        <p className={s.sooner}><Both words={words}>{({ sooner }) => sooner}</Both>{' '}<a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
      </div>
    </Alone>
  );
}
