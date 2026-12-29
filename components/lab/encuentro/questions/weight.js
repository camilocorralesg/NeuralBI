import { clamp, lerp } from '../../base/clock';

const N = 4;
/** The step the weight is worked out at, in seconds, and the air between two discs, in pixels. */
const [STEP, AIR] = [1 / 240, 3];
/** How long they take to fall, in seconds. From then on they only go to their places. */
const FALLS = 1.7;
/** Those that come from the pictures of the results wait a little, taking their colour, and go one after another, in seconds. */
const [WAITS, APART] = [0.42, 0.09];
/** What a disc takes to come down, and then for what it says to be seen, in seconds: a text that falls is not read. */
const [COMES, SAYS] = [0.78, 0.35];
/** On a phone the pictures they leave are hardly seen any more, so they wait less; and they come from further up. */
const [SOONER, FURTHER] = [0.45, 0.3];
/** From how much on, of 1, a question has to do with what was written. */
const LIKE = 0.45;

/** How big the discs are in a place of `w` by `h`: at rest, open and small, beside the open one. On a phone the open one takes the width. */
export function sizesOf(w, h) {
  if (w < 760) return { tall: true, gap: 8, rest: Math.min((w - 8) / 4, 150), big: Math.min(w / 2, 250), low: Math.min((w - 16) / 6, 84) };
  const rest = Math.min((w - 36) / 8, h * 0.32);
  const big = Math.min(h / 2 - 2, rest * 1.76);
  return { tall: false, gap: 12, rest, big, low: Math.min((w - 2 * big - 36) / 6, rest * 0.7) };
}
/** Discs side by side in the middle of `w`: when they do not fit, the ones that have grown give back what is needed. */
function row(list, { w, gap, rest }) {
  const over = list.reduce((sum, r) => sum + r, 0) - (w - gap * (list.length - 1)) / 2;
  const grown = list.reduce((sum, r) => sum + Math.max(r - rest, 0), 0);
  const r = over > 0 && grown ? list.map((one) => one - Math.max(one - rest, 0) * Math.min(over / grown, 1)) : list;
  let x = w / 2 - r.reduce((sum, one) => sum + one, 0) - (gap * (list.length - 1)) / 2;
  return r.map((one) => { const place = { r: one, x: x + one }; x += one * 2 + gap; return place; });
}
/** Where each disc goes and how big it is: `open` is the one that is open, or -1, and `scores`, how much each one is like what was written. */
export function placesOf({ w, h, open, scores }) {
  const { tall, gap, rest, big, low } = sizesOf(w, h);
  // Small, with its short name, or as big as to have its question on it: in between there is room for neither.
  const like = (score) => (score < LIKE ? low : rest * lerp(0.96, tall ? 1.16 : 1.3, (score - LIKE) / (1 - LIKE)));
  const r = Array.from({ length: N }, (_, i) => (open === i ? big : open >= 0 ? low : scores ? like(scores[i]) : rest));
  if (!tall) return (open >= 0 ? row(r, { w, gap, rest: Infinity }) : row(r, { w, gap, rest })).map((one) => ({ ...one, y: h / 2 }));
  if (open >= 0) {
    let k = 0;
    return r.map((one, i) => (i === open ? { r: one, x: w / 2, y: one } : { r: one, x: w / 2 + (k++ - 1) * (low * 2 + gap), y: big * 2 + low + 10 }));
  }
  const rows = [r.slice(0, 2), r.slice(2)].map((two) => row(two, { w, gap, rest }));
  const [first, second] = rows.map((two) => Math.max(...two.map((one) => one.r)));
  return rows.flatMap((two, i) => two.map((one) => ({ ...one, y: h / 2 + (i ? first : -second) + (i ? 1 : -1) * (gap / 2) })));
}

/**
 * Four discs with weight. Each one goes to its place and grows to its size, and they push each other on the way. `paint(i, disc, sizes)` puts
 * one of them where it is. It only works while something moves.
 */
