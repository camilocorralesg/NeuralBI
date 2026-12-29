import { clamp, lerp } from '../../../base/clock';

/** Numbers to a piece: its place and size, how it is turned and shaped, its colour, what it is cut by, and whether it is of the colour of the ground. */
export const STRIDE = 20;
/** The shapes there are. A disc, a ring, a line and a frame are all boxes with more or less round corners. */
export const KIND = { box: 0, triangle: 1, quarter: 2, arc: 3, arrow: 4, flower: 5, tick: 6, bite: 7, melt: 8 };
/** The most pieces a drawing can have, and the most of those that melt into one another. */
export const [MOST, MELTS] = [640, 28];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const [INK, PAPER] = ['#0c110d', '#fffef8'].map(rgb);

/**
 * The inks of a field, from its own colour: `ink` is what is told, `paper` what happens, `deep` what holds it, `track` what it goes along
 * and `pale` what shines. `ground` is the field itself, with its light: with it a shape can be cut out of another.
 */
export function inksOf(hex) {
  const own = rgb(hex);
  return { ink: [...INK, 0], paper: [...PAPER, 0], deep: [...mixed(own, INK, 0.6), 0], track: [...mixed(own, INK, 0.22), 0], pale: [...mixed(own, PAPER, 0.62), 0], own: [...own, 0], ground: [...own, 1] };
}

/**
 * What the drawings are made with. Each one speaks in its own units, with 0, 0 in the middle of its place, and says every one of its
 * pieces every time, always in the same order, though some may measure nothing: that is how a drawing can fly from one place to
 * another piece by piece. `data` is what the graphics card is given.
 */
