'use client';

import React, { useEffect, useState } from 'react';
import { lazyModule, useLazyModule, useNear } from '../../../../lazyModule';

// The four products of an industry travel together, and none of them with the page.
const PACKS = [0, 1, 2, 3].map((sector) => lazyModule(() => import('../../products').then(({ PACKS: packs }) => packs[sector]())));

/** The products of the four industries, for whoever is going to go from one to another: none of them is waited for then. */
export const bringAll = () => Promise.all(PACKS.map((pack) => pack.load().catch(() => {})));

/** One product of the industries, as big as the place it is in, that is sixteen by nine or, on a phone, taller than wide. While it does not come, its place is there. */
export default function Show({ sector, solution, near, live, onEnd, language }) {
  const pack = useLazyModule(PACKS[sector], near)?.default;
  const One = pack?.products[solution];
  return One ? <One key={`${sector}-${solution}`} live={live} words={pack.words[language][solution]} onEnd={onEnd} /> : null;
}

/** How much of the products has to be seen for them to begin; or how much of the window they fill, for whoever has the page very enlarged. */
const [SEEN, FILLS] = [0.35, 0.6];
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);
/**
 * Whether the products of a section can move: they are seen, the page is in front, and nobody has asked for stillness. `near` says when to
 * fetch them, and `begun`, that they have been seen once. `much` is how much of the section has to be seen.
 */
export function useRun(place, { reduced, paused }, much = SEEN) {
  const near = useNear(place, '120% 0px');
  const [seen, setSeen] = useState(false);
  const [begun, setBegun] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    let inside = false;
    const say = () => { setSeen(inside && !document.hidden); if (inside) setBegun(true); };
    const watch = new IntersectionObserver((records) => {
      const { isIntersecting, intersectionRatio, intersectionRect } = records.at(-1);
      inside = isIntersecting && (intersectionRatio >= much * 0.98 || intersectionRect?.height >= window.innerHeight * FILLS);
      say();
    }, { threshold: STEPS });
    watch.observe(place.current);
    document.addEventListener('visibilitychange', say);
    return () => { watch.disconnect(); document.removeEventListener('visibilitychange', say); };
  }, [place, much]);
  return { near, begun: begun || reduced, runs: seen && !reduced && !paused };
}
