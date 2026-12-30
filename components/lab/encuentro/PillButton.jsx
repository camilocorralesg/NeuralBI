'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import s from './PillButton.module.css';

/**
 * The button of «Encuentro»: a white pill, or a dark glass one when it is `quiet`. It says what happens, and nothing else: no arrow
 * after it. Under the pointer a light follows it across the face. While it is `busy` three dots take turns, like the ones the hands
 * are made of. A link with `href`; a button without it.
 */
export default function PillButton({ quiet = false, small = false, busy = false, disabled = false, href, className = '', children, ...rest }) {
  const element = useRef(null);
  const onPointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const box = element.current.getBoundingClientRect();
    element.current.style.setProperty('--x', `${(event.clientX - box.left).toFixed(1)}px`);
    element.current.style.setProperty('--y', `${(event.clientY - box.top).toFixed(1)}px`);
  };
  const shared = { ref: element, onPointerMove, className: `${s.button} ${quiet ? s.glass : s.white} ${className}`, 'data-small': small || undefined, 'aria-busy': busy || undefined, ...rest };
  const inside = (
    <>
      <span>{children}</span>
      {busy && <span className={s.dots} aria-hidden="true"><i /><i /><i /></span>}
    </>
  );
  return href ? <Link href={href} {...shared}>{inside}</Link> : <button type="button" disabled={disabled} {...shared}>{inside}</button>;
}
