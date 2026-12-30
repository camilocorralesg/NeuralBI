'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import useReducedMotionSafe from '../../useReducedMotionSafe';

const AGAIN = 400;                    // how long it waits before it makes a lost picture again, in milliseconds
const SOON = 6000;                    // one that is lost before this has not lasted
const TRIES = 3;

/** Which piece of page is being read, and where it is. */
function readingOf(root) {
  const piece = [...root.querySelectorAll('[data-mark]')].findLast((element) => element.getBoundingClientRect().top < window.innerHeight / 2);
  const box = () => { const { top, height } = piece.getBoundingClientRect(); return { top, height }; };
  return piece && { box, was: box() };
}
/** Without its picture the page is shorter: who was reading a piece of it goes on reading it. */
function keep({ box, was }) {
  const { top, height } = box();
  if (Math.abs(top - was.top) < 1 && Math.abs(height - was.height) < 1) return;
  window.scrollBy({ top: top - Math.min(Math.max(was.top, window.innerHeight * 0.12), window.innerHeight * 0.5), behavior: 'instant' });
}

/** Every style written on the pieces of `root`, to give them back as the page brought them. */
const stylesOf = (root) => new Map([...root.querySelectorAll('[style]')].map((element) => [element, element.getAttribute('style')]));

/**
 * Mounts a prototype's engine, `create({ root, stage, host })`, and keeps it told of what may move.
 *
 * A phone takes the graphics card away from a page that was left behind another, and a driver that fails takes it from all of
 * them. Then the picture is made again, once the page is in sight. One that does not last three times over is left as it is
 * without a GPU: a still, and the rest of the page complete. `engine` is another object each time, so what was told to the one
 * before is told to it too.
 */
export default function useScene(create) {
  const { language } = useLanguage();
  const reduced = useReducedMotionSafe();
  const [paused, setPaused] = useState(false);
  const toggle = useCallback(() => setPaused((value) => !value), []);
  const root = useRef(null);
  const stage = useRef(null);
  const host = useRef(null);
  const [engine, setEngine] = useState(() => ({ current: null }));
  const make = useRef(create);
  const short = useRef(0);
  const brought = useRef(null);

  useEffect(() => {
    const place = host.current;
    const born = performance.now();
    let timer = 0;
    const again = () => {
      if (document.hidden) document.addEventListener('visibilitychange', again, { once: true });
      else setEngine({ current: null });
    };
    const onLost = () => {
      short.current = performance.now() - born < SOON ? short.current + 1 : 0;
      if (short.current >= TRIES) place.dataset.gone = '';
      clearTimeout(timer);
      timer = setTimeout(again, AGAIN);
    };
    place.addEventListener('webglcontextlost', onLost, true);
    const reading = place.dataset.gone !== undefined && readingOf(root.current);
    delete stage.current.dataset.flat;
    brought.current ||= stylesOf(root.current);
    // What the pictures before left halfway would stay so: a still page starts from how it was served.
    if (place.dataset.gone !== undefined) stylesOf(root.current).forEach((_, element) => element.setAttribute('style', brought.current.get(element) || ''));
    const built = make.current({ root: root.current, stage: stage.current, host: place });
    engine.current = built;
    if (reading) keep(reading);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', again);
      place.removeEventListener('webglcontextlost', onLost, true);
      engine.current = null;
      built.destroy();
    };
  }, [engine]);
  useEffect(() => { engine.current?.setMotion({ reduced, paused }); }, [engine, reduced, paused]);
  useEffect(() => { engine.current?.remeasure(); }, [engine, language]);

  return { root, stage, host, engine, reduced, paused, toggle, language };
}
