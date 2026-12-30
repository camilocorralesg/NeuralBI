import { clamp, createClock, lerp, smooth } from '../../../base/clock';
import { PIECES } from '../../../base/mark';
import { createPen, inksOf } from '../../services/fields/pen';
import { brake, both, dice, near, spring } from '../../services/fields/scenes/move';
import { blocks } from '../../symbol';
import { put } from '../../paper/sheet';
import { SYSTEMS } from '../channel/flow';
import { lay, outsOf, read } from '../channel/layout';
import { createChannelPaint } from '../channel/paint';
import { CHANNEL } from '../channel/shaders';
import { DRAWINGS } from './drawings';
import { linesOf, ported, sharesOf } from './lines';
import { LOOK, mixedTone, SYSTEM_TONES, VOLT } from './looks';
import { done, step, storyOf } from './story';
import { BACK, BEST, LONG, RETURNS, STAGES, TURN } from './turn';
import { rgb } from './ways/ground';

/** The section is this high on the screen, in screens, when it is all undone; and the symbol, for the data to go. */
const [LEAVES, SEEN] = [0.94, 0.88];
/** How much faster it all goes, besides, for who is already leaving. */
const HURRY = 2.8;
/** Half of how wide a line is before anything goes along it. */
const LINE = 1;
/** Pixels in a second, and between one datum and the next one of the same system. */
const [PACE, APART] = [96, 92];
/** The corners of a system, that is pressed; of what is made, that is read; and of the device between them. */
const CORNER = { system: 16, end: 6, device: 24 };
const ink = (hex) => [...rgb(hex), 0];
const [DRY, INK, BRAND, WARM, HOT, EMERALD, WHITE, SILVER] = ['#e9ece2', '#0c110d', VOLT.own, '#e2ff8c', '#fbffe6', '#12915a', '#ffffff', '#d6dcd6'].map(ink);
const mixInk = (a, b, k) => { const t = clamp(k); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 0]; };
const FULL = { uWaves: new Float32Array(12) };

const ROWS = 24;
/** Each of the 218 blocks carries its exact position AND whether its branch of the NeuralBI brand mark is Electric Volt (`true`) or Pure White (`false`). */
const CELLS = (() => {
  const { pieces, columns } = blocks(ROWS);
  return pieces.flatMap((row, r) => row.map((piece, c) => (piece >= 0
    ? [(c - columns / 2 + 0.5) / ROWS, (r - ROWS / 2 + 0.5) / ROWS, Boolean(PIECES[piece]?.volt)]
    : null))).filter(Boolean);
})();

/**
 * The integrations with one colour at a time: six systems, the channel they share and what is made with them, told one system after
 * another. `way` is how the page gets from the black to the ground of the section (`ways/horizon.js`). `spill` is how
 * the row of fields above is, and `joint` tells the section below when it is day here. `onTell(i)` is told that it is the turn of another system, and `said()` gives back the words and the logos of the drawings.
 */
