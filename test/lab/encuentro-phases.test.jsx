import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clamp } from '../../components/lab/base/clock';
import { whole } from '../../components/lab/base/whole';
import { spinOf, turned } from '../../components/lab/encuentro/blocks';
import { AIR, apart } from '../../components/lab/encuentro/hand/room';
import { add, ballsOf, mul, tipOf } from '../../components/lab/encuentro/hand/skeleton';
import { createLight } from '../../components/lab/encuentro/phases/light/engine';
import Light from '../../components/lab/encuentro/phases/light/Light';
import * as light from '../../components/lab/encuentro/phases/light/plan';
import { SMALL } from '../../components/lab/encuentro/symbol';
import { ORDER, PHASES } from '../../components/lab/encuentro/phases/phases';
import { shareOf, takenUp } from '../../components/lab/encuentro/phases/rest';
import { createStory, LONG } from '../../components/lab/encuentro/phases/story';
import { panelOf, rolling } from '../../components/lab/encuentro/work/boards';
import { chained, seenBetween } from '../../components/lab/encuentro/work/chain';
import { arrange, COUNT } from '../../components/lab/encuentro/work/plan';
import { compose } from '../../components/lab/encuentro/world';
import { PHASE_PICTURES, PHASE_WORDS } from '../../components/lab/words/encuentro';
import { LanguageProvider } from '../../context/LanguageContext';
import { dictionaries } from '../../lib/i18n';
import { deepIn, pointsOf } from './hands';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const near = (a, b, digits = 4) => a.forEach((value, i) => expect(value).toBeCloseTo(b[i], digits));
const far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const show = (what, language = 'es') => {
  localStorage.setItem('neuralbi_lang', language);
  return render(<LanguageProvider>{what}</LanguageProvider>);
};

beforeEach(() => { localStorage.clear(); window.location.hash = ''; });
afterEach(() => vi.restoreAllMocks());

describe('One section after another, with the same blocks', () => {
  /** A piece of the chain that writes down what it is asked. */
  const link = (name, share, asked) => (_, { leaves }) => ({
    view: { cell: share.at, reach: 1, far: 1, at: [0, 0, 0], gloss: [0, 0, 0], pool: [0, 0, 0], spin: spinOf(0, 0, 0), lamp: [0, -1, 0], floor: { up: [0, 0, 1], at: [0, 0, 0], fade: 1, much: 0 } },
    api: { [name]: () => name },
    measure() { asked.push(`${name} measures`); },
    gone: () => share.now,
    words() {},
    set(state) { asked.push(`${name} ${leaves(state)}`); },
    block: (i, before) => `${name}(${share.now < 1 ? before() : ''})`,
    hands: () => name,
    onDown() { asked.push(`${name} pressed`); },
  });
  const two = () => {
    const [first, second, asked] = [{ now: 1, at: 10 }, { now: 0, at: 20 }, []];
    const chain = chained({}, {}, [link('table', first, asked), link('phases', second, asked)]);
    const at = (a, b) => { first.now = a; second.now = b; asked.length = 0; chain.set({}, {}); return asked.join(', '); };
    return { chain, asked, at };
  };

  it('lets the one before keep its blocks for as long as it needs them', () => {
    const [share, asked, taken] = [{ now: 0 }, [], []];
    const table = { ...link('table', { now: 1, at: 1 }, asked)({}, { leaves: () => 0 }), stays: 0.5 };
    const phases = (_, { takes }) => ({ ...link('phases', share, asked)({}, { leaves: () => 0 }), set: (state) => taken.push(takes(state)) });
    const chain = chained({}, {}, [() => table, phases]);
    [0.2, 0.5, 0.75, 1].forEach((now) => { share.now = now; chain.set({}, {}); });
    near(taken, [0, 0, 0.5, 1]);
  });

  it('asks only for what can be seen, and tells each one how far the next has taken its blocks', () => {
    const { chain, asked, at } = two();
    expect(at(0.5, 0)).toBe('table 0');
    expect(chain.block(0, () => 'panel')).toBe('table(panel)');
    expect(chain.hands({})).toBe('table');
    expect(at(1, 0.6)).toBe('table 0.6, phases 0');
    expect(chain.block(0, () => 'panel')).toBe('phases(table())');
    expect(chain.hands({})).toBe('phases');
    chain.onDown([0, 0, 0], {});
    expect(asked.at(-1)).toBe('phases pressed');
    expect(at(1, 1)).toBe('phases 0');
    expect(chain.block(0, () => 'panel')).toBe('phases()');
    expect([chain.api.table(), chain.api.phases()]).toEqual(['table', 'phases']);
  });

  it('leaves nothing flat behind when the page gets to the next one at once, as a link or less motion does', () => {
    const [share, asked] = [{ now: 0 }, []];
    let flat = 0;
    // What it paints is worked out in `set`, and once the next one has all the blocks it is not asked again.
    const tiles = { ...link('tiles', { now: 1, at: 1 }, asked)({}, { leaves: () => 0 }), set() { flat = 1 - share.now; }, level: () => flat };
    const chain = chained({}, {}, [() => tiles, link('phases', share, asked)]);
    chain.set({}, {});
    expect(chain.level()).toBe(1);
    share.now = 1;
    chain.set({}, {});
    expect(chain.level()).toBe(0);
    share.now = 0;
    chain.set({}, {});
    expect(chain.level()).toBe(1);
  });

  it('goes from one way of looking at them to the next without a jump', () => {
    const { chain, at } = two();
    let last = null;
    for (let share = 0; share <= 1.0001; share += 0.05) {
      at(1, Math.min(share, 1));
      if (last !== null) expect(Math.abs(chain.view.cell - last)).toBeLessThan(2);
      last = chain.view.cell;
    }
    expect(last).toBe(20);
    const [a, b] = [{ cell: 1 }, { cell: 2 }];
    expect([seenBetween(a, b, 0), seenBetween(a, b, 1), seenBetween(null, b, 0.5)]).toEqual([a, b, b]);
  });
});

