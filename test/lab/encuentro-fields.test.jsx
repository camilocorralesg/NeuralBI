import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRODUCTS } from '../../components/lab/base/products';
import { whole } from '../../components/lab/base/whole';
import { COLOURS } from '../../components/lab/encuentro/services/fields/colours';
import Fields from '../../components/lab/encuentro/services/fields/Fields';
import { createLanding } from '../../components/lab/encuentro/services/fields/landing';
import { createMeeting, FLIES, gridOf, leavesAt, OPENS, TILES, tileOf, WHOLE } from '../../components/lab/encuentro/services/fields/meeting';
import { between, createPen, inksOf, KIND, MELTS, MOST, STRIDE } from '../../components/lab/encuentro/services/fields/pen';
import { SCENES } from '../../components/lab/encuentro/services/fields/scenes/index';
import { WORDS } from '../../components/lab/encuentro/services/fields/scenes/letters';
import { COUNT } from '../../components/lab/encuentro/work/plan';
import { FIELD_WORDS } from '../../components/lab/words/encuentro';
import { LanguageProvider } from '../../context/LanguageContext';
import { dictionaries } from '../../lib/i18n';

const LANGUAGES = ['es', 'en'];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const ALL = SCENES.flatMap((scenes, field) => scenes.map((scene, zone) => [`${PRODUCTS[field].id}, ${FIELD_WORDS.es[PRODUCTS[field].id][zone][0]}`, scene, field]));

beforeEach(() => { localStorage.clear(); window.location.hash = ''; });
afterEach(() => vi.restoreAllMocks());

