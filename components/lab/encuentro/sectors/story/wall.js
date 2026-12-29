import { clamp, createClock, seeded, smooth } from '../../../base/clock';
import { COLOUR, faceOf, HIGH, INK, NOTHING, PICTURES, wallOf, WIDE } from './tiles';

/** How long a tile takes to turn, how long the wall asks before it opens by itself, how long it waits after somebody points at another one, and how long one industry stays covered, in seconds. */
export const WALL = { FLIP: 0.3, ASKS: 2.6, POINTED: 1.4, COVERED: 0.34, PICTURE: 0.3 };
/** How fast the tiles turn down the page, out of an industry and over one, in pixels a second. */
const [DOWN, OUT, OVER] = [980, 1500, 2300];
/** What of the section has to be on the screen for the tiles to begin, in screens, and how much of the wall for it to ask. */
const [SEEN, ENOUGH] = [0.94, 0.55];
/** How much of the wall has gone out by the top for it to open without waiting any more. */
const GONE = 0.16;
const INKS = ['#11140f', '#151913', '#1a1e17'];
const [LIGHT, SEAM] = ['#454d3e', '#090b08'];
const TONES = [...INKS, '#eceee6', '#6d7662', LIGHT];
/** The most turns a tile can have ahead of it. */
const AHEAD = 3;

/**
 * The wall of tiles between the integrations and the industries. The tiles turn from the seam down, the title is behind them as they go by, and
 * over the place of the products they stay: ink, with the four industries drawn in tiles. They turn under the pointer, the industry it is over
 * is lit, and the wall opens from it when it is chosen, or by itself. When somebody goes to another industry the tiles cover the products, show
 * the new one and open again. `joint` tells when it is day in the integrations; `onPoint(k)` is told which one is pointed at, `onHold(yes)`, whether the
 * products have to wait, and `onCovered()`, that nobody sees them and they can be changed. Null without a canvas.
 */
