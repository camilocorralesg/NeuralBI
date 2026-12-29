'use client';

import React, { useEffect, useRef } from 'react';
import s from './Plain.module.css';

const HAND = (name) => `/NeuralBI/assets/lab/encuentro/close-${name}.webp`;

/**
 * The two hands and the symbol without a graphics card: two pictures and a sheet of paper (`touch.js`), around what `picture` marks in `place`.
 * What makes them is told, as the engine of the card would be, by `engine`, and by `drawn`, that is only there while it is this one.
 * `onMade` is told when it is ready.
 */
export default function Plain({ place, picture, engine, drawn, still, onMade }) {
  const [canvas, robot, person, made] = [useRef(null), useRef(null), useRef(null), useRef(onMade)];
  made.current = onMade;
  useEffect(() => {
    let [gone, one, watch] = [false, null, null];
    import('./touch').then(({ createTouch }) => {
      if (gone || !canvas.current?.getContext?.('2d')) return;
      one = createTouch({ place: picture.current, canvas: canvas.current, robot: robot.current, person: person.current, still });
      if (drawn) drawn.current = one;
      engine.current = one;
      one.fit();
      watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => one.fit());
      watch?.observe(place.current);
      made.current?.(one);
      one.play(true);
    }).catch(() => {});
    return () => { gone = true; watch?.disconnect(); one?.end(); if (drawn) drawn.current = null; };
  }, [place, picture, engine, drawn, still, canvas, robot, person, made]);
  return (
    <>
      <img ref={robot} className={s.hand} src={HAND('robot')} width="786" height="672" alt="" decoding="async" />
      <img ref={person} className={s.hand} src={HAND('person')} width="755" height="540" alt="" decoding="async" />
      <canvas ref={canvas} className={s.blocks} aria-hidden="true" />
    </>
  );
}
