'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '../../../context/LanguageContext';
import SmoothScroll from '../../SmoothScroll';
import { LAB_COPY, PROTOTYPES } from '../catalog';
import Bar, { titleOf } from './Bar';
import Header from './Header';
import { Here } from './here';
import s from './Lab.module.css';

/**
 * One prototype as it would open the page: the header over it and, at its end, the way on to the next one. `section` is the
 * one it was made to judge, and `here` the sections of the home that are on this page: the header and the buttons lead to them.
 */
export default function Shell({ section = 'why', active, action, here = [], children }) {
  return (
    <>
      <SmoothScroll />
      <Header action={action} here={here} />
      <Here value={here}><main>{children}</main></Here>
      <Onward section={section} active={active} />
      <Bar section={section} active={active} />
    </>
  );
}

function Onward({ section, active }) {
  const { language, t } = useLanguage();
  const c = LAB_COPY[language];
  const at = PROTOTYPES.findIndex((one) => one.section === section && one.number === active);
  const next = PROTOTYPES[(at + 1) % PROTOTYPES.length];
  return (
    <nav className={s.onward} aria-label={c.bar}>
      <Link href={next.path}>
        <span>{titleOf(next.section, t, language)}, {next.number}</span>
        <strong>{next.item[language].name}</strong>
      </Link>
      <Link href="/lab">{c.hub}</Link>
    </nav>
  );
}
