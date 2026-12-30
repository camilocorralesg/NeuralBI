import { clamp, easeInOut, lerp, smooth } from '../../../base/clock';
import { both, spinOf, turned } from '../../blocks';
import { add } from '../../hand/skeleton';
import { SMALL } from '../../symbol';
import { COUNT, GRIPS, HELD as WIDE, PANEL, panelCell, RISES, SEAT } from '../../work/plan';
import { ORDER } from '../phases';
import { STEP } from '../rest';
import { untangled } from '../untangled';

/**
 * «Plano, obra y luz»: the same symbol three times, one to a phase. The three begin as a plan on the floor. The robot reads the
 * first one, stands up the second piece by piece, and the person stands up the third at once, lit. Everything here says how it
 * goes at any moment, without drawing it.
 */

const [ROWS, columns] = [SMALL.length, SMALL[0].length];
/** Every place of the small symbol: across from its middle and back from the line it stands on, in blocks. */
const SPOTS = SMALL.flatMap((row, r) => [...row].map((piece, c) => (piece === '.' ? null : { x: c - (columns - 1) / 2, y: r - ROWS + 0.5, piece: Number(piece) }))).filter(Boolean);
/** The ones that are left over are the base the third one stands on, a single row. */
const LEFT = COUNT - SPOTS.length * 3;
const SEATS = [
  ...[0, 1, 2].flatMap((part) => SPOTS.map((spot) => ({ part, ...spot }))),
  ...Array.from({ length: LEFT }, (_, i) => ({ part: 2, base: true, piece: -1, x: i - (LEFT - 1) / 2, y: 0.5 })),
];

/** The panel broken in three from its head to its foot, by a line that goes a little to one side and to the other: this far in each row, in blocks. */
const CRACK = [0.2, 0.9, 1.1, 0.4, -0.5, -0.9, -0.3, 0.6, 1.2, 0.8, 0.1, -0.7, -1.1, -0.4, 0.3];
/**
 * The place each block of the panel goes to: the ones of a third all go to the same symbol, and none of them crosses another. The
 * few that the panel has no room for wait inside its foot, on the side of the last one, and are the first of its base.
 */
export const BROKEN = (() => {
  const from = SEAT.map((seat) => { const left = seat - PANEL[0] * PANEL[1]; const [c, r] = left < 0 ? panelCell(seat) : [PANEL[0] - 1 - left, PANEL[1]]; return { c, r, key: left < 0 ? c + CRACK[r] : 99 }; });
  const order = from.map((_, i) => i).sort((a, b) => from[a].key - from[b].key || from[a].r - from[b].r);
  const places = [];
  [0, 1, 2].forEach((part) => {
    const seats = SEATS.filter((seat) => seat.part === part);
    const own = order.splice(0, seats.length);
    const middle = own.reduce((sum, i) => sum + from[i].c, 0) / own.length;
    untangled(own.map((i) => [from[i].c - middle, from[i].r - PANEL[1] / 2, 0]), seats.map(({ x, y }) => [x, y + ROWS / 2, 0])).forEach((seat, k) => { places[own[k]] = seats[seat]; });
  });
  return places;
})();

/** Each piece is held by two blocks of its top, one finger to a side: here is the middle of them. Of four, the thumb comes to the first two from outside. */
export const KEYS = Array.from({ length: 5 }, (_, piece) => {
  const own = SPOTS.filter((spot) => spot.piece === piece);
  const top = Math.min(...own.map(({ y }) => y));
  const [a, b] = own.filter(({ y }) => y === top);
  return [(a.x + b.x) / 2, top];
});
/** The person lifts all of it by the one on the right of its top. */
export const CROWN = SPOTS.filter(({ y }) => y === Math.min(...SPOTS.map((spot) => spot.y))).sort((a, b) => b.x - a.x)[0];

/* ---------- 1. The robot reads the plan ---------- */

/** From left to right, one tap to a piece. */
const READS = [1, 0, 4, 3, 2];
const [BEGINS, TAP] = [0.4, 0.46];
export const tapAt = (n) => BEGINS + n * TAP;
export const READ = tapAt(5) + 0.1;
/** A piece's own middle: the block of it that is nearest to it. */
const HEARTS = Array.from({ length: 5 }, (_, piece) => {
  const own = SPOTS.filter((spot) => spot.piece === piece);
  const [x, y] = ['x', 'y'].map((k) => own.reduce((sum, spot) => sum + spot[k], 0) / own.length);
  return own.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
});
/** Where its finger is: over which place of the plan and how high, in blocks. */
export function fingerAt(t) {
  const since = clamp((t - BEGINS) / TAP, 0, 4);
  const n = Math.min(Math.floor(since), 3);
  const go = easeInOut(clamp((since - n - 0.2) / 0.8));
  const [a, b] = [HEARTS[READS[n]], HEARTS[READS[n + 1]]];
  return { at: [lerp(a.x, b.x, go), lerp(a.y, b.y, go)], high: Math.sin(go * Math.PI) * 1.8 + (1 - smooth(BEGINS - 0.35, BEGINS, t)) * 3 + smooth(READ - 0.3, READ + 0.3, t) * 3 };
}
/** How lit a place of the plan is: the light goes over a piece from where the finger touches it. */
export function readAt({ x, y, piece }, t) {
  const heart = HEARTS[piece];
  const age = t - tapAt(READS.indexOf(piece)) - Math.hypot(x - heart.x, y - heart.y) * 0.05;
  if (age < 0) return 0;
  return heart.x === x && heart.y === y ? 0.96 : 0.24 + 0.7 * Math.exp(-age * 2.4) * smooth(0, 0.06, age);
}

