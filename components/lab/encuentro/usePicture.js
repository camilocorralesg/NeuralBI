import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createLate } from '../base/late';

/** How long it waits to ask again for an engine that did not come, and to make again a picture that was lost, in milliseconds. */
const [ASKS, AGAIN] = [1600, 400];
const TRIES = 3;

/**
 * The picture of a section that has an engine of its own, in `host`, for the `place` it is in: its engine is fetched (`get`) when the page
 * gets near, and is told of every change once the page has its new shape. `make(module, said)` gives back the engine, or null without a
 * graphics card. Then, or if the picture is lost three times, the place is left `plain`, with its colours and its stills, and
 * `onPlain` is told. Gives back the engine, in a ref.
 */
export default function usePicture({ place, host, get, make, onPlain, ...said }) {
  const engine = useRef(null);
  const now = useRef(said);
  const how = useRef({ get, make, onPlain });
  const lost = useRef(0);
  const [turn, setTurn] = useState(0);
  const { view, language, reduced, paused } = said;
  useLayoutEffect(() => { now.current = said; how.current = { get, make, onPlain }; });

  useEffect(() => {
    const [inside, all] = [host.current, place.current];
    let timer = 0;
    const leavePlain = () => { all.dataset.plain = ''; how.current.onPlain?.(); };
    const late = createLate([() => how.current.get()], ([module]) => {
      const made = how.current.make(module, now);
      if (!made) { leavePlain(); return; }
      made.setMotion(now.current);
      made.show(now.current.view);
      engine.current = made;
    }, () => { if (late.fails < TRIES) timer = setTimeout(late.ask, ASKS); else leavePlain(); });
    const watch = new IntersectionObserver((records) => { if (records.at(-1).isIntersecting) { watch.disconnect(); late.ask(); } }, { rootMargin: '150% 0px' });
    watch.observe(all);

    const again = () => { if (document.hidden) document.addEventListener('visibilitychange', again, { once: true }); else setTurn((n) => n + 1); };
    const onLost = () => {
      lost.current += 1;
      engine.current?.destroy();
      engine.current = null;
      if (lost.current >= TRIES) leavePlain(); else timer = setTimeout(again, AGAIN);
    };
    inside.addEventListener('webglcontextlost', onLost, true);
    return () => {
      clearTimeout(timer);
      watch.disconnect();
      late.destroy();
      document.removeEventListener('visibilitychange', again);
      inside.removeEventListener('webglcontextlost', onLost, true);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [host, place, turn]);

  useLayoutEffect(() => { engine.current?.show(view); }, [view]);
  useEffect(() => { engine.current?.setLanguage(language); }, [language]);
  useEffect(() => { engine.current?.setMotion({ reduced, paused }); }, [reduced, paused]);
  return engine;
}
