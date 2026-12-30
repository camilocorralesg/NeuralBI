import React from 'react';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clamp, lerp, smooth } from '../../components/lab/base/clock';
import { turned } from '../../components/lab/encuentro/blocks';
import { alive, POSES } from '../../components/lab/encuentro/hand/poses';
import { add, blend, dot, mul, solve, sub } from '../../components/lab/encuentro/hand/skeleton';
import { createLight } from '../../components/lab/encuentro/phases/light/engine';
import { boardAt, brokenAt, createFall, FALLS, floorOf, LANDS, LETS, SPOT, standsAt, THERE, TICK } from '../../components/lab/encuentro/phases/light/fall';
import Light from '../../components/lab/encuentro/phases/light/Light';
import { BROKEN } from '../../components/lab/encuentro/phases/light/plan';
import { STEP } from '../../components/lab/encuentro/phases/rest';
import { panelOf, rolling } from '../../components/lab/encuentro/work/boards';
import { arrange, COUNT, onBoard, PANEL, panelCell, SEAT } from '../../components/lab/encuentro/work/plan';
import { compose } from '../../components/lab/encuentro/world';
import { LanguageProvider } from '../../context/LanguageContext';
import { deepIn, pointsOf } from './hands';

/** «El visto bueno»: how the panel of «Por qué NeuralBI» becomes the three phases. */

const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, digits = 4) => a.forEach((value, i) => expect(value).toBeCloseTo(b[i], digits));
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const SEATS = PANEL[0] * PANEL[1];
const [ON, HIDDEN] = [range(COUNT).filter((i) => SEAT[i] < SEATS), range(COUNT).filter((i) => SEAT[i] >= SEATS)];
const SCREENS = [[1908, 894], [1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 568], [844, 390]];
const NAMED = SCREENS.map((size) => [size.join('×'), size]);

beforeEach(() => localStorage.clear());

/** The panel as the page has it, and the phases that begin to take it. */
function falling([width, height], { still = false } = {}) {
  const plan = arrange(compose(width, height));
  const rings = { list: [], add(ring) { this.list.push(ring); } };
  const panel = panelOf();
  const placed = (i, to) => ({ ...to, at: add(to.at, mul(turned(to.spin, [0, 0, 1]), (to.goal + to.lift) * to.size)), packed: 1, beside: 15 });
  const fall = createFall({ placed }, rings);
  const state = { time: 9, dt: still ? 0 : 1 / 60, still, width, height, at: { x: 0.5, y: 0.5 }, near: 0 };
  return {
    plan, panel, fall, rings, state,
    /** Everything as it is when the page has come `share` of the way. */
    at(share) {
      state.time += state.dt;
      fall.set(state, share, plan.panel);
      const { spot } = fall.push();
      panel.set({ board: fall.board(), time: state.time, moving: false, over: [-9, -9], near: 0, press: 1 - fall.frees(share), spot });
      return range(COUNT).map((i) => fall.lay(i, () => rolling({ size: plan.panel.cell, ...panel.block(i) })));
    },
  };
}

describe('How the board breaks', () => {
  it('has a place for every block: a third of the board to each symbol, and to the last one its base too', () => {
    expect([0, 1, 2].map((part) => BROKEN.filter((place) => place.part === part).length)).toEqual([68, 68, 82]);
    expect(BROKEN.filter(({ base }) => base)).toHaveLength(14);
    const key = ({ part, x, y, base }) => [part, x, y, base].join();
    expect(new Set(BROKEN.map(key)).size).toBe(COUNT);
    // The few that cannot be seen on the panel are never missed: they are part of the third with the base.
    expect(HIDDEN).toHaveLength(8);
    HIDDEN.forEach((i) => expect(BROKEN[i].part).toBe(2));
  });

  it('breaks from the head to the foot, each part in one piece', () => {
    const rows = range(PANEL[1]).map(() => []);
    ON.forEach((i) => { const [c, r] = panelCell(SEAT[i]); rows[r][c] = BROKEN[i].part; });
    rows.forEach((row) => { expect(new Set(row)).toEqual(new Set([0, 1, 2])); expect(row).toEqual([...row].sort()); });
    // And not by a straight line.
    expect(new Set(rows.map((row) => row.indexOf(1))).size).toBeGreaterThan(2);
  });

  it('never takes one part through another while they come apart', () => {
    for (let open = 0; open <= 1.16; open += 0.02) {
      const spots = ON.map((i) => { const [c, r] = panelCell(SEAT[i]); const { off } = brokenAt(i, open); return { part: BROKEN[i].part, at: [(c + off[0]) * STEP, (r + off[1]) * STEP] }; });
      let least = 9;
      spots.forEach((a, n) => spots.slice(n + 1).forEach((b) => { if (a.part !== b.part) least = Math.min(least, Math.max(Math.abs(a.at[0] - b.at[0]), Math.abs(a.at[1] - b.at[1])) - 1); }));
      expect(least, `${open}`).toBeGreaterThan(0.02);
    }
    range(COUNT).forEach((i) => near(brokenAt(i, 0).off, [0, 0]));
  });
});