export function createWeight({ paint, still = false }) {
  let [w, h, open, scores, sizes, run, last, time, held, over] = [0, 0, -1, null, null, 0, 0, FALLS, null, -1];
  let [on, falls, landed] = [true, FALLS, null];
  const discs = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, wait: 0, from: 0, said: 1, to: { x: 0, y: 0, r: 0 } }));
  const show = () => discs.forEach((one, i) => paint(i, one, sizes));
  const settle = () => { discs.forEach((one) => Object.assign(one, one.to, { vx: 0, vy: 0, vr: 0, said: 1 })); show(); };

  function step(dt) {
    const falling = time < falls;
    discs.forEach((one, i) => {
      if (one.said < 1) one.said = clamp((time - one.from - COMES - (sizes.tall ? FURTHER : 0)) / SAYS);
      if (one.wait > 0) { one.wait -= dt; return; }
      const { to } = one;
      const more = over === i && open !== i && !held && !sizes.tall ? 6 : 0;
      one.vr += ((to.r + more - one.r) * 150 - one.vr * 17) * dt;
      one.r += one.vr * dt;
      if (held?.i === i) { one.vx = (held.x - one.x) / dt / 12; one.vy = (held.y - one.y) / dt / 12; } else if (falling) {
        one.vx += ((to.x - one.x) * 90 - one.vx * 12) * dt;
        one.vy += (one.y < to.y - 4 ? 2600 : (to.y - one.y) * 210 - one.vy * 9) * dt;
      } else {
        one.vx += ((to.x - one.x) * 120 - one.vx * 15) * dt;
        one.vy += ((to.y - one.y) * 120 - one.vy * 15) * dt;
      }
      one.x += one.vx * dt;
      one.y += one.vy * dt;
    });
    for (let turn = 0; turn < 3; turn += 1) {
      for (let i = 0; i < N; i += 1) {
        for (let k = i + 1; k < N; k += 1) {
          const [a, b] = [discs[i], discs[k]];
          const [dx, dy] = [b.x - a.x, b.y - a.y];
          const far = Math.hypot(dx, dy) || 1;
          const over2 = a.r + b.r + AIR - far;
          if (over2 <= 0 || a.wait > 0 || b.wait > 0) continue;
          const [ux, uy] = [dx / far, dy / far];
          // The lighter one gives way more, and the one that is held does not.
          const wa = held?.i === i ? 0 : held?.i === k ? 1 : b.r / (a.r + b.r);
          const wb = 1 - wa;
          a.x -= ux * over2 * wa; a.y -= uy * over2 * wa; b.x += ux * over2 * wb; b.y += uy * over2 * wb;
          const speed = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
          if (speed < 0) { a.vx += ux * speed * 0.6 * wa; a.vy += uy * speed * 0.6 * wa; b.vx -= ux * speed * 0.6 * wb; b.vy -= uy * speed * 0.6 * wb; }
        }
      }
    }
  }
  const rests = () => !held && time >= falls && discs.every(({ x, y, r, vx, vy, vr, to }) => Math.abs(vx) + Math.abs(vy) + Math.abs(vr) < 1.2 && Math.abs(x - to.x) + Math.abs(y - to.y) + Math.abs(r - to.r) < 8);
  const tick = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    time += dt;
    for (let left = dt; left > 1e-6; left -= STEP) step(Math.min(left, STEP));
    show();
    if (time >= falls) land();
    run = rests() ? 0 : requestAnimationFrame(tick);
  };
  /** They have come down, or do not have to any more. */
  const land = () => { const say = landed; landed = null; say?.(); };
  const wake = () => {
    if (!sizes) return;
    if (still) { settle(); return; }
    if (on && !run) { last = 0; run = requestAnimationFrame(tick); }
  };
  const aim = () => { placesOf({ w, h, open, scores }).forEach((to, i) => { discs[i].to = to; }); };

  return {
    /** The place has another size: they are there at once. */
    fit(width, height) { [w, h] = [width, height]; sizes = sizesOf(w, h); aim(); if (time >= falls || still) settle(); return sizes; },
    set(next, marks) { [open, scores] = [next, marks]; if (!sizes) return; aim(); wake(); },
    /**
     * They get to their places by their own weight, one after another: from over the section or, with `starts`, each one from there and as big as it is there.
     * Once they have come down, `then` is called.
     */
    fall(starts, then) {
      if (still || !sizes) return;
      [time, falls, landed] = [0, FALLS + (starts ? WAITS + APART * N : 0), then ?? null];
      discs.forEach((one, i) => {
        const wait = WAITS * (sizes.tall ? SOONER : 1) + APART * i;
        const from = starts ? { ...starts[i], wait, from: wait } : { x: one.to.x + [-26, 18, -12, 24][i], y: -one.to.r * 1.2 - (sizes.tall ? [420, 560, 60, 200][i] : i * 190 + 60), r: one.to.r, wait: 0, from: i * 0.1 };
        Object.assign(one, { vx: 0, vy: 0, vr: 0, said: 0 }, from);
      });
      show();
      wake();
    },
    hover(i) { over = i; wake(); },
    hold(i, x, y) { held = { i, x, y, from: [x - discs[i].x, y - discs[i].y] }; held.x = discs[i].x; held.y = discs[i].y; },
    drag(x, y) { if (!held) return false; held.x = x - held.from[0]; held.y = y - held.from[1]; wake(); return Math.hypot(held.x - discs[held.i].to.x, held.y - discs[held.i].to.y) > 7; },
    drop() { held = null; wake(); },
    pause(yes) { on = !yes; if (yes) { cancelAnimationFrame(run); run = 0; time = Math.max(time, falls); if (sizes) settle(); land(); } else wake(); },
    end() { cancelAnimationFrame(run); run = 0; on = false; land(); },
    get discs() { return discs; },
  };
}
/**
 * How much is seen, at a radius, of the question, of its short name and of the answer: from 0 to 1. The question stays on the disc that
 * grows while one writes, that never gets to half of the way, and gives its place to the answer after it.
 */
export function partsOf(r, { rest, big, low }) {
  const [open, small] = [clamp((r - rest) / (big - rest)), clamp((rest * 0.93 - r) / (rest * 0.93 - low))];
  return { open, question: Math.min(1 - clamp((open - 0.56) / 0.1), 1 - clamp(small * 3.2)), word: clamp(small * 2.4 - 1), answer: clamp((open - 0.66) / 0.28) };
}