describe('What a phase does by itself', () => {
  const run = (story, frames, on = true, away = false, how = {}) => { let t; for (let i = 0; i < frames; i += 1) t = story.go({ dt: 0.1, ...how }, on, away); return t; };

  it('begins when it can be seen, waits while it cannot and begins again from far away', () => {
    const story = createStory();
    expect(run(story, 5, false)).toBe(0);
    expect(run(story, 10)).toBeCloseTo(1);
    expect(run(story, 10, false)).toBeCloseTo(1);
    expect(run(story, 1, false, true)).toBe(0);
  });

  it('undoes what it did when it is asked for again, and then does it again', () => {
    const story = createStory();
    run(story, 100);
    story.again(3, 1);
    const all = range(40).map(() => run(story, 1));
    const lowest = all.indexOf(Math.min(...all));
    expect(all[0]).toBeCloseTo(2.5);
    expect(all[lowest]).toBe(1);
    expect(all.slice(0, lowest)).toEqual([...all.slice(0, lowest)].sort((a, b) => b - a));
    expect(all.at(-1)).toBeGreaterThan(3);
  });

  it('is told whole to who has paused the page, and at the moment that says it best to who asked for less motion', () => {
    expect(run(createStory(2), 1, true, false, { dt: 0, paused: true })).toBe(LONG);
    expect(run(createStory(2), 1, true, false, { dt: 0, still: true })).toBe(2);
    // Far from it, it has not begun for them either.
    expect(run(createStory(2), 1, false, true, { dt: 0, still: true })).toBe(0);
  });
});

describe('What a phase asks of the page', () => {
  it('says how far the page has gone with a scene, as finely for who asked for less motion', () => {
    const state = { still: true, where: (_, exact) => (exact ? 0 : NaN), marks: { walk: { top: 1000, height: 2000 } }, scroll: 900 };
    expect(shareOf(state, 'walk', 0.4, -1.2)).toBeCloseTo(0.25);
    // The row is stuck with its foot at 780: the page takes it up once the scene ends over that line.
    expect(takenUp(state, 'walk', 780)).toBe(0);
    expect(takenUp({ ...state, scroll: 2400 }, 'walk', 780)).toBe(180);
  });
});