describe('The sixteen drawings', () => {
  /** The places a drawing is given: the large one, a card, the cover of a field that stands and the one of a phone. */
  const PLACES = [[806, 440], [246, 112], [300, 360], [152, 170]];

  /** Tells a drawing from its beginning, with somebody over it part of the time who clicks once; gives each picture to `look`. */
  function tell(scene, [wide, high], language, look, seconds = 9) {
    const pen = createPen();
    const u = Math.min(wide / 100, high / 84);
    const [w, h] = [wide / 2 / u, high / 2 / u];
    const play = scene.make ? scene.make() : scene;
    const dt = 1 / 30;
    for (let i = 0; i < seconds / dt; i += 1) {
      const t = i * dt;
      const near = t > 2 && t < 6 ? 1 : 0;
      pen.begin([wide / 2, high / 2], u, inksOf('#5b93ff'), { frame: [wide / 2, high / 2, wide / 2, high / 2, 16] });
      play.draw(pen, { t, dt: i ? dt : 0, w, h, u, at: [Math.sin(t) * w, Math.cos(t * 1.3) * h], near, tap: t > 4 ? 1 : 0, language });
      look(pen, t);
    }
  }

  it('are four to a product, each with its name and its sentence', () => {
    expect(SCENES.map((scenes) => scenes.length)).toEqual([4, 4, 4, 4]);
    LANGUAGES.forEach((language) => {
      expect(Object.keys(FIELD_WORDS[language])).toEqual(PRODUCTS.map(({ id }) => id));
      const said = Object.values(FIELD_WORDS[language]).flat();
      expect(said).toHaveLength(16);
      expect(new Set(said.map(([name]) => name)).size).toBe(16);
      said.forEach(([name, sentence]) => { expect(name.length, name).toBeLessThanOrEqual(24); expect(sentence, name).toMatch(/^[A-ZÁÉÍÓÚ].{20,70}\.$/); });
    });
    // The one that is written with dots is the one that begins an explanation.
    LANGUAGES.forEach((language) => { const [dots, columns] = WORDS[language]; expect(dots.length).toBeGreaterThan(40); expect(Math.max(...dots.map(([x]) => x))).toBe(columns - 1); });
  });

  // A drawing flies from one place to another piece by piece: each one has to be the same piece in every picture.
  it.each(ALL)('%s says all of its pieces, always the same ones and in the same order', (_, scene) => {
    expect(scene.many).toBeLessThanOrEqual(MOST);
    PLACES.forEach((place, i) => {
      let kinds = null;
      tell(scene, place, LANGUAGES[i % 2], (pen, t) => {
        if (pen.count !== scene.many) expect(pen.count, `at ${t}`).toBe(scene.many);
        const data = pen.data.subarray(0, pen.count * STRIDE);
        if (!data.every(Number.isFinite)) expect(data.findIndex((value) => !Number.isFinite(value)), `at ${t}`).toBe(-1);
        const now = range(pen.count).filter((k) => data[k * STRIDE + 5] === KIND.melt);
        kinds ??= now;
        expect(now).toEqual(kinds);
      }, i ? 5 : 9);
      // Of the drops that melt into each other, one after another, there are only so many at once.
      expect(kinds.length).toBeLessThanOrEqual(MELTS);
    });
  });

  it.each(ALL)('%s has something to be seen at the moment that is kept for who sees it still', (_, scene) => {
    const pen = createPen();
    const play = scene.make ? scene.make() : scene;
    for (let t = 0; t <= scene.still; t += 1 / 60) { pen.begin([300, 252], 6, inksOf('#5b93ff')); play.draw(pen, { t, dt: t ? 1 / 60 : 0, w: 50, h: 42, u: 6, at: [0, 0], near: 0, tap: 0, language: 'es' }); }
    const seen = range(pen.count).filter((k) => pen.data[k * STRIDE + 2] > 0.5 && pen.data[k * STRIDE + 11] > 0.2);
    expect(seen.length).toBeGreaterThan(8);
    // Some of them go on past the edge, that cuts them: a wall, or many windows. There is enough inside.
    expect(seen.filter((k) => { const [x, y] = pen.data.subarray(k * STRIDE); return x > 0 && x < 600 && y > 0 && y < 504; }).length).toBeGreaterThan(15);
  });

  it('are ink on colours that let it be read, also under a card', () => {
    const light = (rgb) => rgb.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
    const ink = rgb('#0a0a0a');
    COLOURS.forEach(({ own, deep, pale }) => [own, deep, pale].forEach((hex) => {
      const under = rgb(hex).map((v, i) => v * 0.9 + [0.047, 0.067, 0.051][i] * 0.1);
      expect((light(under) + 0.05) / (light(ink) + 0.05), hex).toBeGreaterThanOrEqual(4.5);
    }));
  });

  it('go from one place to another without a jump, and a piece that becomes another gets small on its way', () => {
    const [from, to, out] = [new Float32Array(STRIDE), new Float32Array(STRIDE), new Float32Array(STRIDE)];
    from.set([0, 0, 10, 10, 0, KIND.box]); to.set([100, 50, 20, 20, 1, KIND.triangle]);
    between(from, to, 0, 0, out, 0);
    expect([...out.subarray(0, 6)]).toEqual([0, 0, 10, 10, 0, KIND.box]);
    between(from, to, 0, 0.5, out, 0);
    expect([...out.subarray(0, 4)]).toEqual([50, 25, 0, 0]);
    between(from, to, 0, 1, out, 0);
    expect([...out]).toEqual([...to]);
  });
});

