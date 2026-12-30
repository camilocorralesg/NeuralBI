'use client';

import React from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import b from '../base/Base.module.css';
import Both from '../base/Both';
import { Actions, Title } from '../base/Words';
import { OPENING } from '../words/encuentro';
import s from './Encuentro.module.css';
import PillButton from './PillButton';

// What NeuralBI builds with, in the order the light goes through them.
const PRODUCTS = [
  { name: 'Fabric', logo: 'integrations/fabric.svg' },
  { name: 'Power BI', logo: 'New_Power_BI_Logo.svg' },
  { name: 'Power Apps', logo: 'Powerapps-logo.svg.svg' },
  { name: 'Power Automate', logo: 'Power Automate logo.svg' },
  { name: 'Copilot Studio', logo: 'Copilot Studio.svg' },
];

/** The opening of «Encuentro»: the words on one axis and, at the foot, the products, lit one after another. */
export default function Opening({ engine }) {
  const { language } = useLanguage();
  return (
    <section className={s.opening} aria-labelledby="hero-title" data-mark="hero" data-words="first">
      <div className={s.words}>
        <Title words={OPENING} className={s.title} />
        <p className={`${b.lead} ${s.lead}`}><Both words={OPENING}>{({ lead }) => lead}</Both></p>
        <Actions Button={PillButton} engine={engine} className={s.actions} />
      </div>
      <ul className={s.products} data-follows="leave" aria-label={OPENING[language].products}>
        {PRODUCTS.map(({ name, logo }) => (
          <li key={name}>
            <img src={`/NeuralBI/assets/${logo}`} alt="" width="28" height="28" />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