describe('«Plano, obra y luz»', () => {
  it('draws the symbol small: five pieces that turned upside down are the same', () => {
    const turned = [...SMALL].reverse().map((row) => [...row].reverse().join('').replace(/\d/g, 'x'));
    expect(turned).toEqual(SMALL.map((row) => row.replace(/\d/g, 'x')));
    expect(new Set(SMALL.join('').replaceAll('.', ''))).toEqual(new Set('01234'));
    // The five of them are loose, as in the big one: no two touch by a side, or it would be one block of light.
    const whose = (r, c) => SMALL[r]?.[c] ?? '.';
    const sizes = range(5).map((piece) => SMALL.join('').split(String(piece)).length - 1);
    expect(sizes.reduce((a, b) => a + b)).toBe(68);
    expect([sizes[1], sizes[3]]).toEqual([sizes[2], sizes[4]]);
    expect(whose(-1, 0)).toBe('.');
  });

  it('makes three of them with the same 218 blocks, and with what is left the base of the last', () => {
    expect([0, 1, 2].map((part) => light.BROKEN.filter((place) => place.part === part && !place.base).length)).toEqual([68, 68, 68]);
    expect(light.BROKEN.filter(({ base }) => base)).toHaveLength(COUNT - 68 * 3);
    expect(new Set(light.BROKEN.map(({ part, x, y, base }) => [part, x, y, base].join())).size).toBe(COUNT);
  });

  it('reads the plan piece by piece: before the finger gets to one, it is dark', () => {
    const spots = light.BROKEN.filter(({ part }) => !part);
    const read = (t) => new Set(spots.filter((spot) => light.readAt(spot, t) > 0.1).map(({ piece }) => piece)).size;
    expect(read(light.tapAt(0) - 0.05)).toBe(0);
    range(5).forEach((n) => expect(read(light.tapAt(n) + 0.05)).toBe(n + 1));
    expect(read(light.READ)).toBe(5);
  });

  it('stands the second one up from the foot, and still holds the last piece when it stops', () => {
    range(5).forEach((n) => {
      const now = range(5).map((k) => light.raisedAt(ORDER[k], light.beginsAt(n) + 0.02));
      now.forEach((share, k) => { if (k < n) expect(share).toBeCloseTo(1); else expect(share).toBeCloseTo(0, 1); });
    });
    const last = light.raisedAt(ORDER[4], 60);
    expect(last).toBeGreaterThan(0.4);
    expect(last).toBeLessThan(0.8);
    expect(light.raisingAt(60).grip).toBeGreaterThan(0.99);
  });

  it('stands the third one up all at once, and only once the finger is on it', () => {
    expect(light.liftedAt(light.TOUCH)).toBe(0);
    expect(light.liftedAt(light.STANDS + 0.06)).toBe(1);
    const ground = { at: [500, 700, 0], spin: spinOf(0, 0, 0), cell: 20 };
    // Lying it goes back on the floor, and standing it goes up from it.
    const [lies, stands] = [0, 1].map((share) => light.hinged(ground, [2, -8], share).at);
    near(lies, [500 + 2 * 21, 700 - 8 * 21, 10], 2);
    near([stands[0], Math.abs(stands[2])], [500 + 2 * 21, 8 * 21], 2);
  });
});

/**
 * Where the words are on each screen, in CSS pixels and in the longer of the two languages, measured on the page. `row`: its top
 * and how high it is, with the left of each column and their width; where a name is much shorter than its text, how far it goes and down to where.
 */
