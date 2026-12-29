import { useMemo, useState } from 'react';

/** Which cell somebody is on, and what each one needs to know it: a pointer over it, or a finger that taps it, and taps it again to leave. Nobody, -1. */
export default function useHover() {
  const [hot, setHot] = useState(-1);
  const on = useMemo(() => (i) => ({
    onPointerEnter: (event) => { if (event.pointerType !== 'touch') setHot(i); },
    onPointerLeave: (event) => { if (event.pointerType !== 'touch') setHot((was) => (was === i ? -1 : was)); },
    onPointerUp: (event) => { if (event.pointerType === 'touch') setHot((was) => (was === i ? -1 : i)); },
  }), []);
  return [hot, on];
}
