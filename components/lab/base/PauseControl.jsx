'use client';

import React from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import { UI_WORDS } from '../words/ui';
import b from './Base.module.css';
import s from './Lab.module.css';

/**
 * What can be pressed over the picture, in a layer of its own: the page covers the picture whole. Anything that moves by
 * itself for more than five seconds can be stopped (WCAG 2.2.2); `children` are the controls a variation adds.
 */
export default function PauseControl({ paused, onToggle, children }) {
  const { language } = useLanguage();
  const c = UI_WORDS[language];
  return (
    <div className={b.controls}>
      {children}
      <button type="button" className={`${s.pause} ${b.pause}`} onClick={onToggle} aria-label={paused ? c.play : c.pause}>
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          {paused ? <path d="M7 4.6v10.8L15.4 10z" fill="currentColor" /> : <path d="M6.6 5h2.4v10H6.6zM11 5h2.4v10H11z" fill="currentColor" />}
        </svg>
      </button>
    </div>
  );
}