export function createCalm({ panel, host, way, spill, joint, said: words, onTell, onShow }) {
  const paint = createChannelPaint(host, { mouth: CHANNEL.mouth, band: CHANNEL.band, ground: way.program }, 0.3);
  if (!paint) return null;
  const pen = createPen();
  const tones = inksOf(VOLT.own);
  const inks = SYSTEM_TONES.map(({ own }) => ink(own));
  const sheets = [...panel.querySelectorAll('[data-art] > svg')];
  const story = storyOf(way);
  const after = panel.nextElementSibling;
  const shares = Array.from({ length: SYSTEMS }, () => spring(1 / SYSTEMS, 110));
  const lit = Array.from({ length: SYSTEMS }, () => 0);
  const bumps = Array.from({ length: SYSTEMS }, () => spring(0, 210));
  const look = LOOK;
  const wire = { own: look.line, deep: look.line, pale: look.line };
  let plan = null;
  let at = 0;                      // how far the way in has got
  let sight = [0, 0];              // what of the section is on the screen as it begins
  let below = 0;                   // how much of what comes after it is on the screen while it is still night there
  let from = [];                   // the middle of each field of the row, over the section
  let [told, was, n, t] = [0, 0, 0, 0];
  let before = 0;                  // the second in which the one before was left
  let [held, shows] = [-1, 0];     // where there is room for one of the three drawings: the one somebody chose, and the one that is seen
  let since = -9;                  // when it was told, for its colour to go all the way
  let flow = 0;
  let still = false;
  let paused = false;
  let first = true;
  let top = null;
  let pointer = { x: 0, y: 0, on: false };
  let shown = {};
  let now = 0;

  function measure() {
    const next = read(panel);
    const foot = spill?.bottom?.();
    const over = Math.round(clamp(foot === undefined || foot === null ? 0 : panel.getBoundingClientRect().top - foot, 0, 180));
    if (!plan || plan.w !== next.w || plan.h !== next.h || plan.over !== over || plan.below !== below) { host.style.top = `${-over}px`; host.style.bottom = `${-below}px`; paint.size(next.w, next.h + over + below); }
    plan = lay({ ...next, over, below, gap: over, round: 0 });
    plan.out = clamp(plan.wide * 0.1, 11, 26);
    layOut();
    sheets.forEach((svg, k) => { const [, , w, h] = plan.arts[k]; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); });
    from = middles();
    plan.stage = stage();
  }
  /** Where there is room for only one drawing at a time, each has its part of the turn; and where there is not, they go at once. */
  const stage = () => plan.arts.length > 1 && plan.arts[0][2] > 0 && plan.arts.every(([x, y]) => x === plan.arts[0][0] && y === plan.arts[0][1]);
  const secondOf = (k, second = t) => (still ? BEST : plan.stage ? second - STAGES[k][0] : second);
  const turn = () => (plan.stage ? LONG : TURN);
  /** How far what was saved in the app, or approved, is on its way back: from 0 to 1. */
  const returns = (k) => (plan.stage && shows !== k + 1 ? -1 : (secondOf(k + 1) - BACK[k]) / RETURNS);
  function layOut() {
    const port = ported(plan);
    plan.lanes = linesOf(port, shares.map((one) => one.at));
    plan.outs = outsOf(port);
  }
  /** Where some fields are over others they share what there is under them. */
  function middles() {
    const boxes = (spill?.fields ?? []).map((field) => field.box);
    if (boxes.length < 4) return [0, 1, 2, 3].map((i) => ((i + 0.5) * plan.w) / 4);
    return boxes.map(([x, , w], i) => {
      const column = boxes.map(([one], k) => (Math.abs(one - x) < 2 ? k : -1)).filter((k) => k >= 0);
      const each = w / column.length;
      return 12 + x + each * (column.indexOf(i) + 0.5);
    });
  }

  function laneHalf(i, s) {
    const { long, half } = plan.lanes[i];
    if (at >= story.WHOLE) return half;
    const front = lerp(-80, long + 140, clamp(done(at, story.FLOWS, i * 0.035, (v) => v)));
    return lerp(LINE, half, smooth(0, 1, (front - s) / 120));
  }
  function outHalf(k, s) {
    if (at >= story.WHOLE) return plan.out;
    const front = lerp(-60, plan.outs[k].long + 120, clamp(done(at, story.OPENS, 0, (v) => v)));
    return lerp(LINE, plan.out, smooth(0, 1, (front - s) / 90));
  }

  /** What is said in the page follows the story. */
  function say(next) {
    Object.entries(next).forEach(([name, value]) => {
      if (shown[name] === value) return;
      if (value) panel.dataset[name] = ''; else delete panel.dataset[name];
    });
    shown = next;
    joint?.set({ day: Boolean(next.day) });
  }

  function keepTime(dt) {
    const { top: y, height } = panel.getBoundingClientRect();
    const screen = window.innerHeight;
    // Who gets here all at once has it finished, and so does who comes with the keyboard; who sees it begin to come sees how it is made.
    const lands = (first && y < screen * 0.4) || y + height < 0 || (at < story.WHOLE && panel.querySelector(':focus-visible') !== null);
    const wanted = still || lands || (at > 0 ? y < screen * LEAVES : y < screen * way.begins && (spill?.whole ?? true));
    const jumps = still || paused || lands || (top !== null && Math.abs(y - top) > screen * 1.2);
    top = y;
    first = first && !lands && !(spill?.whole ?? true);
    // The night goes on under the section, and there the day comes with the same light.
    const deep = at >= way.takes || !after ? 0 : Math.ceil(clamp((screen - y - height) / screen) * 4) * Math.ceil(screen / 4);
    if (deep > below || (!deep && below)) { below = deep; measure(); }
    if (at <= 0) { sight = [clamp(-y, -plan.over, plan.h), clamp(screen - y, 0, plan.h + below)]; from = middles(); }
    const foot = y + height < screen * 1.02;
    // Who goes by fast sees it go by fast: what comes after must never be lit before this.
    const hurry = 1 + HURRY * smooth(0.15, -0.6, y / screen);
    at = step(at, dt * hurry, { wanted, jumps, whole: story.WHOLE, waits: [[story.GATE[0], foot || y + plan.sun[1] < screen * SEEN]] });
  }

  /** One system after another; the one that somebody is on is told again and again. */
  function takeTurns(dt) {
    if (still) { t = BEST; return; }
    if (at < story.FLOWS[0]) { t = 0; return; }
    t += dt;
    if (plan.stage && held >= 0) { const [begins, long] = STAGES[held]; if (t >= begins + long) turnTo(told); return; }
    if (plan.stage) show(Math.max(STAGES.findLastIndex(([begins]) => t >= begins), 0));
    if (t < turn() || at < story.WHOLE) return;
    if (pointer.on || panel.contains(document.activeElement)) turnTo(told); else onTell?.((told + 1) % SYSTEMS);
  }
  function show(k) { if (k !== shows) { shows = k; onShow?.(k); } }
  function turnTo(i) { before = t; was = told; told = i; n += 1; t = plan.stage && held >= 0 ? STAGES[held][0] : 0; if (was !== told) since = now; }

  const colours = (ctx) => ({ uGround: rgb(look.ground), uCrest: rgb(look.crest), ...way.values(ctx) });
  /** Each program paints once where nobody sees it: some cards do not finish them until then, and the way in would stop half way. */
  function warm(ctx) {
    paint.warm(VOLT);
    paint.run('ground', { uBox: [-90, -90, 1, 1], ...colours(ctx) });
    pen.begin([0, 0], 1, tones);
    pen.disc(-90, -90, 1, INK);
    paint.pieces(pen.data, pen.count);
  }
  function layGround(ctx) {
    const { w, h, over } = plan;
    // Once it is all of the ground, the page paints it.
    if (at <= 0 || at >= way.takes) return;
    paint.run('ground', { uBox: [0, -over, w, h + over + below], ...colours(ctx) });
  }

  /** How far the colour of who is told has got, from its card to what is made with it: from 0 to 1 in its lane, and to 2 in the ways out. */
  const followed = () => (still ? 2 : clamp((now - since) / 0.4) + clamp((now - since - 0.22) / 0.42));

  function lanes() {
    const { stands } = plan;
    const laid = done(at, story.LINES);
    if (laid > 0) {
      plan.lanes.forEach(({ way: path, long }, i) => {
        const swells = at >= story.FLOWS[0];
        const tone = swells ? mixedTone(look.card, SYSTEM_TONES[i], lit[i]) : wire;
        paint.band({ way: path, ends: [laid >= 1 ? -40 : long * (1 - laid), long + 40], half: (s) => laneHalf(i, s), tone, seed: 0.17 * i + 2, threads: [Math.max(Math.round(plan.lanes[i].half / 3), 3), 210, swells ? lit[i] * 0.72 : 0, i], fade: [8, Math.min(90, long * 0.5), long - Math.min(110, long * 0.5), long - 20], loop: flow * PACE * 1.15 });
      });
    }
    plan.systems.forEach((box, i) => {
      const k = done(at, story.PLUGS, i * 0.05, (v) => brake(v));
      if (k <= 0) return;
      const [x, y, w, h] = box;
      const more = bumps[i].at * 10;
      const lane = laid > 0 ? laneHalf(i, 0) : LINE;
      const [ww, hh] = [Math.max(w * k, 0) + more, Math.max(h * Math.min(k, 1.04), 0) + more].map((size, a) => (a === (stands ? 0 : 1) && k > 0.9 ? Math.max(size, lane * 2) : size));
      const out = Math.min(plan.lanes[i].way.straight[0], 16);
      const melt = clamp((stands ? ww : hh) / 2 - lane, 0, Math.min(12, out));
      const place = stands ? [x + w / 2 - ww / 2, y + h - Math.min(hh, h + 2), ww, Math.min(hh, h + 2)] : [x + w - Math.min(ww, w + 2), y + h / 2 - hh / 2, Math.min(ww, w + 2), hh];
      const within = 18;
      paint.mouth({ box: place, lane: stands ? [x + w / 2 - lane, y + h - within, lane * 2, out + within] : [x + w - within, y + h / 2 - lane, out + within, lane * 2], corner: CORNER.system, melt: at >= story.FLOWS[0] ? melt : 0, tone: mixedTone(look.card, SYSTEM_TONES[i], lit[i]), seed: 0.17 * i + 2 });
    });
  }

  function outsAndCards() {
    const { stands } = plan;
    const laid = done(at, story.LINES, 0.1);
    const gone = followed();
    const opens = at >= story.OPENS[0];
    if (laid > 0) plan.outs.forEach(({ way: path, long }, k) => paint.band({ way: path, ends: [laid >= 1 && opens ? -40 : 0, laid >= 1 ? long + 40 : long * laid], half: (s) => outHalf(k, s), tone: opens ? look.card : wire, seed: 2 }));
    plan.outs.forEach(({ way: path, long }, k) => {
      const [x, y, w, h] = plan.ends[k];
      const grows = done(at, story.CARDS, k * 0.07, (v) => brake(v));
      if (grows > 0) {
        const [ww, hh] = stands ? [w * Math.min(grows, 1), h * grows] : [w * grows, h * Math.min(grows, 1)];
        const box = stands ? [x + (w - ww) / 2, y, ww, Math.min(hh, h)] : [x, y + (h - hh) / 2, Math.min(ww, w), hh];
        const half = outHalf(k, long);
        const out = Math.min(path.straight[1], 18);
        paint.mouth({ box, lane: opens && laid > 0 ? (stands ? [x + w / 2 - half, y - out, half * 2, out + 6] : [x - out, y + h / 2 - half, out + 6, half * 2]) : undefined, corner: stands ? 18 : CORNER.end, melt: Math.max(out, 6), tone: look.card, seed: 0.4 * k });
      }
      // The colour of who is told goes on through the symbol, in the middle of the way, and is plugged in to what is made.
      const follows = done(at, story.FOLLOWS, k * 0.05);
      const goal = long + (stands ? 7 : 9);
      const thread = (i, reach) => reach > 0 && paint.band({ way: { long: goal + 4, at: (s) => { if (s <= long) return path.at(s); const [px, py, nx, ny] = path.at(long); return stands ? [px, py + s - long, nx, ny] : [px + s - long, py, nx, ny]; } }, ends: [-20, goal * reach], half: () => plan.out * 0.44, tone: SYSTEM_TONES[i], seed: 0.17 * i + 2 });
      if (follows > 0) { if (gone < 2) thread(was, follows); thread(told, Math.min(follows, both(gone - 1))); }
    });
  }

  /** Active packet pulse phase (0..1) synchronized to the active system's stream arriving at the NeuralBI nucleus. */
  const nucleusPulse = () => {
    if (still) return 0.38;
    const stepLen = Math.max(APART, (plan.lanes[told]?.long ?? 240) / 5);
    return ((flow * PACE * 1.18 + dice(told + 61) * stepLen) % stepLen) / stepLen;
  };

  /** Reverse shockwave position (1 exit -> 0 entry) while a saved/approved return token crosses the nucleus. */
  const returnShock = () => {
    if (at < story.WHOLE || still) return -1;
    for (let k = 0; k < BACK.length; k += 1) {
      const v = returns(k);
      if (v <= 0 || v >= 1) continue;
      const [out, lane] = [plan.outs[k + 1], plan.lanes[told]];
      const s = both(v) * (out.long + plan.deep + lane.long);
      if (s >= out.long && s <= out.long + plan.deep) return 1 - (s - out.long) / Math.max(plan.deep, 1);
    }
    return -1;
  };

  /** The symbol on its plate: a live, reactive 218-block nucleus that absorbs the active system's colour at intake, processes with a directional wave, and fires Volt pulses to the three outputs. */
  function symbol() {
    const { stands, sun, neck, deep } = plan;
    const comes = done(at, story.BLOCKS, 0, (v) => v);
    if (comes <= 0) return;
    const opens = brake(comes * 1.6);
    const [ww, hh] = [neck[2] * opens, neck[3] * opens];
    const pulse = nucleusPulse();
    const shock = returnShock();
    const activeTone = inks[told] ?? BRAND;
    const readyFlow = at >= story.FLOWS[0];
    const breath = readyFlow ? 0.5 + 0.5 * Math.sin(now * 2.2) : 0;

    paint.mouth({ box: [sun[0] - ww / 2, sun[1] - hh / 2, ww, hh], corner: CORNER.device, tone: look.chip, seed: 3 });
    pen.begin([0, 0], 1, tones);

    // Subtle interior instrument hairline reacting to intake & return shock
    const rimAlpha = readyFlow ? 0.16 + (shock >= 0 ? 0.34 : 0) + clamp(1 - pulse * 2.4) * 0.16 : 0.08;
    const rimColor = shock >= 0 ? BRAND : mixInk(DRY, activeTone, readyFlow ? 0.55 * clamp(1 - pulse * 2.2) : 0);
    pen.frame(sun[0], sun[1], Math.max(ww - 8, 2), Math.max(hh - 8, 2), CORNER.device - 4, 1.1, rimColor, rimAlpha);

    // Active entry port on the plate border (absorbs incoming system packets)
    if (readyFlow && plan.lanes[told]) {
      const [ex, ey] = plan.lanes[told].way.at(plan.lanes[told].long);
      const hit = clamp(1 - pulse * 2.6);
      pen.disc(ex, ey, 3.2 + hit * 2.4, activeTone, 0.72 + hit * 0.28);
      if (hit > 0.02) pen.ring(ex, ey, 5 + (1 - hit) * 14, 1.4, activeTone, hit * 0.75);
    }

    // 3 calibrated exit ports on the plate border pulsing Volt toward Reports, Apps & Agents
    if (at >= story.OPENS[0]) {
      const fire = clamp(1 - Math.abs(pulse - 0.72) / 0.26);
      plan.outs.forEach(({ way: path }) => {
        const [ox, oy] = path.at(0);
        const burst = Math.max(fire, shock >= 0 ? 0.85 : 0);
        pen.disc(ox, oy, 2.4 + burst * 2.1, burst > 0.25 ? BRAND : EMERALD, 0.55 + burst * 0.45);
        if (burst > 0.08) pen.ring(ox, oy, 4 + (1 - burst) * 11, 1.25, BRAND, burst * 0.65);
      });
    }

    const cell = plan.symbol / ROWS;
    const filled = done(at, story.FILLS, 0, (v) => v) * deep;
    const wavePos = pulse * 1.32 - 0.14;
    CELLS.forEach(([cx, cy, isVolt], i) => {
      const k = clamp(comes * 1.9 - 0.2 - dice(i + 300) * 0.7);
      const baseX = sun[0] + cx * plan.symbol;
      const baseY = sun[1] + cy * plan.symbol;
      const along = stands ? baseY - neck[1] : baseX - neck[0];
      const normAlong = clamp((stands ? cy : cx) + 0.5);
      const wet = clamp((filled - along) / 14 + 0.5);

      // 1) Processing wave crest traveling from entry -> exit through the 218 blocks
      const dWave = normAlong - wavePos;
      const crest = wet >= 1 && readyFlow ? Math.exp(-(dWave * dWave) / 0.028) : 0;

      // 2) Brief system colour kiss strictly at the entry edge on packet impact
      const intake = wet >= 1 && readyFlow ? Math.exp(-(normAlong * normAlong) / 0.026) * clamp(1 - pulse * 2.4) : 0;

      // 3) Reverse shockwave when Guardar / Aprobar travels back through the nucleus
      const rev = shock >= 0 && wet >= 1 ? Math.exp(-((normAlong - shock) ** 2) / 0.032) : 0;

      // 4) Pointer proximity shimmer over the symbol plate
      const hover = pointer.on && wet >= 1 ? Math.exp(-((pointer.x - baseX) ** 2 + (pointer.y - baseY) ** 2) / 2600) * 0.75 : 0;

      // Organic idle ripple preserving the authentic two-tone brand identity (White branches vs Volt branches)
      const ripple = wet >= 1 ? 0.5 + 0.5 * Math.sin(cx * 6.5 + cy * 5.2 - flow * 2.4) : 0;

      const energy = clamp(crest * 0.9 + rev * 1.1 + hover * 0.65);
      const nudge = (crest * 1.5 - rev * 1.8) * (wet >= 1 ? 1 : 0);
      const x = baseX + (stands ? 0 : nudge);
      const y = baseY + (stands ? nudge : 0);
      const sizeScale = 0.88 + ripple * 0.07 + breath * 0.03 + crest * 0.15 + intake * 0.09 + rev * 0.16 + hover * 0.11;
      const block = cell * Math.min(sizeScale, 1.16) * brake(k);

      let tone = DRY;
      if (wet > 0) {
        let baseTone;
        if (isVolt) {
          // Authentic Electric Volt (#c6ff34) branches: vibrant Volt core with emerald depth and luminous highlight on crest
          const idleVolt = mixInk(EMERALD, BRAND, 0.82 + ripple * 0.14 + breath * 0.04);
          baseTone = energy > 0.55 ? mixInk(WARM, HOT, (energy - 0.55) / 0.45) : mixInk(idleVolt, WARM, energy / 0.55);
        } else {
          // Authentic Pure White (#ffffff) branches: soft metallic sheen to crisp pure white on crest
          const idleWhite = mixInk(SILVER, WHITE, 0.78 + ripple * 0.18 + breath * 0.04);
          baseTone = mixInk(idleWhite, WHITE, clamp(energy * 1.25));
        }
        // Delicate intake colour kiss strictly along the entry border, preserving pure two-tone white/Volt brand identity
        const withIntake = intake > 0.02 ? mixInk(baseTone, activeTone, intake * (isVolt ? 0.24 : 0.16)) : baseTone;
        tone = wet >= 1 ? withIntake : mixInk(DRY, withIntake, wet);
      }
      pen.box(x, y, block, block, cell * 0.18, tone);
    });
    paint.pieces(pen.data, pen.count);
  }

  /** The data on their way: variable-speed packets with comet trails for the active system, calm dots for the rest, and luminous Volt return pulses. */
  function data() {
    if (at < story.FLOWS[0]) return;
    pen.begin([0, 0], 1, tones);
    const size = clamp(plan.wide / 46, 3.2, 5.8);
    const grey = ink(look.data);
    plan.lanes.forEach(({ way: path, long }, i) => {
      const active = lit[i] > 0.4;
      const stepLen = Math.max(APART, long / (active ? 5 : 4));
      const speed = active ? PACE * 1.18 : PACE * 0.74;
      const start = (flow * speed + dice(i + 61) * stepLen) % stepLen;
      for (let raw = start, k = Math.floor((flow * speed + dice(i + 61) * stepLen) / stepLen); raw < long; raw += stepLen, k -= 1) {
        // Active stream accelerates smoothly as it approaches the NeuralBI core
        const u = raw / Math.max(long, 1);
        const s = active ? long * u * (0.8 + 0.2 * u) : raw;
        const half = laneHalf(i, s);
        if (half < size * 1.35) continue;
        const [x, y, nx, ny] = path.at(s);
        const v = (dice(k * 13 + i * 5) - 0.5) * 2 * Math.max(half - size * 2.2, 0) * (active ? 0.62 : 0.8);
        const seen = smooth(4, 28, s) * (1 - smooth(long - 28, long - 4, s));
        const r = lerp(size * 0.52, size * 1.32, lit[i]) * seen;

        // Tapered comet wake behind active packets
        if (active && seen > 0.15) {
          for (let tr = 1; tr <= 3; tr += 1) {
            const ts = s - tr * 10.5;
            if (ts <= 6) break;
            const [tx, ty, tnx, tny] = path.at(ts);
            const tAlpha = (0.48 - tr * 0.12) * seen;
            pen.disc(tx + tnx * v * 0.88, ty + tny * v * 0.88, r * (0.68 - tr * 0.14), INK, tAlpha);
          }
        }
        pen.shape(active ? i : 0, x + nx * v, y + ny * v, r, active ? INK : grey, 1, k * 1.3 + s * 0.005);
      }
    });

    if (at >= story.WHOLE) plan.outs.forEach(({ way: path, long }, k) => {
      const reach = (followed() - 1) * long;
      const stepLen = Math.max(APART * 0.92, long / 5);
      for (let raw = (flow * PACE * 1.12 + k * 31) % stepLen; raw < Math.min(reach, long); raw += stepLen) {
        const u = raw / Math.max(long, 1);
        const s = long * (1 - (1 - u) * (1 - u) * 0.22 - (1 - u) * 0.78);
        const [x, y] = path.at(s);
        const seen = smooth(18, 52, s) * (1 - smooth(long - 18, long - 2, s));
        const r = plan.out * 0.22 * seen;
        // 2 subtle trailing wake beads leaving the core into each output card
        for (let tr = 1; tr <= 2; tr += 1) {
          const ts = s - tr * 9.5;
          if (ts <= 10) break;
          const [tx, ty] = path.at(ts);
          pen.disc(tx, ty, r * (0.72 - tr * 0.18), tr === 1 ? BRAND : INK, (0.55 - tr * 0.16) * seen);
        }
        pen.disc(x, y, r, INK, seen);
      }
    });

    // What somebody saves in the app, or approves, races back to its system with a luminous Volt trail and impact confirmation.
    if (at >= story.WHOLE && !still) BACK.forEach((_, k) => {
      const v = returns(k);
      if (v <= 0 || v >= 1) return;
      const [out, lane] = [plan.outs[k + 1], plan.lanes[told]];
      const total = out.long + plan.deep + lane.long;
      const atAlong = (dist) => {
        const [a, b] = [out.way.at(0), lane.way.at(lane.long)];
        if (dist < out.long) return out.way.at(out.long - dist);
        if (dist < out.long + plan.deep) return [0, 1].map((c) => lerp(a[c], b[c], (dist - out.long) / Math.max(plan.deep, 1)));
        return lane.way.at(Math.max(lane.long - (dist - out.long - plan.deep), 0));
      };
      const s = both(v) * total;
      const [x, y] = atAlong(s);
      const r = clamp(plan.wide / 15.5, 9.5, 14.5) * smooth(0, 0.08, v) * (1 - smooth(0.93, 1, v));

      // Launch ring at output card mouth
      if (v < 0.28) {
        const [lx, ly] = out.way.at(out.long);
        const lv = v / 0.28;
        pen.ring(lx, ly, 6 + lv * 18, 1.8, BRAND, (1 - lv) * 0.85);
      }
      // 4 glowing Volt wake beads streaking behind the returning check
      for (let tr = 1; tr <= 4; tr += 1) {
        const ds = s - tr * 13;
        if (ds <= 0) break;
        const [tx, ty] = atAlong(ds);
        pen.disc(tx, ty, r * (0.52 - tr * 0.09), tr <= 2 ? BRAND : INK, (0.72 - tr * 0.14) * smooth(0, 0.1, v));
      }
      pen.disc(x, y, r, INK);
      pen.ring(x, y, r + 1.5, 1.8, BRAND, 0.9);
      pen.tick(x, y, r * 0.62, r * 0.26, BRAND);

      // Arrival confirmation ring at originating system card
      if (v > 0.8) {
        const [ax, ay] = lane.way.at(0);
        const av = (v - 0.8) / 0.2;
        pen.ring(ax, ay, 8 + av * 22, 2, BRAND, (1 - av) * 0.9);
      }
    });
    paint.pieces(pen.data, pen.count);
  }

  function drawings() {
    const says = words();
    plan.arts.forEach(([x, y, w, h], k) => {
      if (at < story.CARDS[0] || w < 1) return;
      if (plan.stage && !still && k !== shows) return;
      const over = k === 0 && pointer.on && pointer.x > x && pointer.x < x + w && pointer.y > y && pointer.y < y + h ? { x: pointer.x - x, y: pointer.y - y } : null;
      put(sheets[k], DRAWINGS[k]({ w, h, t: Math.max(secondOf(k), 0), told, was, before: Math.max(secondOf(k, before), 0), over, words: says }));
    });
    panel.style.setProperty('--told', SYSTEM_TONES[told].own);
  }

  function frame(time, dt) {
    now = time;
    if (!paint.ready()) { clock.nudge(); return; }
    const fresh = host.dataset.live === undefined;
    if (fresh) { host.dataset.live = ''; panel.dataset.live = ''; measure(); }
    keepTime(dt);
    const goes = dt && !still && !paused;
    if (at > story.GATE[0] && goes) flow += dt * (1 + 5 * Math.exp(-(at < story.WHOLE ? at - story.GATE[0] : 9) * 1.5));
    if (still) flow = 24;
    if (goes || still) takeTurns(goes ? dt : 0);
    let changed = false;
    const all = at >= story.WHOLE;
    const goal = sharesOf(told);
    shares.forEach((one, i) => {
      const before = one.at;
      one.go(!all && at < story.FLOWS[0] ? 1 / SYSTEMS : goal[i], goes ? dt : 0);
      changed ||= Math.abs(one.at - before) > 1e-5;
      lit[i] = near(lit[i], i === told && at >= story.FLOWS[0] ? 1 : 0, goes ? dt : 0, 9);
      const comes = BACK.some((_, k) => goes && i === told && returns(k) >= 1 && returns(k) - dt / RETURNS < 1);
      if (comes) bumps[i].push(17);
      bumps[i].go(0, goes ? dt : 0);
    });
    if (changed) layOut();

    paint.clear();
    paint.field({ box: [0, plan.over, plan.w, plan.h], round: 0, ...VOLT, light: [0, 0, 1, 0], waves: FULL.uWaves, time: now, seed: 0 });
    const ctx = { at, plan, sight, from, look: { ...look, wire }, time: now, pointer, still, paint, pen, tones, inks };
    if (fresh) warm(ctx);
    layGround(ctx);
    if (at > 0) {
      lanes(); outsAndCards(); symbol(); data();
      drawings();
    }
    say({ laid: at >= way.takes, words: at >= story.WORDS[0], plugged: at >= story.PLUGS[0] + 0.24, made: at >= story.CARDS[0] + 0.34, goes: at >= story.FLOWS[0] + 0.06, day: all });
  }
  const clock = createClock(panel, frame);
  if (spill) spill.wake = () => clock.nudge();

  const where = (event) => { const { left, top: y } = panel.getBoundingClientRect(); return { x: event.clientX - left, y: event.clientY - y, on: true }; };
  function laneUnder({ x, y }) {
    let best = [-1, 4];
    plan.lanes.forEach(({ way: path, long, half }, i) => { for (let s = 0; s <= long; s += 8) { const [px, py] = path.at(s); const off = Math.hypot(px - x, py - y) - half; if (off < best[1]) best = [i, off]; } });
    return best[0];
  }
  const onMove = (event) => {
    if (event.pointerType === 'touch') return;
    pointer = where(event);
    if (at >= story.WHOLE) { const i = laneUnder(pointer); if (i >= 0 && i !== told) onTell?.(i); }
    clock.nudge();
  };
  const onLeave = () => { pointer = { ...pointer, on: false }; clock.nudge(); };
  const listeners = [['pointermove', onMove], ['pointerleave', onLeave], ['pointercancel', onLeave]];
  listeners.forEach(([name, call]) => panel.addEventListener(name, call));
  const watch = new ResizeObserver(() => { if (panel.clientWidth) { measure(); clock.nudge(); } });
  [panel, ...panel.querySelectorAll('[data-system], [data-neck], [data-art]')].forEach((one) => watch.observe(one));
  // Who gets all at once to what comes after does not go by here, and there the day has to have come.
  const passed = new IntersectionObserver(() => clock.nudge());
  if (after) passed.observe(after);
  measure();

  return {
    show(i) { if (i !== told) turnTo(i); clock.nudge(); },
    /** Somebody wants one of the three drawings, where there is room for one. */
    hold(k) { held = k; show(k); t = STAGES[k][0]; before = 0; was = told; clock.nudge(); },
    setMotion({ reduced, paused: stops }) { still = reduced; paused = stops; clock.setMoving(!reduced && !stops); },
    setLanguage() { measure(); clock.nudge(); },
    nudge: () => clock.nudge(),
    destroy() {
      if (spill) spill.wake = null;
      clock.destroy();
      watch.disconnect();
      passed.disconnect();
      joint?.set({ day: true });
      listeners.forEach(([name, call]) => panel.removeEventListener(name, call));
      ['live', 'laid', 'words', 'plugged', 'made', 'goes', 'day'].forEach((name) => delete panel.dataset[name]);
      delete host.dataset.live;
      host.style.top = '';
      host.style.bottom = '';
      paint.destroy();
    },
  };
}
