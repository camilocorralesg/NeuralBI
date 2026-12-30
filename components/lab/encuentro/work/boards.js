import { clamp, easeInOut, smooth } from '../../base/clock';
import { rollOf, turned } from '../blocks';
import { add } from '../hand/skeleton';
import { BESIDE, cellOf, COUNT, DONE, DRAWN, drawn, GRIPS, inWeek, onBoard, PANEL, panelCell, SEAT, TRAY, weekOf, WEEKS } from './plan';

/**
 * The three things the blocks make in «Manos a la obra»: a tray of data, thirteen weeks and a panel. Each one says, for every
 * block, where it goes, how it lies, how high it stands on its board and how lit it is. How it gets there is the engine's.
 */
const CELLS = TRAY[0] * TRAY[1];
/** Which block has each place. */
const OWNER = [];
SEAT.forEach((place, block) => { OWNER[place] = block; });
const beside = (list) => Array.from({ length: COUNT }, (_, block) => (list[SEAT[block]] ?? []).map((place) => (place < 0 ? -1 : OWNER[place] ?? -1)));
const [WEEK_BESIDE, PANEL_BESIDE] = [beside(BESIDE.weeks), beside(BESIDE.panel)];
/** The light spreads from a touch at this many pixels a second. */
const PACE = 520;

/**
 * How much of its light is left to what is `y` pixels down the screen: where the page ends it goes out before the black gets
 * there. Under it, lime would turn brown.
 */
export const lastLight = (state) => { const [end, { height }] = [state.foot(), state]; return (y) => 1 - smooth(end - height * 0.38, end - height * 0.14, y); };

/** Blows on a board, spreading over it: every block they pass hops, and lights up if they bring light. */
export function createRings() {
  const list = [];
  return {
    list,
    add(ring) { list.push({ pace: PACE, push: 0.4, light: 0.5, ...ring }); },
    forget(time) { while (list.length && time - list[0].born > 3) list.shift(); },
    /** What they do now to a block at `place`: how far they push it off its board, in blocks, and how much light they bring. */
    felt([x, y, z], time, cell) {
      let [push, light] = [0, 0];
      list.forEach((ring) => {
        const age = time - ring.born;
        const far = Math.hypot(x - ring.at[0], y - ring.at[1], z - ring.at[2]);
        const crest = Math.exp(-(((far - age * ring.pace) / (cell * 1.3)) ** 2) - age * 1.5);
        push += crest * ring.push - Math.exp(-((far / (cell * 0.9)) ** 2) - age * 7) * ring.push;
        light += crest * ring.light;
      });
      return [push, light];
    },
  };
}

/** The tray where the robot sorts. */
export function trayOf(job, lit) {
  const rings = createRings();
  const who = new Int16Array(CELLS);
  let now;
  return {
    rings,
    /** `over` is which place the pointer is over, and `near` how much that counts. */
    set(next) {
      now = next;
      who.fill(-1);
      now.blocks = SEAT.map((_, block) => { const one = job.of(block); if (one && !one.under && !(block === job.block && job.carried)) who[one.cell] = block; return one; });
    },
    block(i) {
      const { board, time, dt, over, near, hold, swing, blocks } = now;
      const one = blocks[i];
      if (!one) { lit[i] = 0; return { at: [board.at[0], now.height * 1.7, 0], spin: board.spin, lit: 0, goal: 0, seen: 0 }; }
      lit[i] = dt ? lit[i] + (one.lit - lit[i]) * (1 - Math.exp(-dt * (one.lit > lit[i] ? 9 : 2.6))) : one.lit;
      if (i === job.block && job.carried) return { at: add(hold, turned(swing, [0, 0, -GRIPS * board.cell])), spin: swing, lit: lit[i], goal: 0, free: true };
      const [c, r] = cellOf(one.cell);
      const at = onBoard(board, [c, r]);
      const beside = BESIDE.tray[one.cell].map((other) => (other < 0 ? -1 : who[other]));
      if (one.under) return { at, spin: board.spin, lit: lit[i], goal: one.goal, beside };
      const [push, light] = rings.felt(at, time, board.cell);
      // It is alive: the blocks breathe, and rise a little under the pointer.
      const swell = 0.13 * Math.sin(c * 0.9 + time * 0.7) * Math.sin(r * 0.8 - time * 0.5);
      const under = near * Math.exp(-((c - over[0]) ** 2 + (r - over[1]) ** 2) / 3.4);
      return { at, spin: board.spin, lit: lit[i] + one.flash + light + under * 0.12, goal: swell + push + one.goal + under * 0.5, beside };
    },
  };
}