const SCREENS = [
  { size: [1920, 1080], row: [745, 163, [300, 759, 1217], 403] },
  { size: [1440, 900], row: [621, 163, [60, 514, 969], 411] },
  { size: [1280, 720], row: [472, 161, [38, 452, 866], 375] },
  { size: [1024, 768], row: [520, 207, [31, 362, 693], 300] },
  { size: [768, 1024], row: [744, 166, [23, 23, 23], 722] },
  { size: [390, 844], row: [564, 158, [20, 20, 20], 350] },
  { size: [390, 664], row: [384, 158, [20, 20, 20], 350] },
  { size: [320, 568], row: [288, 195, [20, 20, 20], 280] },
  { size: [844, 390], row: [131, 139, [25, 25, 25], 405, [271, 50]] },
];
/** On the page, with its real engine, after the panel of «Por qué NeuralBI», and nothing painted. */
function visit({ size: [width, height], row } = SCREENS[1], language = 'es') {
  const { container } = show(<Light />, language);
  const place = (element, box) => { element.getBoundingClientRect = () => ({ left: box[0], top: box[1], width: box[2], height: box[3], right: box[0] + box[2], bottom: box[1] + box[3] }); ['offsetLeft', 'offsetWidth', 'offsetHeight'].forEach((key, i) => Object.defineProperty(element, key, { configurable: true, value: [box[0], box[2], box[3]][i] })); };
  const captionOf = (id) => container.querySelector(`[data-caption="${id}"]`);
  // Its scene is as long as its stylesheet makes it, in screens.
  const long = width > height && height > 480 ? 1.5 : 2.22;
  const foot = 2.05 + long;
  const marks = { phases: { top: 1.2 * height, height: 0.85 * height, element: container.querySelector('[data-mark="phases"]') }, scene: { top: 2.05 * height, height: long * height } };
  // Where each phase's words are when they are still.
  const boxes = Object.fromEntries(PHASES.map((id, i) => [id, [row[2][i], row[0], row[3], row[1]]]));
  PHASES.forEach((id) => { place(captionOf(id), boxes[id]); });
  const line = container.querySelector('[data-row]');
  line.style.top = `${boxes.audit[1]}px`;
  place(line, [boxes.audit[0], boxes.audit[1], width, row[1]]);
  [...line.children].forEach((child, i) => place(child, boxes[PHASES[i]]));
  const state = {
    time: 0, dt: 1 / 60, width, height, still: false, paused: false, at: { x: 0.5, y: 0.5 }, goal: null, near: 0, held: false, scroll: 0, marks,
    where: (mark) => (marks[mark] ? (marks[mark].top - state.scroll) / height : 9),
    through(mark, from, to) { const share = clamp((from - state.where(mark)) / (from - to)); return state.still ? Math.round(share) : share; },
    foot: () => foot * height - state.scroll,
  };
  const layout = compose(width, height);
  const plan = arrange(layout);
  const panel = panelOf();
  const placed = (i, to) => ({ ...to, at: add(to.at, mul(turned(to.spin, [0, 0, 1]), (to.goal + to.lift) * to.size)), packed: 1, beside: 15 });
  const engine = createLight({ root: container, layout }, { placed });
  engine.measure(state, plan);
  const frame = () => {
    state.time += state.dt;
    engine.set(state, { panel: plan.panel });
    engine.words(state);
    const push = engine.push();
    if (push.share > 0.4 && !panel.has(push.shows)) panel.tap(plan.panel.at, state.time, push.shows);
    panel.set({ board: engine.board(), time: state.time, moving: false, over: [-9, -9], near: 0, press: 1, spot: push.spot });
    return range(COUNT).map((i) => engine.block(i, () => rolling({ size: plan.panel.cell, dark: 0, long: 0, ...panel.block(i) })));
  };
  /** The boxes a phase's words take now: they stay while their piece of the page goes by, and leave with it. */
  const wordsAt = (id) => {
    const mark = marks.scene;
    const [x, stuck, w, h] = boxes[id];
    const y = Math.min(Math.max(stuck, mark.top - state.scroll), mark.top + mark.height - state.scroll - h);
    const [far, deep] = row[4] ?? [w, 0];
    return [[x, y, x + far, y + deep], [x, y + deep, x + w, y + h]].filter(([, from, , to]) => to > from);
  };
  return {
    container, engine, state, frame, foot, wordsAt,
    seen: (id) => Number(captionOf(id).style.getPropertyValue('--seen')),
    wait(seconds) { let last = null; for (let left = seconds; left > 0; left -= state.dt) last = frame(); return last; },
    go(to, step = 0.02, each = () => {}) { while (Math.abs(to * height - state.scroll) > 1) { state.scroll += clamp(to * height - state.scroll, -step * height, step * height); each(frame()); } },
    lit: (id) => PHASE_WORDS[language][id].map((_, i) => container.querySelector(`[data-product="${id}"] [data-word="${i}"]`).dataset.lit ?? '-'),
  };
}
/** How far down the page each phase is told, in screens. */
const toldAt = ({ state: { width, height } }, k) => 2.05 + (width < height || height <= 480 ? [-0.1, 0.5, 1][k] : 0);

