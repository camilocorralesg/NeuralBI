import { clamp, createClock, lerp } from './clock';

/**
 * One picture behind several screens of page. `root` holds everything it goes behind and `stage` is the picture's place:
 * as tall as the screen and stuck to it while `root` goes by. The words are plain page, over it.
 *
 * What the picture needs to know about the page is marked on it with `data-mark="name"`. `measure(state)` runs when
 * something changes size and `frame(state)` paints. The state has a clock (`time`, `dt`), the pointer (`at`, `goal` and
 * how much it counts, `near`), whether somebody is about to press the main action (`call`), and how far the page has gone:
 * `through(mark, from, to)` goes from 0 to 1 while the top of that piece travels between two heights of the screen (1 its
 * foot, 0 its top). For who asked for less motion it is only ever 0 or 1: the picture changes from one still to the next.
 */
export function createScene({ root, stage, measure, frame, onDown }) {
  const state = {
    time: 0, dt: 0, width: 1, height: 1, long: 0, still: false, paused: false, call: 0, at: { x: 0.5, y: 0.5 }, goal: null, near: 0, held: false, scroll: 0, drift: 0, marks: {},
    /** Where the top of a marked piece is now, in heights of the screen. With `true`, exactly where the page has it. */
    where(name, exact) { const mark = state.marks[name]; return mark ? (mark.top - (exact ? state.scroll : state.drift)) / state.height : 9; },
    through(name, from, to, exact) {
      const share = clamp((from - state.where(name, exact)) / (from - to));
      return state.still ? Math.round(share) : share;
    },
    /** How far up a piece that was stuck to the screen has gone, in CSS pixels, once the page takes it away. */
    lift(name) { const mark = state.marks[name]; return mark ? Math.max(state.scroll + state.height - mark.top - mark.height, 0) : 0; },
    /** Where the page ends, in CSS pixels from the top of the picture, that stays where it is while the next thing comes up over it. */
    foot() { return state.long - state.scroll; },
  };
  let goal = null;
  let calling = false;
  let fresh = true;

  const read = () => {
    state.width = stage.clientWidth;
    state.height = stage.clientHeight || 1;
    state.long = root.offsetHeight;
    const { top } = root.getBoundingClientRect();
    state.marks = Object.fromEntries([...root.querySelectorAll('[data-mark]')].map((element) => {
      const box = element.getBoundingClientRect();
      return [element.dataset.mark, { top: box.top - top, left: box.left, width: box.width, height: box.height, element }];
    }));
    measure?.(state);
  };
  const clock = createClock(stage, (time, dt) => {
    const ease = dt ? 1 - Math.exp(-dt * 6) : 0;
    const wanted = state.still ? null : goal;
    state.time = time;
    state.dt = dt;
    state.goal = wanted;
    // The first time the pointer comes in, the light is already where it is: it does not fly across the screen.
    if (wanted && state.near < 0.02) state.at = { ...wanted };
    else if (wanted) state.at = { x: lerp(state.at.x, wanted.x, ease), y: lerp(state.at.y, wanted.y, ease) };
    state.near = lerp(state.near, wanted ? 1 : 0, ease * 0.6);
    state.call = lerp(state.call, calling && !state.still ? 1 : 0, ease * 0.8);
    // A jump (an anchor, a page that comes back where it was) is not a journey: the picture is already there.
    const far = Math.abs(state.scroll - state.drift) > state.height * 1.6;
    state.drift = state.still || !dt || fresh || far ? state.scroll : lerp(state.drift, state.scroll, 1 - Math.exp(-dt * 9));
    fresh = false;
    frame(state);
  });

  const onScroll = () => { state.scroll = -root.getBoundingClientRect().top; clock.nudge(); };
  const where = (event) => {
    const box = stage.getBoundingClientRect();
    return { x: clamp((event.clientX - box.left) / state.width), y: clamp((event.clientY - box.top) / state.height) };
  };
  // A mouse only has to pass by. A finger has to be down, and moving sideways: up and down it scrolls the page.
  const onMove = (event) => { if (event.pointerType !== 'touch' || state.held) { goal = where(event); clock.nudge(); } };
  const onLeave = () => { goal = null; state.held = false; clock.nudge(); };
  const onPress = (event) => {
    if (event.target.closest('a, button, input, [role="slider"]')) return;
    state.held = true;
    goal = where(event);
    onDown?.(goal, state);
    clock.nudge();
  };
  const onRelease = (event) => { state.held = false; if (event.pointerType === 'touch') goal = null; clock.nudge(); };
  const listeners = [['pointermove', onMove], ['pointerleave', onLeave], ['pointerdown', onPress], ['pointerup', onRelease], ['pointercancel', onRelease]];
  listeners.forEach(([name, call]) => root.addEventListener(name, call));
  window.addEventListener('scroll', onScroll, { passive: true });
  const size = new ResizeObserver(() => { read(); onScroll(); });
  size.observe(stage);
  size.observe(root);
  read();
  onScroll();

  return {
    state,
    nudge: clock.nudge,
    /** The words changed without anything changing size: another language, for one. */
    remeasure() { read(); clock.nudge(); },
    setMotion({ reduced, paused }) { state.still = reduced; state.paused = paused; clock.setMoving(!reduced && !paused); },
    setCall(value) { calling = value; clock.nudge(); },
    destroy() {
      size.disconnect();
      clock.destroy();
      window.removeEventListener('scroll', onScroll);
      listeners.forEach(([name, call]) => root.removeEventListener(name, call));
    },
  };
}
