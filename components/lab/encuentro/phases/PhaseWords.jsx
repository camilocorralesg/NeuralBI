'use client';

import React from 'react';
import { useLanguage } from '../../../../context/LanguageContext';
import { arrive } from '../../base/arrive';
import b from '../../base/Base.module.css';
import { whole } from '../../base/whole';
import { PHASE_PICTURES, PHASE_WORDS } from '../../words/encuentro';
import Sentence from '../services/Sentence';
import { PHASES } from './phases';
import s from './Phases.module.css';

/** What is said of a phase, number `i`: which one it is, its name and its sentence, whose words light up while the picture does what they say. With `onPick` its name is a button, and `onReach` brings it into sight for who gets to it with the keyboard before the page does. */
export default function PhaseWords({ i, onPick, onReach, className = '' }) {
  const { language, t } = useLanguage();
  const { phasePrefix, phases } = t.methodology;
  const id = PHASES[i];
  const name = <><span>{phasePrefix} {i + 1}</span> {whole(phases[i].title)}</>;
  return (
    <div className={`${s.words} ${className}`} data-caption={id}>
      <h3>{onPick ? <button type="button" data-phase={id} onClick={onPick} {...arrive(onReach)}>{name}</button> : name}</h3>
      <Sentence className={s.body} text={phases[i].desc} parts={PHASE_WORDS[language][id]} />
      <span className={b.hidden} role="img" aria-label={PHASE_PICTURES[language][id]} />
    </div>
  );
}
