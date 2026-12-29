'use client';

import React from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import s from './Base.module.css';
import Both from './Both';
import { useWay } from './here';
import { whole } from './whole';

/** The opening's headline: whole lines, one under the other, from the words of the opening in both languages. */
export function Title({ words, className = '' }) {
  return (
    <h1 id="hero-title" className={`${s.title} ${className}`}>
      <Both words={words}>{({ title }) => title.map((line, i) => <React.Fragment key={line}>{i > 0 && ' '}<span>{line}</span></React.Fragment>)}</Both>
    </h1>
  );
}

/**
 * The site's one action, in the button each site has (`Button`), and beside it a quieter one where the opening has it.
 * The picture is told while somebody is near the first.
 */
export function Actions({ Button, engine, second, last = false, className = '' }) {
  const contact = useWay('contact');
  const call = (value) => () => engine.current?.setCall(value);
  const other = second && <Button quiet href={second.href}>{second.label}</Button>;
  return (
    <div className={`${s.actions} ${className}`}>
      {last && other}
      <span className={s.action} data-cta="" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}>
        <Button arrow href={contact}><Both>{(t) => t.hero.cta}</Both></Button>
      </span>
      {!last && other}
    </div>
  );
}

const TITLES = { why: 'manifesto', services: 'arsenal', phases: 'methodology' };
/** A section's title and what goes under it, in the site's own words, or in those of `lead`. Its id is `why-title`, `services-title` or `phases-title`. */
export function SectionTitle({ section = 'why', lead, className = '', ...rest }) {
  const { t } = useLanguage();
  const words = t[TITLES[section]];
  return (
    <header className={className} {...rest}>
      <h2 id={`${section}-title`} className={s.sectionTitle}>{whole(words.sectionTitle)}</h2>
      <p className={s.sectionLead}>{whole(lead ?? words.sectionSubtitle)}</p>
    </header>
  );
}