export function createWall({ section, canvas, stage, joint, onPoint, onHold, onCovered }) {
  const pen = canvas.getContext?.('2d');
  if (!pen) return null;
  let plan = null;
  let [now, faces, times, ahead, chance, tones, scale, gone] = [];
  let [t, phase, since, pointed, crest, picture, drawn] = [0, 'before', 0, 0, -1, 0, 0];
  let [first, still, paused] = [true, false, false];
  let [lit, own] = [0, '#f2c811'];
  let from = null;                                 // where the tiles turn from, in tiles, and since when
  let said = false;

  const closed = () => phase === 'before' || phase === 'comes' || phase === 'asks';
  function enter(next) {
    [phase, since] = [next, t];
    section.dataset.wall = next;
    onHold?.(next !== 'open' && next !== 'opens');
  }
  /** What a tile of the wall shows when nothing is turning: the four industries, or the one that is being gone to. */
  function want(x, y) {
    if (y < 0) return NOTHING;
    if (closed()) { for (let k = 0; k < 4; k += 1) { const [left, top] = plan.spots[k]; if (x >= left && x < left + WIDE && y >= top && y < top + HIGH) return faceOf(k, picture, x - left, y - top, k === lit); } return INK; }
    return faceOf(lit, picture, x - plan.middle[0], y - plan.middle[1], true);
  }
  const turn = (i, face, at) => {
    const n = Math.min(ahead[i], AHEAD - 1);
    faces[i * AHEAD + n] = face;
    times[i * AHEAD + n] = Math.max(at, n ? times[i * AHEAD + n - 1] + WALL.FLIP : at);
    ahead[i] = n + 1;
  };
  /** What a tile will show once it has done all its turns. */
  const last = (i) => (ahead[i] ? faces[i * AHEAD + ahead[i] - 1] : now[i]);
  const each = (call) => { for (let y = -plan.over; y < plan.rows; y += 1) for (let x = 0; x < plan.cols; x += 1) call((y + plan.over) * plan.cols + x, x, y); };
  const settle = () => { ahead.fill(0); each((i, x, y) => { now[i] = phase === 'asks' || phase === 'covers' || phase === 'covered' ? want(x, y) : NOTHING; }); };

  function measure() {
    const [width, top, high] = [section.clientWidth, stage.offsetTop, stage.offsetHeight];
    if (!width || !high) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    if (plan && plan.width === width && plan.top === top && plan.high === high && plan.density === density) return;
    const wall = wallOf({ width, high, stands: window.innerHeight > window.innerWidth });
    const over = Math.ceil(top / wall.tall);       // the rows between the seam and the wall
    plan = { ...wall, width, top, high, density, over };
    const count = wall.cols * (wall.rows + over);
    [now, faces, times, ahead] = [new Uint8Array(count), new Uint8Array(count * AHEAD), new Float64Array(count * AHEAD), new Uint8Array(count)];
    [tones, scale, gone] = [new Uint8Array(count), new Float32Array(count), new Uint8Array(count)];
    const dice = seeded(17);
    chance = Float32Array.from({ length: count }, dice);
    Object.assign(canvas.style, { height: `${top + high}px` });
    [canvas.width, canvas.height] = [Math.round(width * density), Math.round((top + high) * density)];
    // The names go under their drawings.
    section.style.setProperty('--under', `${((wall.spots[0][1] + HIGH + 1.3) * wall.tall).toFixed(1)}px`);
    if (phase === 'comes') enter('asks');
    if (phase === 'opens') enter('open');
    settle();
  }

  const middleOf = (k) => { const [x, y] = closed() ? plan.spots[k] : plan.middle; return [x + WIDE / 2, y + HIGH / 2]; };
  function open() {
    if (phase !== 'asks' && phase !== 'covered') return;
    from = middleOf(lit);
    // The colour goes in front, and behind it there is nothing: the product was there.
    each((i, x, y) => {
      if (y < 0) return;
      const at = t + (Math.hypot(x + 0.5 - from[0], y + 0.5 - from[1]) * plan.side) / OUT + chance[i] * 0.09;
      if (chance[i] > 0.45) turn(i, COLOUR, at);
      turn(i, NOTHING, at + 0.12);
    });
    enter('opens');
  }
  /** Over in one go: whoever is already further on, or does not want motion, finds the products. */
  function clear() { if (phase === 'open') return; if (phase === 'covers') onCovered?.(); enter('open'); say(); if (plan) settle(); }
  function say() {
    const yes = phase !== 'before' && (phase !== 'comes' || crest > plan.top);
    if (yes === said) return;
    said = yes;
    if (yes) section.dataset.said = ''; else delete section.dataset.said;
  }

  /** How much of the wall is on the screen, or of the screen is wall. */
  const seenOf = (y, screen) => (Math.min(y + plan.top + plan.high, screen) - Math.max(y + plan.top, 0)) / Math.min(plan.high, screen);

  function comes(dt, y, screen) {
    const before = crest;
    // Never further than what is seen: the wall comes with who looks. Once most of it is there, it is finished.
    const edge = seenOf(y, screen) < ENOUGH ? screen - y + plan.side * 2 : Infinity;
    crest = Math.max(before, Math.min(before + dt * DOWN * (1 + 2.4 * smooth(0.55, 0, y / screen)), edge));
    const mid = plan.cols / 2;
    let left = 0;
    each((i, x, row) => {
      if (gone[i]) return;
      const place = plan.top + row * plan.tall + Math.abs(x - mid) * plan.side * 0.16 + chance[i] * plan.side * 2.6;
      if (place > crest) { left += 1; return; }
      gone[i] = 1;
      if (row < 0) { if (chance[i] < 0.62) { turn(i, COLOUR, t); turn(i, NOTHING, t + WALL.FLIP); } } else { if (chance[i] > 0.5) turn(i, COLOUR, t); turn(i, want(x, row), t + 0.02); }
    });
    if (!left && !ahead.some(Boolean)) enter('asks');
  }

  /** The drawing that is lit goes through its pictures. */
  function moves() {
    if (t - drawn < WALL.PICTURE) return;
    [drawn, picture] = [t, (picture + 1) % PICTURES];
    const [left, top] = closed() ? plan.spots[lit] : plan.middle;
    for (let y = 0; y < HIGH; y += 1) for (let x = 0; x < WIDE; x += 1) { const i = (top + y + plan.over) * plan.cols + left + x; const face = want(left + x, top + y); if (last(i) !== face) turn(i, face, t); }
  }

  function keepTime(dt) {
    const box = section.getBoundingClientRect();
    const [y, screen] = [box.top, window.innerHeight];
    const lands = still || y + plan.top + plan.high < screen * 0.3 || (first && y < screen * 0.35) || (closed() && section.contains(document.activeElement));
    first = false;
    if (lands) { clear(); return; }
    if (paused) clear();
    if (paused || !dt) return;
    t += dt;
    if (phase === 'before' && (joint ? joint.day : true) && y < screen * SEEN) { crest = Math.max(-y, 0) - plan.side; gone.fill(0); enter('comes'); }
    if (phase === 'comes') comes(dt, y, screen);
    if (phase === 'asks') {
      moves();
      // Whoever goes on without choosing finds it open: under a closed wall there would be nothing.
      if (y + plan.top < -GONE * plan.high) open(); else if (seenOf(y, screen) < ENOUGH) since += dt; else if (t - since > WALL.ASKS && t - pointed > WALL.POINTED) open();
    }
    if (phase === 'covers' && !ahead.some(Boolean)) { enter('covered'); onCovered?.(); }
    if (phase === 'covered') { moves(); if (t - since > WALL.COVERED) open(); }
    if (phase === 'opens' && !ahead.some(Boolean)) enter('open');
    say();
  }

  function paint() {
    const { density, side, tall, cols, top, over } = plan;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    if (phase === 'before' || phase === 'open') return;
    each((i, x) => {
      while (ahead[i] && t >= times[i * AHEAD] + WALL.FLIP) { now[i] = faces[i * AHEAD]; for (let n = 1; n < ahead[i]; n += 1) { faces[i * AHEAD + n - 1] = faces[i * AHEAD + n]; times[i * AHEAD + n - 1] = times[i * AHEAD + n]; } ahead[i] -= 1; }
      let [face, open_] = [now[i], 1];
      let turning = false;
      if (ahead[i] && t > times[i * AHEAD]) {
        const p = clamp((t - times[i * AHEAD]) / WALL.FLIP);
        turning = true;
        if (p >= 0.5) face = faces[i * AHEAD];
        open_ = Math.abs(Math.cos(Math.PI * p));
      }
      scale[i] = face === NOTHING ? 0 : open_;
      tones[i] = face === INK ? (turning && open_ < 0.86 ? 5 : (x * 7 + Math.floor(chance[i] * 3)) % 3) : face === COLOUR ? 6 : face + 1;
    });
    const at = (v) => Math.round(v * density);
    // Behind the tiles that are between two faces of the wall it is dark: the page is not seen through it until it opens.
    pen.fillStyle = SEAM;
    for (let y = 0; y < plan.rows; y += 1) {
      let start = -1;
      for (let x = 0; x <= cols; x += 1) {
        const i = (y + over) * cols + x;
        const shut = x < cols && now[i] !== NOTHING && (!ahead[i] || faces[i * AHEAD] !== NOTHING || t <= times[i * AHEAD]);
        if (shut && start < 0) start = x;
        if (!shut && start >= 0) { pen.fillRect(at(start * side), at(top + y * tall), at(x * side) - at(start * side), at(top + (y + 1) * tall) - at(top + y * tall)); start = -1; }
      }
    }
    const gap = Math.max(1, Math.round(density));
    [...TONES, own].forEach((tone, n) => {
      pen.fillStyle = tone;
      each((i, x, y) => {
        if (!scale[i] || tones[i] !== n) return;
        const [left, up, right, down] = [at(x * side), at(top + y * tall), at((x + 1) * side) - gap, at(top + (y + 1) * tall) - gap];
        const high = (down - up) * scale[i];
        pen.fillRect(left, up + (down - up - high) / 2, right - left, high);
      });
    });
  }

  function frame(_, dt) {
    if (!plan) measure();
    if (!plan) return;
    keepTime(dt);
    paint();
  }

  const where = (event) => { const box = section.getBoundingClientRect(); return [(event.clientX - box.left) / plan.side, (event.clientY - box.top - plan.top) / plan.tall]; };
  const industryAt = ([x, y]) => Math.min(Math.floor(x / (plan.cols / plan.across)), plan.across - 1) + plan.across * Math.min(Math.floor(y / (plan.rows / plan.down)), plan.down - 1);
  function relight(next) {
    const was = lit;
    lit = next;
    [was, next].forEach((k) => { const [left, top] = plan.spots[k]; for (let y = 0; y < HIGH; y += 1) for (let x = 0; x < WIDE; x += 1) { const i = (top + y + plan.over) * plan.cols + left + x; const face = want(left + x, top + y); if (last(i) !== face) turn(i, face, t + x * 0.011); } });
  }
  function point(event) {
    if (phase !== 'asks' || !plan) return;
    const [x, y] = where(event);
    if (x < 0 || y < 0 || x >= plan.cols || y >= plan.rows) return;
    const k = industryAt([x, y]);
    if (k !== lit) { pointed = t; relight(k); onPoint?.(k); }
    // The tiles around it turn, and turn back.
    for (let b = Math.max(Math.floor(y) - 2, 0); b <= Math.min(y + 2, plan.rows - 1); b += 1) for (let a = Math.max(Math.floor(x) - 2, 0); a <= Math.min(x + 2, plan.cols - 1); a += 1) {
      const i = (b + plan.over) * plan.cols + a;
      const far = Math.hypot(a + 0.5 - x, b + 0.5 - y);
      if (far > 2.1 || ahead[i] || now[i] !== INK) continue;
      turn(i, COLOUR, t + far * 0.03);
      turn(i, INK, t + 0.5 + chance[i] * 0.3);
    }
  }
  stage.addEventListener('pointermove', point, { passive: true });
  stage.addEventListener('pointerdown', point, { passive: true });
  const clock = createClock(canvas, frame);
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { measure(); clock.nudge(); });
  [section, stage].forEach((one) => watch?.observe(one));
  const stop = joint?.hear(() => clock.nudge());
  enter('before');

  return {
    get phase() { return phase; },
    /** Nobody sees the products: they can be changed at once. */
    get closed() { return closed(); },
    /** The colour of the product that is shown. */
    show({ sector, colour }) { own = colour; if (plan && phase === 'asks' && sector !== lit) relight(sector); else if (closed()) lit = sector; clock.nudge(); },
    /** Opens from an industry. */
    choose(k) { if (phase !== 'asks') return; if (k !== lit) relight(k); open(); },
    /** Covers the products from `x`, in pixels, shows the industry that comes, and opens. False when there is nothing to cover them with. */
    cover(sector, x) {
      if (!plan || still || paused || !clock.live || closed()) return false;
      lit = sector;
      picture = 0;
      ahead.fill(0);
      enter('covers');
      each((i, column, row) => { if (row < 0) return; const at = t + Math.hypot((column + 0.5) * plan.side - x, row * plan.tall * 0.8) / OVER + chance[i] * 0.05; if (chance[i] > 0.6) turn(i, COLOUR, at); turn(i, want(column, row), at + 0.05); });
      clock.nudge();
      return true;
    },
    setMotion({ reduced, paused: stops }) { if (still === reduced && paused === stops) return; still = reduced; paused = stops; clock.setMoving(!reduced && !stops); },
    nudge: () => clock.nudge(),
    destroy() {
      clock.destroy();
      watch?.disconnect();
      stop?.();
      stage.removeEventListener('pointermove', point);
      stage.removeEventListener('pointerdown', point);
      delete section.dataset.wall;
      delete section.dataset.said;
    },
  };
}
