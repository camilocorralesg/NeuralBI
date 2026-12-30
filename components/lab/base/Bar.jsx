'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../context/LanguageContext';
import { LAB_COPY, PROTOTYPES, SECTIONS, VARIATIONS } from '../catalog';
import s from './Lab.module.css';

const TITLES = { why: 'manifesto', services: 'arsenal', phases: 'methodology', industries: 'verticals', questions: 'faq' };
const NAMES = { closing: 'bookCall' };
/** What each section is called on the site itself; the ones that keep their title out of the dictionary, as the navigation calls them; and what is only proposed, as the lab does. */
export const titleOf = (section, t, language) => t[TITLES[section]]?.sectionTitle ?? t.nav[NAMES[section] ?? section] ?? LAB_COPY[language][section];

/** The switcher between prototypes, folded in a corner so it covers nothing while one of them is judged. */
export default function Bar({ section = 'why', active }) {
  const { language, t } = useLanguage();
  const c = LAB_COPY[language];
  const [open, setOpen] = useState(false);
  const here = VARIATIONS[section][active - 1][language].name;

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <aside className={s.dock} aria-label={c.bar} data-open={open || undefined}>
      <button type="button" className={s.toggle} aria-expanded={open} aria-label={`${c.bar}: ${here}`} onClick={() => setOpen((value) => !value)}>
        <span className={s.toggleName}>{here}</span>
        <span className={s.count}>{active}/{VARIATIONS[section].length}</span>
      </button>
      {open && (
        <nav className={s.list} aria-label={c.bar}>
          {SECTIONS.map((id) => (
            <div key={id} className={s.group}>
              <p>{titleOf(id, t, language)}</p>
              {PROTOTYPES.filter((one) => one.section === id).map((one) => (
                <Link key={one.path} href={one.path} aria-current={id === section && one.number === active ? 'page' : undefined}>
                  <span className={s.count}>{one.number}</span>
                  {one.item[language].name}
                </Link>
              ))}
            </div>
          ))}
          <Link href="/lab">{c.hub}</Link>
        </nav>
      )}
    </aside>
  );
}
