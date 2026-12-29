'use client';

import Link from 'next/link';
import { useLanguage } from '../../../context/LanguageContext';
import s from './StudioBar.module.css';

const BAR_COPY = {
  es: {
    aria: 'Selector de prototipos Studio',
    hub: 'Studio',
    foco: 'Foco',
    marco: 'Marco',
    langToggle: 'Cambiar a English',
    langShort: 'EN',
  },
  en: {
    aria: 'Studio prototype switcher',
    hub: 'Studio',
    foco: 'Focus',
    marco: 'Frame',
    langToggle: 'Switch to Español',
    langShort: 'ES',
  },
};

export default function StudioBar({ current }) {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const copy = BAR_COPY[lang];

  return (
    <aside className={s.bar} aria-label={copy.aria}>
      <Link href="/studio" className={s.link} aria-current={current === 'hub' ? 'page' : undefined}>
        {copy.hub}
      </Link>
      <span className={s.sep} aria-hidden="true" />
      <Link
        href="/studio/foco"
        className={s.link}
        aria-current={current === 'foco' ? 'page' : undefined}
      >
        {copy.foco}
      </Link>
      <Link
        href="/studio/marco"
        className={s.link}
        aria-current={current === 'marco' ? 'page' : undefined}
      >
        {copy.marco}
      </Link>
      <span className={s.sep} aria-hidden="true" />
      <button
        type="button"
        className={s.langBtn}
        aria-label={copy.langToggle}
        onClick={() => setLanguage(lang === 'es' ? 'en' : 'es')}
      >
        {copy.langShort}
      </button>
    </aside>
  );
}