/* ---------- 2. It stands up another one, piece by piece ---------- */

const EACH = 1;
export const BUILT = 0.2 + 5 * EACH;
/** How far up it holds the last one, that is still in its fingers when everything rests. */
const HELD = 0.62;
export const beginsAt = (n) => 0.2 + n * EACH;
export const raisedAt = (piece, t) => { const n = ORDER.indexOf(piece); return easeInOut(clamp((t - beginsAt(n) - 0.42 * EACH) / (0.5 * EACH))) * (n < 4 ? 1 : HELD); };
/** How far a piece has come up out of the plan, to the fingers that are getting to it. */
export const comesAt = (piece, t) => smooth(0.14, 0.4, (t - beginsAt(ORDER.indexOf(piece))) / EACH);
/** How far over the floor its fingers have a piece, in blocks: they never get down to the ones that lie around it, and they put it on the floor as it stands. */
export const airOf = (share) => RISES * (1 - easeInOut(clamp((share - 0.4) / 0.6)));
/** Which piece it is with, how far it has got to it, how far over its way it goes (first up and only then across, clear of the piece it has just let go) and how closed its fingers are. */
export function raisingAt(t) {
  const since = clamp(t - 0.2, 0, 5 * EACH - 0.001);
  const n = Math.floor(since / EACH);
  const u = since / EACH - n;
  const way = clamp(u / 0.36);
  return { n, goes: smooth(0.14, 0.86, way), over: smooth(0, 0.32, way) - smooth(0.68, 1, way), grip: smooth(0.28, 0.41, u) - (n < 4 ? smooth(0.92, 0.99, u) : 0) };
}

/* ---------- 3. The person stands up the last one, all at once ---------- */

export const [COMES, TOUCH, STANDS, WORKS] = [0.6, 0.7, 1.75, 3.1];
export const liftedAt = (t) => easeInOut(clamp((t - TOUCH - 0.05) / (STANDS - TOUCH)));

/* ---------- Where everything is ---------- */

/**
 * A place of a symbol that turns up around the line it stands on: `share` is how far up it is, from the plan (0) to standing (1).
 * `off` is how far over its face, in blocks, `round` how much it is turned on itself and `on` how far over the floor all of it is.
 */
export function hinged({ at, spin, cell }, [x, y], share, { off = 0.5, round = 0, on = 0 } = {}) {
  const floor = both(spinOf(0, 0, round), spin);
  const own = both(spinOf((-share * Math.PI) / 2, 0, 0), floor);
  const base = turned(spin, [0, 0, on * STEP * cell]);
  return { at: add(add(at, base), turned(own, [x * cell * STEP, y * cell * STEP, off * cell])), spin: own };
}
/** Where the robot has a piece, however far up it is: always by the upper half of its two blocks, which lying down is the one over the floor. */
export const heldAt = (ground, piece, share) => hinged(ground, [KEYS[piece][0], KEYS[piece][1] - GRIPS * share], share, { off: 0.5 + GRIPS * (1 - share), on: airOf(share) }).at;
/** The edge by which the person lifts it: the far side of that block. */
export const EDGE = [CROWN.x, CROWN.y - 0.58];

/**
 * Where it takes place, in CSS pixels: the three side by side over their words (`columns`, the middle of each one), or, where only
 * one can be told at a time (`alone`), in a row wider than the screen that goes by. On a low screen that one is `beside` its words,
 * and the row is a column that goes up with the page: across, it would go over them. The words begin at `under`.
 */
export function arranged({ width, height, hand }, { under, columns: middles, wide: room, alone }) {
  const beside = alone && width > height;
  const foot = beside ? height * 0.84 : under - height * (alone ? 0.075 : 0.095);
  const cell = Math.min((room * (alone ? 0.7 : 0.8)) / (columns * STEP), (foot * (alone ? 0.56 : 0.57)) / (ROWS * STEP));
  const apart = beside ? height * 1.15 : alone ? Math.max(width, cell * 17) : 0;
  return { alone, beside, cell, apart, foot, middles: alone ? [0, 1, 2].map(() => width * (beside ? 0.75 : 0.5)) : middles, hand: Math.min(hand, cell / WIDE) };
}
