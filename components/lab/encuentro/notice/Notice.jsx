'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { ACCEPTED, DECLINED, readConsent, saveConsent } from '../../../../lib/consent';
import Both from '../../base/Both';
import { whole } from '../../base/whole';
import PillButton from '../PillButton';
import s from './Notice.module.css';

/**
 * The notice of what the site measures, on every page of it (app/layout.jsx): in one sentence, in a low bar that leaves the page to be seen, and saying no is as
 * easy as saying yes: it stops the anonymous analytics at once (`components/ConsentAnalytics.jsx`). The server draws it for everyone and only whoever has not chosen sees it (`data-consent`, that is set before the first paint).
 */
export default function Notice() {
  const uid = useId();
  const [open, setOpen] = useState(true);
  useEffect(() => { if (readConsent()) setOpen(false); }, []);
  const choose = (value) => { saveConsent(value); delete document.documentElement.dataset.consent; setOpen(false); };
  if (!open) return null;
  return (
    <section className={s.notice} aria-labelledby={uid}>
      <p>
        <strong id={uid}><Both>{({ cookieBanner: c }) => whole(c.title)}</Both></strong>{' '}
        <Both>{({ cookieBanner: c }) => <>{whole(c.text)} <Link href="/privacy">{whole(c.privacyLink)}</Link>.</>}</Both>
      </p>
      <PillButton small quiet onClick={() => choose(DECLINED)}><Both>{({ cookieBanner: c }) => c.decline}</Both></PillButton>
      <PillButton small onClick={() => choose(ACCEPTED)}><Both>{({ cookieBanner: c }) => c.accept}</Both></PillButton>
    </section>
  );
}