describe('How it falls', () => {
  it('stands until the finger has got there, and then goes down faster and faster', () => {
    expect([0, THERE, FALLS].map(standsAt)).toEqual([1, 1, 1]);
    expect([LANDS, 1].map(standsAt)).toEqual([0, 0]);
    const way = range(30).map((n) => standsAt(FALLS + (n / 29) * (LANDS - FALLS)));
    const steps = way.slice(1).map((v, n) => way[n] - v);
    steps.slice(1).forEach((step, n) => expect(step).toBeGreaterThan(steps[n]));
    expect(THERE).toBeLessThan(FALLS);
    expect(LETS).toBeLessThan(LANDS);
  });

  it.each(NAMED)('goes from where the panel is to the floor in one move, on its own foot, at %s', (_, [width, height]) => {
    const { panel } = arrange(compose(width, height));
    const lies = floorOf({ width, height }, panel.cell);
    const first = boardAt(panel, lies, 0).board;
    near([...first.at, first.cell], [...panel.at, panel.cell], 3);
    // The same way of facing whoever looks: a turn and its opposite are the same one.
    expect(Math.abs(dot(first.spin, panel.spin) + first.spin[3] * panel.spin[3])).toBeCloseTo(1, 4);
    const last = boardAt(panel, lies, 1);
    near(turned(last.board.spin, [0, 0, 1]), turned(last.floor.spin, [0, 0, 1]));
    let before = null;
    for (let share = 0; share <= 1; share += 0.01) {
      const { board, floor } = boardAt(panel, lies, share);
      // Its foot never leaves the floor.
      const foot = onBoard(board, [(PANEL[0] - 1) / 2, PANEL[1] - 0.5], -0.5, PANEL);
      expect(far(foot, floor.at), `${share}`).toBeLessThan(board.cell * 0.75);
      if (before) expect(far(before.at, board.at), `${share}`).toBeLessThan(0.05 * Math.max(width, height));
      before = board;
    }
  });

  it.each(NAMED)('lies whole on the screen, away from its sides, at %s', (_, size) => {
    const { at } = falling(size, { still: true });
    const all = at(1);
    const [xs, ys] = [0, 1].map((k) => ON.map((i) => all[i].at[k]));
    const half = all[ON[0]].size / 2;
    expect(Math.min(...xs) - half).toBeGreaterThan(0);
    expect(Math.max(...xs) + half).toBeLessThan(size[0]);
    expect(Math.max(...ys) + half).toBeLessThan(size[1]);
  });

  it('is rigid: it does not bend while it falls', () => {
    const one = falling(SCREENS[1]);
    one.panel.tap([0, 0, 0], 0, TICK);
    range(120).forEach(() => one.at(0.05));
    [0.2, 0.4, 0.6, 0.74].forEach((share) => {
      const all = one.at(share);
      const board = one.fall.board();
      const up = turned(board.spin, [0, 0, 1]);
      ON.forEach((i) => expect(Math.abs(dot(sub(all[i].at, board.at), up)) / board.cell, `${i} at ${share}`).toBeLessThan(0.6));
    });
  });

  it('breaks only once it is on the floor, and is whole again as soon as the page stands it up', () => {
    const one = falling(SCREENS[1]);
    const across = () => { const all = one.at(one.share); const board = one.fall.board(); return ON.reduce((most, i) => { const [c, r] = panelCell(SEAT[i]); const to = onBoard(board, [c, r], 0, PANEL); const up = turned(board.spin, [0, 0, 1]); const off = sub(all[i].at, to); return Math.max(most, far(off, mul(up, dot(off, up)))); }, 0) / board.cell; };
    const go = (share, frames = 1) => { one.share = share; let last = 0; range(frames).forEach(() => { last = across(); }); return last; };
    expect(go(0.7, 60)).toBeLessThan(0.01);
    expect(one.rings.list).toHaveLength(0);
    // The blow goes over it once.
    expect(go(LANDS + 0.01, 90)).toBeGreaterThan(1);
    expect(one.rings.list).toHaveLength(1);
    expect(go(LANDS - 0.11)).toBeLessThan(0.01);
  });

  it('is already on the floor, broken and quiet, for who asked for less motion', () => {
    const one = falling(SCREENS[1], { still: true });
    const [first, second] = [one.at(1), one.at(1)];
    first.forEach((block, i) => near(block.at, second[i].at));
    expect(one.rings.list).toEqual([]);
    const parts = [0, 1, 2].map((part) => { const own = ON.filter((i) => BROKEN[i].part === part); return own.reduce((sum, i) => sum + first[i].at[0], 0) / own.length; });
    expect(parts).toEqual([...parts].sort((a, b) => a - b));
  });
});

