import { clamp, lerp } from '../../../../base/clock';

/** What the sixteen drawings share: how a thing gets from one place to another. */
export { clamp, lerp };
export const TAU = Math.PI * 2;
export const soft = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
export const quick = (v) => 1 - (1 - clamp(v)) ** 4;
export const both = (v) => { const x = clamp(v); return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2; };
/** It sets off at once and brakes softly: it gets there without going past, and nothing on the page bounces. */
export const brake = (v) => 1 - (1 - clamp(v)) ** 3;
/** How much of what goes from `a` to `b` is done at `t`. */
export const part = (t, a, b, how = soft) => how((t - a) / (b - a));
/** What is left, from 1 to 0, of something that happened at `at` and lasts `long`. */
export const left = (t, at, long = 0.5) => { const x = (t - at) / long; return x >= 0 && x < 1 ? 1 - x : 0; };
export const mod = (a, n) => ((a % n) + n) % n;
/** Each number has its own chance, always the same. */
export const dice = (n) => { let v = Math.imul(Math.floor(n) ^ 0x2c1b3c6d, 0x297a2d39); v ^= v >>> 15; v = Math.imul(v, 0x5bd1e995); v ^= v >>> 13; return (v >>> 0) / 4294967296; };
/** A part of the way each time, the same at any number of pictures a second. With no time gone by it is already there. */
export const near = (at, to, dt, rate = 10) => (dt ? at + (to - at) * (1 - Math.exp(-dt * rate)) : to);

/** Something with weight that goes after a place. What holds it back is just enough for it not to go past: it arrives, and that is all. */
export function spring(at = 0, stiff = 170) {
  const slow = 2 * Math.sqrt(stiff);
  let pace = 0;
  return {
    get at() { return at; },
    set(to) { at = to; pace = 0; },
    push(more) { pace += more; },
    go(to, dt) {
      if (!dt) { at = to; pace = 0; return at; }
      for (let rest = Math.min(dt, 0.1); rest > 1e-6; rest -= 1 / 240) {
        const h = Math.min(rest, 1 / 240);
        pace += ((to - at) * stiff - pace * slow) * h;
        at += pace * h;
      }
      return at;
    },
  };
}

/** A drawing that goes from one end to the other does so along the longer side of its place: `way(along, across)`. */
export const along = ({ w, h }) => {
  const stands = h > w * 1.05;
  return { stands, long: stands ? h : w, wide: stands ? w : h, way: stands ? (a, b) => [b, -a] : (a, b) => [a, b], of: stands ? ([x, y]) => [-y, x] : ([x, y]) => [x, y] };
};