describe('«Plano, obra y luz»: both hands, on their own shapes', () => {
  it.each([['wide', SCREENS[1]], ['tall', SCREENS[5]], ['low', SCREENS[8]]])('reads, lifts and stands up with nothing of a hand inside a block, on a %s screen', (_, screen_) => {
    const page = visit(screen_);
    const { state, engine } = page;
    const alone = state.width < state.height || state.height <= 480;
    let frames = 0;
    let most = { much: 0 };
    const look = () => {
      state.dt = 1 / 60;
      const blocks = page.frame();
      frames += 1;
      if (frames % 8) return;
      engine.hands(state).list.forEach(({ who, rows, size }) => {
        const points = pointsOf(who, rows, 7);
        const [low, high] = [0, 1, 2].map((k) => points.map(({ at }) => at[k])).reduce(([a, b], list) => [[...a, Math.min(...list)], [...b, Math.max(...list)]], [[], []]);
        const near_ = blocks.filter(({ at, size: wide }) => at.every((v, k) => v > low[k] - wide && v < high[k] + wide));
        points.forEach(({ at, name }) => near_.forEach((block) => {
          if (Math.abs(at[0] - block.at[0]) > block.size || Math.abs(at[1] - block.at[1]) > block.size) return;
          const much = deepIn(block, at) / size;
          if (much > most.much) most = { much, who, name, time: state.time };
        }));
      });
    };
    // Where the first plan is over the second one, the robot does not go through it either.
    const wait = (seconds) => range(Math.round(seconds * 60)).forEach(look);
    range(alone ? 3 : 1).forEach((k) => { page.go(toldAt(page, k), 0.02, () => {}); wait(alone ? 5.4 : 10.5); });
    expect(frames).toBeGreaterThan(600);
    expect(most.much, JSON.stringify(most)).toBeLessThan(1.3);
  });

  it('has each piece come up to its fingers before they have it, and puts it on the floor as it stands', () => {
    ORDER.forEach((piece, n) => {
      const from = light.beginsAt(n);
      const [asked, taken] = [from, light.beginsAt(n) + 0.41].map((t) => light.comesAt(piece, t));
      expect([asked, taken]).toEqual([0, 1]);
      expect(light.raisedAt(piece, from + 0.41)).toBeCloseTo(0);
    });
    expect(light.airOf(0)).toBeGreaterThan(0.5);
    expect(light.airOf(1)).toBe(0);
    // It goes up from the one it has let go before it goes across, and comes down on the next one from over it.
    const EACH = light.beginsAt(1) - light.beginsAt(0);
    range(60).map((i) => light.raisingAt(light.beginsAt(2) + (i / 60) * 0.36 * EACH)).forEach(({ goes, over }) => { if (goes > 0.06 && goes < 0.94) expect(over).toBeGreaterThan(0.5); });
  });
});

