import { clamp } from '../../../base/clock';

/** How many blocks each field takes, and how long each one flies and each tile takes to open, in seconds. */
export const TILES = 54;
export const [FLIES, OPENS] = [0.78, 0.42];
const LATE = 0.72;
/** How the tiles of a field are laid out: more across where it is wider than tall. */
export const gridOf = (w, h) => (w > h ? [9, 6] : [6, 9]);
/** Where tile `n` is in a field, `[left, top, wide, tall]`. */
export function tileOf(n, [x, y, w, h]) {
  const [columns, rows] = gridOf(w, h);
  return [x + ((n % columns) * w) / columns, y + (Math.floor(n / columns) * h) / rows, w / columns, h / rows];
}
const chance = (n) => { let v = Math.imul(n ^ 0x51ab, 0x2c1b3c6d); v ^= v >>> 14; return ((Math.imul(v, 0x297a2d39) >>> 0) % 997) / 997; };
/** When the block of a tile leaves, in seconds: field after field, and in each one those of the top first. */
export const leavesAt = (field, n, stands) => clamp(field * 0.07 + (Math.floor(n / (stands ? 6 : 9)) / (stands ? 9 : 6)) * 0.3 + chance(field * 97 + n) * 0.28, 0, LATE);
/** When the last tile is open and the fields are whole. */
export const WHOLE = LATE + FLIES + OPENS;

/**
 * Where the blocks of the scene before and the fields meet. `at` is how far the first ones have got on their way to becoming the
 * second ones, in seconds: whoever brings the blocks moves it, and without anybody to bring them the fields are already there.
 * The picture of the fields says when it is `ready` to take them (`opens`), when it has been `seen` whole, and how to `tell` it
 * that something has moved. Who brings the blocks says how to `wake` it: if the page stands still and so does its picture, nobody
 * else would ask it to bring them once the fields are ready.
 */
export const createMeeting = () => ({
  at: WHOLE, ready: false, seen: false, tell: null, wake: null,
  opens() { if (this.ready) return; this.ready = true; this.wake?.(); },
});
