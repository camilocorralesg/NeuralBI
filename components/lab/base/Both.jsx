'use client';

import React from 'react';
import { useLanguage } from '../../../context/LanguageContext';

const LANGUAGES = ['en', 'es'];

/**
 * What is read before the visitor's language is known: the first screen, and the pages that are only one. `children` is a function of the copy
 * and the language, that says it. The server writes it in both, and before the first paint the page already shows only the visitor's
 * (`LANGUAGE_BOOTSTRAP`, lib/i18n.js, and app/globals.css); then only that one is left. `words` are the two copies, when they are not the ones
 * that come with the page (`first`).
 */
export default function Both({ words, children: say }) {
  const { language, t, settled, first } = useLanguage();
  const both = words ?? first;
  if (settled || !both) return say(words ? words[language] : t, language);
  return LANGUAGES.map((one) => <span key={one} data-lang={one} lang={one}>{say(both[one], one)}</span>);
}