describe('On the page', () => {
  it.each([['wide', 1], ['tall', 5], ['low', 8]])('takes every block from the panel to its place and back without a jump, on a %s screen', (_, k) => {
    const page = visit(SCREENS[k]);
    const { state } = page;
    let last = null;
    const whole = (one) => [...one.at, ...one.spin, one.size, one.lit, one.seen, one.dark, one.long].every(Number.isFinite) && Math.abs(Math.hypot(...one.spin) - 1) < 1e-4 && one.size > 0 && one.lit >= 0 && one.seen >= 0 && one.seen <= 1;
    const inSight = ({ seen, at: [x, y] }) => seen > 0 && y > -40 && y < state.height + 40 && x > -40 && x < state.width + 40;
    const check = (blocks) => {
      expect(blocks.findIndex((one) => !whole(one)), `no place at ${state.scroll}`).toBe(-1);
      // Hands never jump either: one that is on both pictures has hardly moved.
      const hands = Object.fromEntries((page.engine.hands(state)?.list ?? []).map(({ who, rows }) => [who, tipOf(who, rows, 'index')]));
      if (last) {
        expect(blocks.findIndex((one, i) => inSight(one) && inSight(last.blocks[i]) && far(one.at, last.blocks[i].at) > 0.06 * Math.max(state.width, state.height)), `a jump at ${state.scroll}`).toBe(-1);
        Object.entries(hands).forEach(([who, at]) => { expect(at.every(Number.isFinite)).toBe(true); const before = last.hands[who]; if (before && at[1] > 0 && before[1] > 0) expect(far(at, before), `${who} at ${state.scroll}`).toBeLessThan(0.09 * Math.max(state.width, state.height)); });
      }
      last = { blocks, hands };
    };
    page.wait(2);
    const begins = page.frame()[40].at;
    page.go(page.foot - 0.6, 0.005, check);
    range(60).forEach(() => check(page.frame()));
    page.go(0, 0.005, check);
    // The panel goes on with its own drawings, so a block may stand a little more or less off it.
    const ends = page.frame()[40];
    expect(page.engine.gone(state)).toBe(0);
    expect(far(ends.at, begins)).toBeLessThan(ends.size);
  }, 20000);

  it.each(['es', 'en'])('lights in each sentence what its picture has already shown, and leaves it lit (%s)', (language) => {
    const page = visit(SCREENS[1], language);
    PHASES.forEach((id, k) => {
      page.go(toldAt(page, k));
      // Side by side they go on by themselves, from one to the next.
      const until = () => page.lit(id).every((lit) => lit !== '-');
      for (let s = 0; s < 14 && !until(); s += 0.5) page.wait(0.5);
      expect(until(), id).toBe(true);
      if (k) expect(new Set(page.lit(PHASES[k - 1]))).toEqual(new Set(['said']));
    });
  });

  it('shows each phase with its work done, or at the moment that says it best, to who asked for less motion', () => {
    const page = visit(SCREENS[5]);
    Object.assign(page.state, { dt: 0, still: true });
    const pictures = PHASES.map((id, k) => {
      page.state.scroll = toldAt(page, k) * page.state.height;
      const [first, second] = [page.frame(), page.frame()];
      near(first.flatMap((one) => one.at), second.flatMap((one) => one.at));
      expect(page.engine.hands(page.state).list.length, id).toBeGreaterThan(0);
      // And only its words are to be read.
      expect(PHASES.map((other) => page.seen(other) > 0.5), id).toEqual(PHASES.map((other) => other === id));
      return first;
    });
    pictures.slice(1).forEach((picture, k) => expect(picture.some((one, i) => far(one.at, pictures[k][i].at) > 20 || Math.abs(one.lit - pictures[k][i].lit) > 0.3)).toBe(true));
  });

  it('shows them the title with the panel on the floor and nobody\'s hands yet', () => {
    const page = visit();
    Object.assign(page.state, { dt: 0, still: true, scroll: page.state.marks.phases.top - 0.1 * page.state.height });
    page.frame();
    expect(page.engine.hands(page.state).list).toEqual([]);
    expect(PHASES.map(page.seen)).toEqual([0, 0, 0]);
  });

  it.each(SCREENS.map((screen) => [screen.size.join('×'), screen]))('keeps both hands off what is being read, at %s', (_, screen) => {
    const page = visit(screen);
    const { state } = page;
    let least = [99, ''];
    let count = 0;
    const check = () => {
      count += 1;
      if (count % 4) return;
      const hands = (page.engine.hands(state)?.list ?? []).map(({ who, rows, size }) => [who, ballsOf(who, rows, size)]);
      PHASES.filter((id) => page.seen(id) > 0.5).forEach((id) => {
        page.wordsAt(id).filter((box) => box[3] > 0 && box[1] < state.height).forEach((box) => hands.forEach(([who, balls]) => { const air = apart(balls, [0, 0, 0], box, state); if (air < least[0]) least = [air, `${who} on ${id} at ${(state.scroll / state.height).toFixed(2)}`]; }));
      });
    };
    PHASES.forEach((_id, k) => { page.go(toldAt(page, k), 0.02, check); range(420).forEach(() => { page.frame(); check(); }); });
    page.go(page.foot - 1, 0.02, check);
    expect(least[0], least[1]).toBeGreaterThan(AIR * 0.5);
  }, 20000);
});

