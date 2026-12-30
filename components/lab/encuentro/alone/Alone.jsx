'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../../context/LanguageContext';
import SmoothScroll from '../../../SmoothScroll';
import useReducedMotionSafe from '../../../useReducedMotionSafe';
import b from '../../base/Base.module.css';
import Both from '../../base/Both';
import Header from '../../base/Header';
import PauseControl from '../../base/PauseControl';
import { whole } from '../../base/whole';
import Plain from '../closing/Plain';
import Foot from '../foot/Foot';
import usePicture from '../usePicture';
import s from './Alone.module.css';

/**
 * A page of one screen, with the picture of the closing: what it says on top, the two hands with the symbol between them, what can be done
 * (`children`) and the footer. The symbol is whole and lit when something is `done`, and empty when there is nothing in it. `words` are the
 * two copies, that come with the page: it is read in the visitor's language from the first frame (`base/Both.jsx`).
 */
export default function Alone({ words, done = false, children }) {
  const { language, settled } = useLanguage();
  const reduced = useReducedMotionSafe();
  const [paused, setPaused] = useState(false);
  const [plain, setPlain] = useState(false);
  const [place, host, picture] = [useRef(null), useRef(null), useRef(null)];
  const engine = usePicture({
    place, host, view: 0, language, reduced, paused, get: () => import('../closing/meet'),
    make: ({ createMeet }) => {
      const made = createMeet({ root: place.current, host: host.current, picture: picture.current });
      if (done) made?.done();
      made?.begin();
      return made;
    },
    onPlain: () => setPlain(true),
  });
  const onMade = useCallback((one) => { one.write(done ? 1 : 0); if (done) { one.touch(); one.settle(); } }, [done]);
  // The tab says it in the visitor's language too, also when Next writes there, later, the title that the server gave it.
  useEffect(() => {
    if (!settled) return undefined;
    const title = `${words[language].title.replace(/\.$/, '')} | NeuralBI`;
    const say = () => { if (document.title !== title) document.title = title; };
    say();
    const watch = new MutationObserver(say);
    watch.observe(document.head, { childList: true, characterData: true, subtree: true });
    return () => watch.disconnect();
  }, [words, language, settled]);
  return (
    <>
      <SmoothScroll />
      <Header />
      <main className={s.page}>
        <PauseControl paused={paused} onToggle={() => setPaused((value) => !value)} />
        <section ref={place} className={s.section} aria-labelledby="alone-title" data-words="first">
          <div ref={host} className={s.film} aria-hidden="true" />
          {plain && <Plain place={place} picture={picture} engine={engine} still={reduced || paused} onMade={onMade} />}
          <header className={s.words}>
            <h1 id="alone-title" className={b.sectionTitle}><Both words={words}>{({ title }) => whole(title)}</Both></h1>
            <p><Both words={words}>{({ lead }) => whole(lead)}</Both></p>
          </header>
          <div ref={picture} className={s.picture} aria-hidden="true" />
          <div className={s.foot}>{children}</div>
        </section>
        <Foot reduced={reduced} paused={paused} />
      </main>
    </>
  );
}