describe('Where the blocks meet the fields', () => {
  it('has the whole of each field covered by its tiles, however it stands', () => {
    [[340, 700], [1120, 700], [180, 375], [366, 52]].forEach(([w, h]) => {
      const box = [12, 30, w, h];
      const [columns, rows] = gridOf(w, h);
      expect(columns * rows).toBe(TILES);
      const tiles = range(TILES).map((n) => tileOf(n, box));
      expect(tiles.reduce((sum, [, , wide, high]) => sum + wide * high, 0)).toBeCloseTo(w * h, 4);
      expect(Math.min(...tiles.map(([x]) => x))).toBe(12);
      expect(Math.max(...tiles.map(([, y, , high]) => y + high))).toBeCloseTo(30 + h, 6);
    });
  });

  it('gives every block time to fly and every tile time to open', () => {
    const leaves = range(4).flatMap((field) => range(TILES).flatMap((n) => [true, false].map((stands) => leavesAt(field, n, stands))));
    expect(Math.min(...leaves)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...leaves) + FLIES + OPENS).toBeLessThanOrEqual(WHOLE + 1e-9);
    expect(WHOLE).toBeLessThan(2.2);
  });

  /** The row, `top` screens down the screen, in a page that is brought there. */
  function scene() {
    const root = document.createElement('div');
    root.innerHTML = '<div data-mark="fields"><article data-field></article><article data-field></article><article data-field></article><article data-field></article></div>';
    [...root.querySelectorAll('[data-field]')].forEach((field, i) => Object.entries({ offsetLeft: i * 350, offsetTop: 0, offsetWidth: 342, offsetHeight: 700 }).forEach(([name, value]) => Object.defineProperty(field, name, { value })));
    const meeting = createMeeting();
    const state = { time: 0, dt: 1 / 60, scroll: 0, drift: 0, height: 900, width: 1440, marks: { fields: { left: 12, top: 0, width: 1392, height: 700 } } };
    const nudge = vi.fn();
    const landing = createLanding({ root, nudge }, { takes: () => 1 }, meeting);
    landing.measure();
    const run = (top, seconds, more = {}) => { for (let t = 0; t < seconds; t += 1 / 60) { Object.assign(state, { where: () => top, still: false, paused: false }, more); state.marks.fields.top = top * 900; state.time += 1 / 60; landing.gone(state); landing.set(state); } return meeting.at; };
    return { meeting, landing, run, state, nudge };
  }
  const block = { at: [700, 300, 40], spin: [0, 0, 0, 1], size: 30, lit: 0.4, seen: 1, luck: 0.5 };

  it('lets the blocks go by themselves once the row is on the screen and its picture is ready, and takes them back', () => {
    const { meeting, landing, run, state } = scene();
    expect(run(0.5, 1)).toBe(0);
    meeting.ready = true;
    expect(run(0.9, 1)).toBe(0);
    expect(landing.block(0, () => block).at).toEqual(block.at);
    expect(run(0.6, 0.5)).toBeGreaterThan(0.3);
    expect(landing.hides(state)).toBe(false);
    expect(run(0.6, 2.5)).toBe(WHOLE);
    expect(landing.hides(state)).toBe(true);
    // Where one of them sets off is not where they go back: nobody makes it tremble between the two.
    expect(run(0.8, 1)).toBe(WHOLE);
    expect(run(0.95, 2)).toBe(0);
  });

  it('paints nothing behind the page for who came by an address further down, and has the row finished if they go up to it', () => {
    const { meeting, landing, run, state } = scene();
    expect(run(-3, 0.1)).toBe(0);
    expect(landing.hides(state)).toBe(true);
    // The row comes near: until its picture is there, the scene is what there is behind it.
    run(-0.5, 0.1);
    expect(landing.hides(state)).toBe(false);
    meeting.ready = true;
    expect(run(-1.2, 0.05)).toBe(WHOLE);
    expect(run(-0.3, 0.1)).toBe(WHOLE);
  });

  it('lands each block on its tile, facing whoever looks, and only two are left over', () => {
    const { meeting, landing, run } = scene();
    meeting.ready = true;
    run(0.5, 3);
    const landed = range(COUNT).map((i) => landing.block(i, () => block));
    expect(landed.every(({ seen }) => seen === 0)).toBe(true);
    const moved = landed.filter(({ at }) => at[0] !== block.at[0]);
    expect(moved).toHaveLength(4 * TILES);
    expect(COUNT - moved.length).toBe(2);
    expect(new Set(moved.map(({ at }) => at.map(Math.round).join())).size).toBe(4 * TILES);
    moved.forEach(({ at, spin }) => { expect(at[2]).toBeCloseTo(0, 6); expect(at[1]).toBeGreaterThan(450); expect(at[1]).toBeLessThan(1150); expect(Math.abs(spin[3])).toBeCloseTo(1, 6); });
  });

  it('is already there for who wants nothing to move, and tells the picture of it', () => {
    const { meeting, run } = scene();
    meeting.ready = true;
    meeting.tell = vi.fn();
    expect(run(0.5, 1 / 60, { still: true })).toBe(WHOLE);
    expect(meeting.tell).toHaveBeenCalledOnce();
    expect(run(0.95, 1 / 60, { still: true })).toBe(0);
  });

  it('wakes whoever brings the blocks when the fields are ready: in a page that stands still nobody else would', () => {
    const { meeting, run, nudge } = scene();
    // Somebody who wants nothing to move jumps to the fields before their picture is there.
    expect(run(0.1, 1 / 60, { still: true })).toBe(0);
    meeting.opens();
    meeting.opens();
    expect(nudge).toHaveBeenCalledOnce();
    expect(run(0.1, 1 / 60, { still: true })).toBe(WHOLE);
  });

  it('puts the hands out from the top down, and has none once the fields are there', () => {
    const { meeting, landing, run, state } = scene();
    const hands = { shine: { heat: 1 }, list: [{ haze: [0, -100, 0, 10] }] };
    meeting.ready = true;
    run(0.5, 0.3);
    const seen = landing.hands(state, () => hands);
    expect(seen.shine.heat).toBeLessThan(1);
    expect(seen.list[0].haze[1]).toBeGreaterThan(-100);
    run(0.5, 1);
    expect(landing.hands(state, () => hands)).toBeNull();
    expect(landing.hands(state, () => null)).toBeNull();
  });
});

