import { clamp, easeInOut, lerp } from '../../../base/clock';
import { turnTo } from '../../blocks';
import { unit } from '../../hand/skeleton';
import { panelCell, SEAT } from '../../work/plan';
import { FLIES, leavesAt, TILES, tileOf, WHOLE } from './meeting';

/** The row of fields is this high on the screen, in screens, when its blocks set off, and when they go back. */
const [COMES, LEAVES] = [0.74, 0.86];
/** Going back up it is undone sooner than it was done. */
const BACK = 1.9;
const FACING = [0, 0, 0, 1];
const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

/** The tile of each block, `[field, tile]`: from left to right as they were in the panel, so that few of them cross. Two are left over. */
function tilesOf(count) {
  const order = Array.from({ length: count }, (_, i) => { const [c, r] = SEAT[i] < 210 ? panelCell(SEAT[i]) : [99, i]; return { i, c, r }; }).sort((a, b) => a.c - b.c || a.r - b.r);
  const out = Array(count).fill(null);
  for (let f = 0; f < 4; f += 1) order.slice(f * TILES, (f + 1) * TILES).sort((a, b) => a.r - b.r || a.c - b.c).forEach(({ i }, n) => { if (n < TILES) out[i] = [f, n]; });
  return out;
}

/**
 * How the last scene in 3D becomes the four fields. Once the row is on the screen its blocks leave by themselves, land on the row
 * facing whoever looks, and each one opens into a tile of its field, that the picture of the fields paints (`meeting.at` says how
 * far it has got). It does not need the page to move, and going back up it is undone.
 */
export function createLanding(world, { takes }, meeting) {
  const TILE = tilesOf(SEAT.length);
  const row = world.root.querySelector('[data-mark="fields"]');
  let fields = [];
  let last = null;
  let frame = {};

  /** Whether the row has gone up off the screen: who came by an address further down never saw it, and the page covers all of this. */
  const past = ({ marks: { fields: mark }, scroll }) => Boolean(mark) && mark.top + mark.height < scroll;

  /** Moves the meeting on, once in each picture. */
  function step(state) {
    if (last === state.time && state.dt) return;
    last = state.time;
    const top = state.where('fields', true);
    const wanted = meeting.ready && top < (meeting.at > 0 ? LEAVES : COMES);
    // Who jumps to somewhere finds it as it ends, and so does who has stopped everything.
    const was = meeting.at;
    const jumps = state.still || state.paused || past(state) || Math.abs(state.scroll - state.drift) > state.height * 1.2;
    meeting.at = jumps ? (wanted ? WHOLE : 0) : clamp(was + (wanted ? state.dt : -state.dt * BACK), 0, WHOLE);
    if (meeting.at !== was) meeting.tell?.();
  }
  // Who had already got to the fields, by their address, goes on seeing them.
  if (!meeting.seen) meeting.at = 0;
  meeting.wake = world.nudge;

  const landing = {
    view: null,
    gone(state) { step(state); return meeting.at / WHOLE; },
    /** There is nothing left to see of the scene in 3D: the fields are over it. */
    hides: (state) => { step(state); return meeting.at >= WHOLE || past(state); },
    measure() { fields = [...row.querySelectorAll('[data-field]')].map((field) => [field.offsetLeft, field.offsetTop, field.offsetWidth, field.offsetHeight]); },
    words() {},
    set(state) {
      const mark = state.marks.fields;
      const [left, top] = [mark.left, mark.top - state.scroll];
      frame = { left, top, k: takes(state) };
      const [w, h] = [mark.width, mark.height];
      landing.view = {
        spin: FACING, cell: Math.min(...fields[0].slice(2)) / 9, lamp: unit([-0.32, -0.62, 0.72]), at: [left + w / 2, top + h / 2, 0], reach: Math.hypot(w, h) / 2,
        gloss: [left + w * 0.4, top + h * 0.2, 0], pool: [left + w / 2, top + h / 2, 0], far: Math.max(w, h), floor: { up: [0, -1, 0], at: [state.width / 2, state.height * 3, 0], fade: 40, much: 0 },
      };
    },
    block(i, before) {
      const was = before();
      const tile = TILE[i];
      if (!tile || !fields.length) return { ...was, seen: (was.seen ?? 1) * (1 - clamp(meeting.at / 0.35)) };
      const [f, n] = tile;
      const [x, y, w, h] = tileOf(n, fields[f]);
      const from = leavesAt(f, n, fields[f][3] >= fields[f][2]);
      const k = easeInOut(clamp((meeting.at - from) / FLIES));
      if (!k) return was;
      const size = Math.min(w, h) * 0.36;
      const to = [frame.left + x + w / 2, frame.top + y + h / 2, 0];
      const at = mixed(was.at, to, k);
      // In an arc, towards whoever looks.
      at[2] += Math.sin(k * Math.PI) * 260 * (0.4 + (was.luck ?? 0.5));
      at[1] -= Math.sin(k * Math.PI) * 70 * (was.luck ?? 0.5);
      const lands = clamp((meeting.at - from - FLIES) / 0.16);
      return { ...was, at, spin: turnTo(was.spin, FACING, k), size: lerp(was.size, size, k), lit: lerp(was.lit, 0.9, k), pale: lerp(was.pale ?? 0, 1, k), seen: lerp(was.seen ?? 1, 1, k) * (1 - lands), packed: 0, beside: 0, rise: 0, long: lerp(was.long ?? 0, 0, k), dark: lerp(was.dark ?? 0, 0, k) };
    },
    /** The hands stay behind: they go out from the top down. */
    hands(state, before) {
      const was = before?.();
      const k = clamp(meeting.at / 0.55);
      if (!was || k >= 1) return null;
      return { ...was, shine: { ...was.shine, heat: was.shine.heat * (1 - k) }, list: was.list.map((hand) => ({ ...hand, haze: [0, lerp(hand.haze[1], state.height * 1.15, easeInOut(k)), Math.PI * 1.5, state.height * 0.2] })) };
    },
  };
  return landing;
}