describe('The finger that gives the go-ahead', () => {
  it('shows the tick on the panel when it is asked for it, whatever it was showing', () => {
    const panel = panelOf();
    expect(panel.has(TICK)).toBe(false);
    panel.tap([0, 0, 0], 0, TICK);
    expect(panel.has(TICK)).toBe(true);
  });

  it.each(NAMED)('stays on the end of the tick while the board begins to fall, and never goes into it, at %s', (_, size) => {
    const one = falling(size);
    one.panel.tap([0, 0, 0], 0, TICK);
    range(120).forEach(() => one.at(0.05));
    const { hand, tall } = one.plan;
    const wide = hand * lerp(1.12, 1, tall);
    const { press: PRESS, reach } = POSES.person;
    let most = -99;
    for (let share = THERE; share < LANDS; share += 0.04) {
      const blocks = one.at(share).filter(({ seen }) => seen !== 0);
      const { board, spot } = one.fall.push();
      expect(spot).toEqual(SPOT);
      const freed = one.fall.frees(share);
      // As the engine of the page has it: on the block, a little into its face, and then away to the right.
      const on = onBoard(board, spot, 0.24 + one.panel.height(spot) + 0.1 - 0.28, PANEL);
      const at = on.map((v, k) => lerp(v, [size[0] * 1.5, size[1] * 0.8, 0][k], freed));
      const turn = [-0.42 - tall * 0.1, 0.2, 0.18].map((v, k) => lerp(v, [-0.2, 0.3, 0.2][k], smooth(0, 0.86, freed)));
      const rows = solve('person', alive('person', blend(PRESS, reach, smooth(0.18, 1, freed)), 1, { calm: 0.9 }), { turn, size: wide, at });
      pointsOf('person', rows, 9).forEach(({ at: p }) => blocks.forEach((block) => { if (Math.abs(p[0] - block.at[0]) < block.size * 1.8 && Math.abs(p[1] - block.at[1]) < block.size * 1.8) most = Math.max(most, deepIn(block, p) / wide); }));
      if (share < LETS - 0.05) expect(freed).toBe(0);
    }
    expect(most).toBeLessThan(3.6);
    // From there on the board goes down without it.
    expect(one.fall.frees(LETS + 0.03)).toBeGreaterThan(0);
    expect(one.fall.frees(1)).toBe(1);
  }, 20000);
});