describe('The section', () => {
  const show = (language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider><Fields /></LanguageProvider>); };
  const field = (container, id) => container.querySelector(`[data-field="${id}"]`);
  const states = (container) => PRODUCTS.map(({ id }) => field(container, id).dataset.state);
  const opener = (id, language = 'es') => screen.getByRole('button', { name: dictionaries[language].arsenal.tools[id].tool });

  it.each(LANGUAGES)('says of each product its characteristics and what they mean, with the site’s own words (%s)', (language) => {
    const { container } = show(language);
    PRODUCTS.forEach(({ id }) => {
      const { tool, title, body } = dictionaries[language].arsenal.tools[id];
      const text = field(container, id).textContent;
      [tool, whole(title), whole(body), ...FIELD_WORDS[language][id].flat().map(whole)].forEach((part) => expect(text, id).toContain(part));
    });
    expect(container.querySelector('#arsenal h2').textContent).toBe(whole(dictionaries[language].arsenal.sectionTitle));
  });

  it('opens one field at a time, and shuts it with its own button or with Escape', () => {
    const { container } = show();
    expect(states(container)).toEqual(['shut', 'shut', 'shut', 'shut']);
    fireEvent.click(opener('powerApps'));
    expect(states(container)).toEqual(['thin', 'open', 'thin', 'thin']);
    expect(opener('powerApps').getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector(`#${opener('powerApps').getAttribute('aria-controls')}`)).not.toBeNull();
    fireEvent.click(opener('copilotStudio'));
    expect(states(container)).toEqual(['thin', 'thin', 'thin', 'open']);
    fireEvent.click(opener('copilotStudio'));
    expect(states(container)).toEqual(['shut', 'shut', 'shut', 'shut']);
    fireEvent.click(opener('powerBi'));
    fireEvent.keyDown(within(field(container, 'powerBi')).getAllByRole('button')[2], { key: 'Escape' });
    expect(states(container)).toEqual(['shut', 'shut', 'shut', 'shut']);
    expect(document.activeElement).toBe(opener('powerBi'));
  });

  it('takes a characteristic to the large place, and the one that was there takes its card', () => {
    const { container } = show();
    const zones = () => [...field(container, 'powerAutomate').querySelectorAll('[data-zone]')];
    const slots = () => zones().map((zone) => Number(zone.dataset.slot));
    expect(slots()).toEqual([0, 1, 2, 3]);
    // From a field that is shut, its name opens it on that characteristic.
    fireEvent.click(within(zones()[2]).getByRole('button'));
    expect(states(container)).toEqual(['thin', 'thin', 'open', 'thin']);
    expect(slots()).toEqual([2, 1, 0, 3]);
    expect(zones().map((zone) => zone.querySelector('button').getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false']);
    fireEvent.click(within(zones()[3]).getByRole('button'));
    expect(slots()).toEqual([2, 1, 3, 0]);
    // And it does not touch the others.
    expect([...field(container, 'powerBi').querySelectorAll('[data-zone]')].map((zone) => Number(zone.dataset.slot))).toEqual([0, 1, 2, 3]);
  });

  it('shows a characteristic to who goes over its name with a mouse, and only while the field is shut', () => {
    const { container } = show();
    const zones = [...field(container, 'powerBi').querySelectorAll('[data-zone]')];
    const over = (zone, pointerType) => { const event = new MouseEvent('pointerover', { bubbles: true }); Object.defineProperty(event, 'pointerType', { value: pointerType }); fireEvent(zone.querySelector('button'), event); };
    over(zones[1], 'touch');
    expect(zones[1].dataset.slot).toBe('1');
    over(zones[1], 'mouse');
    expect(zones[1].dataset.slot).toBe('0');
    expect(states(container)[0]).toBe('shut');
    fireEvent.click(opener('powerBi'));
    over(zones[3], 'mouse');
    expect(zones[3].dataset.slot).toBe('3');
  });

  it('opens the product that the address names', () => {
    window.location.hash = '#powerAutomate';
    const { container } = show();
    expect(states(container)).toEqual(['thin', 'thin', 'open', 'thin']);
    act(() => { window.location.hash = '#powerBi'; window.dispatchEvent(new Event('hashchange')); });
    expect(states(container)).toEqual(['open', 'thin', 'thin', 'thin']);
  });

  it('has an address for each product and goes to it again when its language arrives, unless the page has been moved', () => {
    const gone = [];
    let lands = 0;
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function go() { gone.push(this.id); document.documentElement.scrollTop = lands; });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, lands - document.documentElement.scrollTop, 800, 600));
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(9000);
    const plain = show();
    PRODUCTS.map(({ id }) => id).concat('arsenal').forEach((id) => expect(plain.container.querySelectorAll(`[id="${id}"]`), id).toHaveLength(1));
    expect(gone).toEqual([]);
    plain.unmount();

    // The page comes in English, and turns to the visitor's language at once.
    window.location.hash = '#powerAutomate';
    [document.documentElement.scrollTop, lands] = [900, 940];
    show().unmount();
    expect(gone.length).toBeGreaterThan(1);
    expect(new Set(gone)).toEqual(new Set(['powerAutomate']));
    // And then the field that opens is brought whole into the window: no more than its margin.
    expect(Math.abs(window.scrollY - 940)).toBeLessThan(24);

    // Who was reading something else (a page that comes back where it was) stays there. So does who loads it again.
    const moved = vi.spyOn(window, 'scrollTo');
    const came = vi.spyOn(performance, 'getEntriesByType').mockReturnValue([{ type: 'reload' }]);
    [[3000, 940], [0, 4000]].forEach(([from, place]) => {
      gone.length = 0;
      [document.documentElement.scrollTop, lands] = [from, place];
      show().unmount();
      expect(gone, `at ${from}`).toEqual([]);
      expect(window.scrollY).toBe(from);
    });
    expect(moved).not.toHaveBeenCalled();

    // A page that has just been opened goes to its address, though the browser has forgotten to.
    came.mockReturnValue([{ type: 'navigate' }]);
    [document.documentElement.scrollTop, lands] = [0, 4000];
    show().unmount();
    expect(Math.abs(window.scrollY - 4000)).toBeLessThan(24);
    came.mockReturnValue([{ type: 'reload' }]);
    gone.length = 0;

    // The last thing of a page cannot get to the top of the screen, and is still where it was asked for.
    [document.documentElement.scrollTop, lands] = [9000 - window.innerHeight, 8800];
    show();
    expect(gone.length).toBeGreaterThan(0);
  });
});
