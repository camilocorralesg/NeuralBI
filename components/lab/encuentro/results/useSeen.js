import { useEffect, useRef, useState } from 'react';

/** How much of a cell has to be seen for it to be printed, or how much of the window it fills. */
const SEEN = 0.3;
const NONE = Array(6).fill(-1);
const ALL = Array(6).fill(0);

/**
 * Which cells have been seen, one number for each: -1 is not yet, and the rest, how many others came into the window with it before it, for them to begin one
 * after another. With `whole` they are all seen from the start.
 */
export default function useSeen(cells, whole) {
  const [seen, setSeen] = useState(NONE);
  const was = useRef(NONE);
  useEffect(() => {
    if (whole || typeof IntersectionObserver === 'undefined') { was.current = ALL; setSeen(ALL); return undefined; }
    const list = cells.current;
    const watch = new IntersectionObserver((records) => {
      const next = [...was.current];
      let late = 0;
      records.filter((one) => one.isIntersecting && (one.intersectionRatio >= SEEN * 0.98 || one.intersectionRect.height >= window.innerHeight * SEEN)).map(({ target }) => list.indexOf(target)).sort((a, b) => a - b)
        .forEach((i) => { watch.unobserve(list[i]); if (next[i] < 0) { next[i] = late; late += 1; } });
      if (late) { was.current = next; setSeen(next); }
    }, { threshold: [0, 0.15, SEEN, 0.6] });
    list.forEach((cell, i) => { if (was.current[i] < 0) watch.observe(cell); });
    return () => watch.disconnect();
  }, [cells, whole]);
  return seen;
}
