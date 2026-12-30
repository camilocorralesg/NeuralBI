'use client';

import React, { useEffect, useRef } from 'react';
import b from '../../../base/Base.module.css';
import { whole } from '../../../base/whole';
import s from './Top.module.css';

/** The keys that go along a list of tabs: the one they lead to, or undefined. */
export const stepOf = (key, at, last) => ({ ArrowRight: at === last ? 0 : at + 1, ArrowDown: at === last ? 0 : at + 1, ArrowLeft: at ? at - 1 : last, ArrowUp: at ? at - 1 : last, Home: 0, End: last }[key]);

/** The title of the section and the industries: the one that is chosen is ink, and the ink goes from one to the other. */
export default function Top({ id, title, choose, names, at, uid, onEnter }) {
  const tabs = useRef([]);
  const pill = useRef(null);
  useEffect(() => {
    const to = () => { const tab = tabs.current[at]; if (tab && pill.current) Object.assign(pill.current.style, { width: `${tab.offsetWidth}px`, transform: `translateX(${tab.offsetLeft}px)` }); };
    to();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(to);
    tabs.current.forEach((tab) => tab && watch.observe(tab));
    return () => watch.disconnect();
  }, [at, names]);
  const onKeyDown = (event) => {
    const next = stepOf(event.key, at, names.length - 1);
    if (next === undefined) return;
    event.preventDefault();
    onEnter(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };
  return (
    <header className={s.top}>
      <h2 id={id} className={b.sectionTitle}>{whole(title)}</h2>
      <div className={s.tabs} role="tablist" aria-label={choose} onKeyDown={onKeyDown}>
        <span ref={pill} className={s.pill} aria-hidden="true" />
        {names.map((name, i) => <button key={name} ref={(one) => { tabs.current[i] = one; }} type="button" role="tab" id={`${uid}-tab-${i}`} aria-controls={`${uid}-panel`} aria-selected={at === i} tabIndex={at === i ? 0 : -1} onClick={() => onEnter(i)}>{name}</button>)}
      </div>
    </header>
  );
}