export function createPen(most = MOST) {
  const data = new Float32Array(most * STRIDE);
  let inks = inksOf('#ffffff');
  let place = { x: 0, y: 0, u: 1 };
  let home = place;
  let cut = [0, 0, 1e5, 1e5, 0];
  let least = 1;
  let count = 0;

  function put(kind, x, y, hw, hh, { turn = 0, r = 0, hollow = 0, extra = 0, tone = 'ink', alpha = 1 } = {}) {
    if (count >= most) throw new Error('A drawing has more pieces than there is room for');
    const o = count * STRIDE;
    const { u } = place;
    const [red, green, blue, ground] = typeof tone === 'string' ? inks[tone] : tone;
    const seen = alpha > 0 && hw > 0 && hh > 0;
    data[o] = place.x + x * u; data[o + 1] = place.y + y * u;
    data[o + 2] = seen ? hw * u : 0; data[o + 3] = seen ? hh * u : 0;
    data[o + 4] = turn; data[o + 5] = kind; data[o + 6] = r * u; data[o + 7] = hollow ? Math.max(hollow * u, least) : 0;
    data[o + 8] = red; data[o + 9] = green; data[o + 10] = blue; data[o + 11] = clamp(alpha);
    data[o + 12] = cut[0]; data[o + 13] = cut[1]; data[o + 14] = cut[2]; data[o + 15] = cut[3]; data[o + 16] = cut[4];
    data[o + 17] = ground; data[o + 18] = extra; data[o + 19] = 0;
    count += 1;
  }

  const pen = {
    data,
    get count() { return count; },
    /** `at` is the middle of its place and `u` how much its unit measures, in CSS pixels; no line is thinner than `thin`, and nothing is seen out of `frame` (its middle, half its size and how round it is). */
    begin(at, u, tones, { thin = 1.25, frame } = {}) { home = { x: at[0], y: at[1], u }; place = home; inks = tones; least = thin; count = 0; cut = frame ?? [0, 0, 1e5, 1e5, 0]; },
    /** Speaks from another place and at another size until it is told to go `home`. */
    from(x, y, k = 1) { place = { x: home.x + x * home.u, y: home.y + y * home.u, u: home.u * k }; },
    home() { place = home; },
    /** From ink to paper through the colour of the field, as what is lit: straight from one to the other there would be greys. */
    heat(t) { return t < 0.5 ? pen.mix('ink', 'own', t * 2) : pen.mix('own', 'paper', t * 2 - 1); },
    mix(a, b, t) { const k = clamp(t); return k <= 0 ? inks[a] : k >= 1 ? inks[b] : mixed(inks[a], inks[b], k); },

    disc(x, y, r, tone, alpha) { put(KIND.box, x, y, r, r, { r, tone, alpha }); },
    ring(x, y, r, weight, tone, alpha) { put(KIND.box, x, y, weight > 0 ? r + weight / 2 : 0, r + weight / 2, { r: r + weight / 2, hollow: weight, tone, alpha }); },
    box(x, y, w, h, r, tone, alpha, turn) { put(KIND.box, x, y, w / 2, h / 2, { r: Math.min(r, w / 2, h / 2), tone, alpha, turn }); },
    frame(x, y, w, h, r, weight, tone, alpha, turn) { put(KIND.box, x, y, weight > 0 ? w / 2 : 0, h / 2, { r: Math.min(r, w / 2, h / 2), hollow: weight, tone, alpha, turn }); },
    line(x1, y1, x2, y2, weight, tone, alpha = 1) {
      const wide = weight > 0 ? Math.max(weight, least / place.u) : 0;
      const [dx, dy] = [x2 - x1, y2 - y1];
      put(KIND.box, (x1 + x2) / 2, (y1 + y2) / 2, wide ? Math.hypot(dx, dy) / 2 + wide / 2 : 0, wide / 2, { r: wide / 2, turn: Math.atan2(dy, dx), tone, alpha });
    },
    /** Its corners are `r` from its middle, and one of them looks up. */
    triangle(x, y, r, tone, alpha, turn = 0) { put(KIND.triangle, x, y, r, r, { r: r * 0.22, turn, tone, alpha }); },
    /** A quarter of a disc that fills its square; its corner is the one at the top left until it is turned. */
    quarter(x, y, size, turn, tone, alpha) { put(KIND.quarter, x, y, size / 2, size / 2, { turn, tone, alpha }); },
    /** A piece of a ring, `open` to each side of where it looks. */
    arc(x, y, r, weight, looks, open, tone, alpha) { put(KIND.arc, x, y, open > 0.002 && weight > 0 ? r + weight / 2 : 0, r + weight / 2, { turn: looks, hollow: weight, extra: open, tone, alpha }); },
    arrow(x, y, size, tone, alpha) { put(KIND.arrow, x, y, size, size, { r: size * 0.09, tone, alpha }); },
    flower(x, y, r, tone, alpha, turn = 0) { put(KIND.flower, x, y, r, r, { turn, tone, alpha }); },
    tick(x, y, size, weight, tone, alpha) { put(KIND.tick, x, y, weight > 0 ? size : 0, size, { hollow: weight, tone, alpha }); },
    /** A square without the corner at its top left, that something round has taken. */
    bite(x, y, size, r, bitten, tone, alpha, turn) { put(KIND.bite, x, y, size / 2, size / 2, { r, extra: bitten * place.u, tone, alpha, turn }); },
    /** A drop: the ones that are said one after another melt into each other, and all of them are of the first one's colour. */
    melt(x, y, r, tone = 'ink', soft = 4) { put(KIND.melt, x, y, r, r, { r, extra: soft * place.u, tone }); },
    /** Pieces that are not there this time. */
    none(many, kind = KIND.box) { for (let i = 0; i < many; i += 1) put(kind, 0, 0, 0, 0); },
    /** Any of the shapes that stand for different things, all of them as big to the eye. */
    shape(which, x, y, r, tone, alpha = 1, turn = 0) {
      const name = SHAPES[which % SHAPES.length];
      if (name === 'disc') put(KIND.box, x, y, r, r, { r, turn, tone, alpha });
      else if (name === 'square') put(KIND.box, x, y, r * 0.9, r * 0.9, { r: r * 0.24, turn, tone, alpha });
      else if (name === 'triangle') pen.triangle(x, y + r * 0.16, r * 1.24, tone, alpha, turn);
      else if (name === 'flower') pen.flower(x, y, r * 1.08, tone, alpha, turn);
      else if (name === 'diamond') put(KIND.box, x, y, r * 0.84, r * 0.84, { r: r * 0.2, turn: turn + Math.PI / 4, tone, alpha });
      else pen.quarter(x, y, r * 1.8, turn, tone, alpha);
    },
  };
  return pen;
}
export const SHAPES = ['disc', 'square', 'triangle', 'flower', 'diamond', 'quarter'];

/** A piece on its way from how it was to how it is: of another shape, it goes away and comes back as the new one. */
export function between(from, to, at, k, out, o) {
  if (k >= 1) { for (let n = 0; n < STRIDE; n += 1) out[o + n] = to[at + n]; return; }
  const same = from[at + 5] === to[at + 5];
  for (let n = 0; n < STRIDE; n += 1) out[o + n] = lerp(from[at + n], to[at + n], k);
  if (same) return;
  const size = Math.abs(1 - 2 * k);
  const kept = k < 0.5 ? from : to;
  for (const n of [4, 5, 6, 7, 18]) out[o + n] = kept[at + n];
  out[o + 2] = kept[at + 2] * size; out[o + 3] = kept[at + 3] * size;
}
