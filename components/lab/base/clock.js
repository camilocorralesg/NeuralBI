/**
 * One clock per hero. It ticks only while the hero is on screen, the tab is visible, nobody pressed pause and the
 * visitor allows motion. `time` adds up the frames that ran, so nothing jumps after a rest.
 *
 * `draw(time, dt)` paints one frame. While the clock rests, `nudge()` paints a single frame with `dt` 0: a pointer that
 * moves over a paused or a still picture still gets its answer.
 */
export function createClock(element, draw) {
  let frame = 0;
  let last = 0;
  let time = 0;
  let seen = false;
  let moving = true;
  let dead = false;

  const live = () => seen && moving && !document.hidden;

  const tick = (now) => {
    frame = 0;
    if (dead) return;
    if (!live()) {
      last = 0;
      draw(time, 0);
      return;
    }
    // A long gap (a busy tab, a breakpoint) advances one twentieth of a second at most.
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    time += dt;
    draw(time, dt);
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const nudge = () => {
    if (!frame && !dead) frame = requestAnimationFrame(tick);
  };

  // A batch can hold several records (a fast scroll): the last one is the current state.
  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((records) => {
    seen = records[records.length - 1].isIntersecting;
    if (seen) nudge();
  });
  if (observer) observer.observe(element);
  else seen = true;

  const onVisibility = () => { if (live()) nudge(); };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    nudge,
    get time() { return time; },
    get live() { return live(); },
    /** Moves the clock to a moment of the piece (a scrubber, a finished still). */
    seek(value) { time = value; nudge(); },
    setMoving(value) { moving = value; nudge(); },
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

/**
 * Moves a CSS variable on the elements marked `data-follows="name"`, and only when it changes. The hero's CSS registers
 * the variable as not inherited, so a change restyles those elements and nothing inside them. Written on the stage it
 * would restyle the whole hero in every frame, which a phone notices.
 */
export function follow(stage, name) {
  const elements = [...stage.querySelectorAll(`[data-follows="${name}"]`)];
  let last = null;
  return (value) => {
    if (value === last) return;
    last = value;
    elements.forEach((element) => element.style.setProperty(`--${name}`, value));
  };
}

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t) => 1 - (1 - t) ** 4;
export const easeInOut = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/** A small seeded generator (mulberry32): the same picture on every visit and in every test. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
