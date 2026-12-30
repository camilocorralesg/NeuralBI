'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../context/LanguageContext';
import { UI_WORDS } from '../words/ui';
import Both from './Both';
import { comesBack } from './comesBack';
import s from './Lab.module.css';

/** In the order of the page that is being designed. The results are not one of them: what they say is already in the others. */
const SECTIONS = ['protocol', 'arsenal', 'integrations', 'verticals'];

/**
 * The header: the home's own sections on the left, as plain words, the logo on the axis of the page and the language on the right.
 * `here` are the sections that are on this very page, and `home`, where the logo leads. On a phone the links fold behind a menu button;
 * nothing is dropped. Past the first screen it comes back, on a ground of its own, when the page goes up (`comesBack.js`): then it brings
 * the one action (`action`, the site's button). At the top of a page it is there only where nothing else on the first screen asks for it (`asks`).
 */
export default function Header({ action, asks = false, here = [], home = '/' }) {
  const { language, setLanguage } = useLanguage();
  const c = UI_WORDS[language];
  const [open, setOpen] = useState(false);
  const panel = useId();
  const header = useRef(null);
  const unfolded = useRef(false);
  unfolded.current = open;
  useEffect(() => comesBack(header.current, () => unfolded.current), []);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header ref={header} className={s.header} data-open={open || undefined}>
      <button type="button" className={s.menu} aria-expanded={open} aria-controls={panel} onClick={() => setOpen((value) => !value)}>
        <Both>{(_, one) => UI_WORDS[one][open ? 'close' : 'menu']}</Both>
      </button>
      <nav id={panel} className={s.nav} aria-label={c.nav}>
        {SECTIONS.map((id) => <Link key={id} href={here.includes(id) ? `#${id}` : `/#${id}`} onClick={() => setOpen(false)}><Both>{(t) => t.nav[id]}</Both></Link>)}
      </nav>
      <Link href={home} className={s.logo} aria-label={c.home}>
        <img src="/NeuralBI/assets/Neuralbi logo.svg" alt="NeuralBI" width="810" height="170" />
      </Link>
      <div className={s.end}>
        <button
          type="button"
          className={s.language}
          onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
          aria-label={c.language}
        >
          <Both>{(_, one) => (one === 'es' ? 'EN' : 'ES')}</Both>
        </button>
        {action && <span className={s.call} data-asks={asks ? '' : undefined}>{action}</span>}
      </div>
    </header>
  );
}