/** A quarter in weeks: the light goes along it and every block it passes rolls over, lit. */
export function weeksOf() {
  const rings = createRings();
  let now;
  return {
    rings,
    set(next) { now = next; },
    block(i) {
      const { board, front, time, over, near } = now;
      const place = weekOf(SEAT[i]);
      if (!place) return { at: [board.at[0], now.height * 1.7, 0], spin: board.spin, lit: 0, goal: 0, seen: 0 };
      const at = inWeek(board, place);
      const [push, light] = rings.felt(at, time, board.cell * 1.6);
      const along = (place.week - (WEEKS - 1) / 2) * board.week + (place.across - 1.5) * board.cell * 1.06;
      const ahead = (front - board.at[0] - along) / board.week;
      const done = place.week < DONE;
      const gone = done ? easeInOut(clamp(ahead / 0.4 + 0.56)) : 0;
      const crest = done ? Math.exp(-((ahead / 0.42) ** 2)) : 0;
      const under = near * Math.exp(-(((at[0] - over[0]) ** 2 + (at[1] - over[1]) ** 2) / (board.cell * 1.7) ** 2));
      return { at, spin: board.spin, lit: 0, next: 0.8 + crest * 0.5 + light, gone, roll: [1, 0], goal: crest * 0.5 + push * (done ? 1 : 0.4) + under * 0.45, beside: WEEK_BESIDE[i] };
    },
  };
}

/** The panel a person taps: a tap brings the next drawing, and the blocks turn over to show it as the ring gets to them. */
export function panelOf() {
  const rings = createRings();
  let shows = 0;
  let now;
  const TURN = 0.62;
  return {
    rings,
    /** Which drawing it shows, or is about to. */
    get shows() { return shows; },
    /** A touch brings the next drawing, or the one that is asked for (`which`). */
    tap(at, born, which = shows + 1) { do shows += 1; while ((shows - which) % DRAWN); rings.add({ at, born, push: 0.45, light: 0.35, brings: shows }); },
    /** Whether it already shows it, or is about to. */
    has: (which) => (shows - which) % DRAWN === 0,
    /** How high a place stands, in blocks. */
    height(cell) { return drawn(shows, cell) * RELIEF; },
    set(next) { now = next; },
    block(i) {
      const { board, time, moving, over, near, press, spot } = now;
      const place = SEAT[i];
      const cell = panelCell(place % CELLS);
      const at = onBoard(board, cell, 0, PANEL);
      const [push, light] = moving ? rings.felt(at, time, board.cell) : [0, 0];
      const first = rings.list.length && moving ? rings.list[0].brings - 1 : shows;
      let [old, next, gone, roll] = [drawn(first, cell), drawn(first, cell), 0, [1, 0]];
      if (moving) {
        rings.list.forEach((ring) => {
          const way = [at[0] - ring.at[0], at[1] - ring.at[1]];
          const share = clamp((time - ring.born - Math.hypot(...way, at[2] - ring.at[2]) / ring.pace) / TURN);
          if (share <= 0) return;
          old = next;
          next = drawn(ring.brings, cell);
          gone = easeInOut(share);
          roll = Math.abs(way[0]) > Math.abs(way[1]) ? [Math.sign(way[0]) || 1, 0] : [0, Math.sign(way[1]) || 1];
        });
      }
      const under = near * Math.exp(-((cell[0] - over[0]) ** 2 + (cell[1] - over[1]) ** 2) / 2.6);
      const pressed = press * Math.exp(-((cell[0] - spot[0]) ** 2 + (cell[1] - spot[1]) ** 2) / 0.7);
      return {
        at, spin: board.spin, lit: old * 0.95 + light * old, next: next * 0.95 + light * next + under * 0.25, gone, roll,
        goal: (old + (next - old) * gone) * RELIEF + push + under * 0.4 - pressed * 0.42,
        seen: place < CELLS ? 1 : 0, beside: PANEL_BESIDE[i],
      };
    },
  };
}
/** How far a drawing stands out of the panel, in blocks. */
const RELIEF = 0.46;

/** A record of a block's as the crowd wants it while it rolls: it goes up and gets smaller on the way, so that it does not run into the ones beside it. */
export function rolling(record) {
  const { gone = 0, lit, next = lit, spin } = record;
  if (gone <= 0.001) return { ...record, next: lit, gone: 0, lift: 0, small: 1 };
  if (gone >= 0.999) return { ...record, lit: next, next, gone: 0, lift: 0, small: 1 };
  const { spin: over, face } = rollOf(record.roll, gone);
  const middle = Math.sin(gone * Math.PI);
  return { ...record, next, over, face, spin, lift: middle * 0.42, small: 1 - middle * 0.24 };
}
/** Which way a board looks. */
export const upOf = (spin) => turned(spin, [0, 0, 1]);
