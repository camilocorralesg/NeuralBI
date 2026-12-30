'use client';

import React from 'react';
import Both from '../../base/Both';
import PillButton from '../PillButton';
import Alone from './Alone';
import s from './Alone.module.css';

/** An address with no page: the two hands reach for a symbol that is empty. */
export default function Missing({ words }) {
  return (
    <Alone words={words}>
      <div className={s.ways}>
        <PillButton href="/"><Both words={words}>{({ back }) => back}</Both></PillButton>
        <PillButton quiet href="/#arsenal"><Both words={words}>{({ services }) => services}</Both></PillButton>
      </div>
    </Alone>
  );
}
