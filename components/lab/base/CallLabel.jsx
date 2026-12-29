'use client';

import React from 'react';
import Both from './Both';

/** The words of the site's one action, in the language of the page. */
export default function CallLabel() {
  return <Both>{(t) => t.nav.bookCall}</Both>;
}