/** «Plano, obra y luz» after the panel, with its real engine and nothing painted. */
function visit([width, height]) {
  const { container } = render(<LanguageProvider><Light /></LanguageProvider>);
  const plan = arrange(compose(width, height));
  const place = (element, box) => { element.getBoundingClientRect = () => ({ left: box[0], top: box[1], width: box[2], height: box[3], right: box[0] + box[2], bottom: box[1] + box[3] }); ['offsetLeft', 'offsetWidth', 'offsetHeight'].forEach((key, i) => Object.defineProperty(element, key, { configurable: true, value: [box[0], box[2], box[3]][i] })); };
  const title = container.querySelector('[data-caption="phases"]');
  const row = container.querySelector('[data-row]');
  const wide = width > height;
  const top = height * (wide ? 0.69 : 0.67);
  title.style.top = `${height * 0.13}px`;
  row.style.top = `${top}px`;
  place(row, [20, top, width - 40, 160]);
  [...row.children].forEach((child, i) => place(child, wide ? [60 + i * 0.315 * width, top, width * 0.285, 160] : [20, top, width - 40, 160]));
  const marks = { phases: { top: 1.2 * height, height: 0.85 * height, element: container.querySelector('[data-mark="phases"]') }, scene: { top: 2.05 * height, height: (wide ? 1.5 : 2.22) * height } };
  const state = {
    time: 0, dt: 1 / 60, width, height, still: false, paused: false, at: { x: 0.5, y: 0.5 }, goal: null, near: 0, held: false, scroll: 0, marks,
    where: (mark) => (marks[mark] ? (marks[mark].top - state.scroll) / height : 9),
    through(mark, from, to) { const share = clamp((from - state.where(mark)) / (from - to)); return state.still ? Math.round(share) : share; },
    foot: () => 4.3 * height - state.scroll,
  };
  const panel = panelOf();
  const placed = (i, to) => ({ ...to, at: add(to.at, mul(turned(to.spin, [0, 0, 1]), (to.goal + to.lift) * to.size)), packed: 1, beside: 15, luck: 0.5 });
  const engine = createLight({ root: container }, { placed, high: [] });
  engine.measure(state, plan);
  const frame = () => {
    state.time += state.dt;
    engine.set(state, { panel: plan.panel });
    engine.words(state);
    const push = engine.push();
    if (push.share > 0.4 && !panel.has(push.shows)) panel.tap(plan.panel.at, state.time, push.shows);
    panel.set({ board: engine.board(), time: state.time, moving: false, over: [-9, -9], near: 0, press: 1, spot: SPOT });
    return range(COUNT).map((i) => engine.block(i, () => rolling({ size: plan.panel.cell, ...panel.block(i) })));
  };
  return { container, engine, state, plan, frame, title: () => Number(title.style.getPropertyValue('--seen')) };
}

describe('From the panel to the three plans', () => {
  it.each([['wide', SCREENS[1]], ['tall', SCREENS[4]], ['low', SCREENS[6]]])('takes every block down and back up without a jump, on a %s screen', (_, size) => {
    const { engine, state, frame } = visit(size);
    const longest = Math.max(...size);
    let last = null;
    const check = () => {
      const blocks = frame();
      expect(blocks.findIndex((one) => ![...one.at, ...one.spin, one.size, one.lit].every(Number.isFinite) || Math.abs(Math.hypot(...one.spin) - 1) > 1e-4 || one.size <= 0), `no place at ${state.scroll}`).toBe(-1);
      if (last) expect(blocks.findIndex((one, i) => one.seen > 0 && last[i].seen > 0 && far(one.at, last[i].at) > 0.06 * longest), `a jump at ${state.scroll}`).toBe(-1);
      last = blocks;
    };
    const go = (to) => { while (Math.abs(to * size[1] - state.scroll) > 1) { state.scroll += clamp(to * size[1] - state.scroll, -0.008 * size[1], 0.008 * size[1]); check(); } };
    go(2.1);
    expect(engine.gone(state)).toBe(1);
    range(60).forEach(check);
    go(0);
    expect(engine.gone(state)).toBe(0);
  }, 30000);

  it('writes the title as the board falls and never before the finger is done with it', () => {
    const { engine, state, frame, title } = visit(SCREENS[1]);
    const seen = (share) => { state.scroll = (1.2 - 1.02 + share * 0.72) * state.height; range(2).forEach(frame); expect(engine.gone(state)).toBeCloseTo(share, 5); return title(); };
    expect(seen(THERE)).toBe(0);
    expect(seen(LANDS)).toBeGreaterThan(0.95);
  });
});