describe('What can be asked of them', () => {
  it('«Plano, obra y luz» tells the phase that is asked for, by its name, by a press or with the pointer', () => {
    const page = visit();
    page.go(2.05);
    page.wait(16);
    const told = () => PHASES.map((id) => page.lit(id).at(-1));
    expect(told()).toEqual(['said', 'said', 'now']);
    const ways = [() => page.engine.api.pick(0), () => page.engine.onDown({ x: 0.5, y: 0.5 }, page.state), () => { page.state.goal = { x: 0.2, y: 0.5 }; }];
    ways.forEach((ask, n) => {
      ask();
      page.wait(0.5);
      page.state.goal = null;
      const k = [0, 1, 0][n];
      // It undoes it first, so its last words go out until it gets there again.
      expect(page.lit(PHASES[k]).at(-1), `${n}`).toBe('-');
      page.wait(8);
      expect(page.lit(PHASES[k]), `${n}`).toEqual(['said', 'said', 'now']);
    });
  });

  it('«Plano, obra y luz» brings its title at once with its picture to who asked for less motion, and never over what was there', () => {
    const page = visit();
    const { state, engine, container } = page;
    const title = container.querySelector('[data-caption="phases"]');
    const seen = (high) => { state.scroll = state.marks.phases.top - high * state.height; page.frame(); return Number(title.style.getPropertyValue('--seen')) > 0.5; };
    Object.assign(state, { dt: 0, still: true });
    const all = range(100).map((n) => [seen(1 - n / 100), engine.gone(state) > 0.5]);
    all.forEach(([read, taken], n) => { if (read) expect(taken, `${n}`).toBe(true); });
    // There is hardly a moment without either of them.
    expect(all.filter(([read, taken]) => taken && !read).length).toBeLessThan(6);
  });

  it('with the picture still, a phase that is picked is shown at its end and the others stay as they were', () => {
    const page = visit();
    Object.assign(page.state, { dt: 0, still: true });
    page.state.scroll = 2.05 * page.state.height;
    page.frame();
    page.engine.api.pick(1);
    page.frame();
    expect(page.lit('build')).toEqual(['said', 'said', 'now']);
  });

  it('on a phone, where the names are written one over another, says which one takes the press', () => {
    const page = visit(SCREENS[5]);
    const names = () => PHASES.map((id) => page.container.querySelector(`[data-phase="${id}"]`).hasAttribute('aria-current'));
    expect(names()).toEqual([false, false, false]);
    PHASES.forEach((id, k) => { page.go(toldAt(page, k)); expect(names(), id).toEqual(PHASES.map((other) => other === id)); });
  });

  it('takes the page to a name that the keyboard gets to before it can be read', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { container } = show(<Light />);
    const names = PHASES.map((id) => container.querySelector(`[data-phase="${id}"]`));
    // Without a GPU all of them are there from the beginning: the page has nowhere to go.
    names.forEach((one) => fireEvent.focus(one));
    expect(scroll).not.toHaveBeenCalled();
    delete container.querySelector('[data-flat]').dataset.flat;
    names.forEach((one) => fireEvent.focus(one));
    const tops = scroll.mock.calls.map(([{ top }]) => top);
    expect(tops).toHaveLength(3);
    expect(tops[2]).toBeGreaterThan(tops[0]);
    // One that is being read stays where it is.
    names[1].closest('[data-caption]').style.setProperty('--seen', '1');
    fireEvent.focus(names[1]);
    expect(scroll).toHaveBeenCalledTimes(3);
  });

});

describe('What is read in it', () => {
  it.each(['es', 'en'])('marks in each sentence, letter by letter, what the picture is going to say (%s)', (language) => {
    const { container } = show(<Light />, language);
    PHASES.forEach((id, i) => {
      const parts = PHASE_WORDS[language][id];
      const { desc } = dictionaries[language].methodology.phases[i];
      parts.forEach((part) => expect(desc, id).toContain(part));
      const marked = [...container.querySelectorAll(`[data-product="${id}"] [data-word]`)];
      expect(marked.map((word) => [Number(word.dataset.word), word.textContent]).sort(([a], [b]) => a - b)).toEqual(parts.map((part, k) => [k, whole(part)]));
      // For who cannot see the picture, it is told.
      expect(container.querySelector(`[data-product="${id}"] [role="img"]`).getAttribute('aria-label')).toBe(PHASE_PICTURES[language][id]);
    });
  });

  it('keeps one finished still for each phase, for who has no GPU, as big as it says it is', () => {
    const { container } = show(<Light />);
    PHASES.forEach((id) => {
      const [img, ...others] = container.querySelectorAll(`[data-product="${id}"] img`);
      expect(others).toEqual([]);
      const file = img.getAttribute('src').split('/').pop();
      expect(file).toBe(`light-${id}.webp`);
      const bytes = fs.readFileSync(path.resolve(__dirname, '../../public/assets/lab/encuentro', file));
      expect(['width', 'height'].map((side) => Number(img.getAttribute(side))), file).toEqual([26, 28].map((at) => bytes.readUInt16LE(at) % 16384));
    });
  });
});
