import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { whole } from '../../components/lab/base/whole';
import { lend, taken } from '../../components/lab/encuentro/pass';
import Discs, { COLOURS } from '../../components/lab/encuentro/questions/Discs';
import Moving from '../../components/lab/encuentro/results/moving/Moving';
import { BREATH, createReel, FILMS, RESTS } from '../../components/lab/encuentro/results/moving/reel';
import useHover from '../../components/lab/encuentro/results/useHover';
import { RESULT_WORDS } from '../../components/lab/words/encuentro-results';
import { LanguageProvider } from '../../context/LanguageContext';

const LANGUAGES = ['es', 'en'];
const live = { reduced: false, paused: false };
const show = (what, language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider>{what}</LanguageProvider>); };

beforeEach(() => localStorage.clear());
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('The results: what they say', () => {
  it.each(LANGUAGES)('is six changes, with no figure of anybody (%s)', (language) => {
    const { results, title } = RESULT_WORDS[language];
    expect(results).toHaveLength(6);
    const all = [title, ...results.flatMap(({ name, says }) => [name, says])].join(' ');
    // The only numbers are the weeks, that the site already gives.
    expect(all.match(/\d+/g)).toEqual(['2', '8']);
    expect(all).not.toMatch(/%|×|\bx\d|7×|25M|-65|−65/i);
  });

  it.each(LANGUAGES)('is read whole with no picture behind it (%s)', (language) => {
    show(<Moving {...live} />, language);
    const { title, list, results } = RESULT_WORDS[language];
    const region = screen.getByRole('region', { name: whole(title) });
    expect(region.id).toBe('results');
    const cells = within(region).getByRole('list', { name: list });
    results.forEach(({ name, says }) => { expect(cells.textContent).toContain(whole(name)); expect(cells.textContent).toContain(whole(says)); });
    // What is read is always what changes: there is nothing to press.
    expect(within(cells).queryAllByRole('button')).toHaveLength(0);
  });
});

describe('The results: still until the pointer comes', () => {
  it('knows who is on what with a pointer, and with a finger that taps it and taps it again', () => {
    const Cells = () => { const [hot, on] = useHover(); return <ul data-hot={hot}><li {...on(0)}>a</li><li {...on(1)}>b</li></ul>; };
    render(<Cells />);
    const [list, a, b] = [screen.getByRole('list'), screen.getByText('a'), screen.getByText('b')];
    const hot = () => list.getAttribute('data-hot');
    expect(hot()).toBe('-1');
    fireEvent.pointerEnter(a, { pointerType: 'mouse' }); expect(hot()).toBe('0');
    fireEvent.pointerLeave(a, { pointerType: 'mouse' }); expect(hot()).toBe('-1');
    fireEvent.pointerUp(b, { pointerType: 'touch' }); expect(hot()).toBe('1');
    fireEvent.pointerUp(a, { pointerType: 'touch' }); expect(hot()).toBe('0');
    fireEvent.pointerUp(a, { pointerType: 'touch' }); expect(hot()).toBe('-1');
  });

  it('moves nothing by itself', () => {
    vi.useFakeTimers();
    const { container } = show(<Moving {...live} />);
    act(() => { vi.advanceTimersByTime(1000); });
    const before = container.innerHTML;
    act(() => { vi.advanceTimersByTime(20000); });
    expect(container.innerHTML).toBe(before);
  });

  it('has nothing in its styles that goes round for ever', () => {
    const css = fs.readFileSync(path.join(process.cwd(), 'components/lab/encuentro/results/moving/Moving.module.css'), 'utf8');
    expect(css).not.toMatch(/infinite/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });

  it('shows a card blank until it is seen, and all of them at once to whoever does not want motion', () => {
    let tell;
    vi.stubGlobal('IntersectionObserver', class { constructor(say, options) { this.say = say; this.cells = options?.threshold?.length === 4; } observe() { if (this.cells) tell = this.say; } unobserve() {} disconnect() {} });
    const { container, unmount } = show(<Moving {...live} />);
    const blank = () => [...container.querySelectorAll('li')].map((cell) => cell.hasAttribute('data-blank'));
    expect(blank()).toEqual(Array(6).fill(true));
    const cells = [...container.querySelectorAll('li')];
    act(() => tell([1, 0].map((i) => ({ target: cells[i], isIntersecting: true, intersectionRatio: 0.4, intersectionRect: { height: 100 } }))));
    expect(blank()).toEqual([false, false, true, true, true, true]);
    // One after another, in the order they are read.
    expect(cells.slice(0, 2).map((cell) => cell.style.getPropertyValue('--late'))).toEqual(['0', '1']);
    unmount();
    const still = show(<Moving reduced paused={false} />);
    expect([...still.container.querySelectorAll('li[data-blank]')]).toHaveLength(0);
    vi.unstubAllGlobals();
  });
});

/** A graphics card that takes everything it is asked and keeps it. */
function cardOf() {
  const all = { getProgramParameter: () => true, isContextLost: () => false, getExtension: () => null, getParameter: () => 'A card', getAttribLocation: () => 0, createProgram: () => ({}) };
  return new Proxy(all, { get: (it, name) => { if (!(name in it)) it[name] = /^[A-Z\d_]+$/.test(name) ? name : vi.fn(); return it[name]; } });
}

describe('The results on a graphics card', () => {
  const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  let [gl, host, cells, playing] = [];
  const pass = (ms) => vi.advanceTimersByTime(ms);
  const paints = (ms) => { const was = gl.drawArrays.mock.calls.length; pass(ms); return gl.drawArrays.mock.calls.length - was; };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
    gl = cardOf();
    gl.getUniformLocation = vi.fn((_, name) => name);
    // The program keeps no list: what is told of it is kept as it was then.
    [1, 2, 4].forEach((of) => { gl[`uniform${of}fv`] = vi.fn(); const told = gl[`uniform${of}fv`]; gl[`uniform${of}fv`] = Object.assign((at, list) => told(at, [...list]), { mock: told.mock }); });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl);
    vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe() { this.tell([{ isIntersecting: true }]); } disconnect() {} });
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(2688);
    playing = new Set();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function play() { playing.add(this); return Promise.resolve(); });
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function pause() { playing.delete(this); });
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function paused() { return !playing.has(this); });
    vi.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(4);
    host = document.createElement('div');
    host.getBoundingClientRect = () => box(0, 0, 1200, 600);
    cells = Array.from({ length: 6 }, (_, i) => {
      const cell = document.createElement('div');
      cell.innerHTML = '<i data-picture=""></i>';
      cell.getBoundingClientRect = () => box((i % 3) * 400, Math.floor(i / 3) * 300, 390, 290);
      cell.firstChild.getBoundingClientRect = () => box((i % 3) * 400 + 100, Math.floor(i / 3) * 300 + 10, 280, 280);
      return cell;
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const SEEN = Array(6).fill(0);
  /** What the program was told last of something. */
  const said = (name, of = 1) => [...gl[`uniform${of}fv`].mock.calls.findLast(([at]) => at === name)[1]];

  const names = () => [...playing].map((film) => film.getAttribute('src') ?? film.src);

  it('plays the film of the one somebody is on, again after a breath, and none when nobody is', () => {
    const reel = createReel({ host, cells: () => cells, from: () => [450, 20] });
    reel.setMotion({ reduced: false, paused: false });
    reel.show({ hot: -1, seen: SEEN });
    pass(2500);
    expect(playing.size).toBe(0);
    expect(paints(3000)).toBe(0);

    reel.show({ hot: 1, seen: SEEN });
    pass(400);
    expect(names()).toHaveLength(1);
    expect(names()[0]).toContain(FILMS[1]);
    const [film] = playing;
    expect(film.muted).toBe(true);
    expect(paints(1000)).toBeGreaterThan(30);

    playing.delete(film);
    film.dispatchEvent(new Event('ended'));
    pass(BREATH - 50);
    expect(playing.size).toBe(0);
    pass(100);
    expect(playing.has(film)).toBe(true);

    // To another one: the first goes back to rest and only one is left moving.
    reel.show({ hot: 4, seen: SEEN });
    pass(3000);
    expect(names()).toHaveLength(1);
    expect(names()[0]).toContain(FILMS[4]);
    reel.show({ hot: -1, seen: SEEN });
    pass(3000);
    expect(playing.size).toBe(0);
    expect(paints(3000)).toBe(0);
    reel.destroy();
    expect(host.children).toHaveLength(0);
  });

  it('plays none with the page paused, or for whoever does not want motion, and still fills the disc', () => {
    [{ reduced: true, paused: false }, { reduced: false, paused: true }].forEach((motion) => {
      const reel = createReel({ host, cells: () => cells, from: () => [0, 0] });
      reel.setMotion(motion);
      reel.show({ hot: 2, seen: SEEN });
      pass(1500);
      expect(playing.size).toBe(0);
      expect(said('uFill')).toEqual([0, 0, 1, 0, 0, 0]);
      // And it is all printed from the start.
      expect(said('uPrint')).toEqual(SEEN.map(() => 1));
      expect(paints(2000)).toBe(0);
      reel.destroy();
    });
  });

  it('keeps its films small, and all of them there', () => {
    const file = (address) => fs.statSync(path.join(process.cwd(), 'public', address.replace('/NeuralBI/', ''))).size;
    expect(FILMS).toHaveLength(6);
    FILMS.forEach((address) => { expect(file(address), address).toBeGreaterThan(5000); expect(file(address), address).toBeLessThan(120000); });
    expect(FILMS.reduce((sum, address) => sum + file(address), file(RESTS))).toBeLessThan(560000);
  });

  it('prints each cell once, when it is seen, one after another', () => {
    const reel = createReel({ host, cells: () => cells, from: () => [0, 0] });
    reel.setMotion(live);
    reel.show({ hot: -1, seen: [0, 1, -1, -1, -1, -1] });
    pass(600);
    const [first, second, third] = said('uPrint');
    expect(first).toBeGreaterThan(second);
    expect(second).toBeGreaterThan(0);
    expect(third).toBe(0);
    pass(1500);
    expect(said('uPrint')).toEqual([1, 1, 0, 0, 0, 0]);
    expect(paints(1000)).toBe(0);
    reel.show({ hot: -1, seen: [0, 1, 0, 1, 2, 3] });
    expect(paints(300)).toBeGreaterThan(5);
    pass(2500);
    expect(said('uPrint')).toEqual(SEEN.map(() => 1));
    reel.destroy();
  });

  it('lends the four discs of the lower edge, with their new colour, and prints them again when they have gone', () => {
    const reel = createReel({ host, cells: () => cells, from: () => [0, 0] });
    reel.setMotion(live);
    reel.show({ hot: -1, seen: [0, 0, -1, -1, -1, -1] });
    pass(2500);
    // Not while there is one that nobody has seen yet.
    expect(reel.lend(COLOURS)).toBeNull();
    reel.show({ hot: -1, seen: SEEN });
    pass(2500);
    const given = reel.lend(COLOURS);
    expect(given.discs).toHaveLength(4);
    expect(given.edge).toBe(600);
    expect(given.discs[0]).toEqual({ x: 240, y: 155.6, r: 112 });
    // They are lent once.
    expect(reel.lend(COLOURS)).toBeNull();
    pass(600);
    expect(said('uTint', 4).slice(0, 4).map((v) => Math.round(v * 1000) / 1000)).toEqual([...COLOURS[0], 1]);
    given.put(0, { x: 250, y: 400, r: 224 });
    pass(50);
    expect(said('uGone', 4).slice(0, 4).map((v) => Math.round(v * 10) / 10)).toEqual([10, 244.4, 2, 1]);
    given.done();
    pass(100);
    // It is not there; and after a moment it is printed in its place again.
    expect(said('uGone', 4).slice(0, 4)).toEqual([0, 0, 1, 0]);
    pass(3000);
    expect(said('uGone', 4)).toEqual(Array(6).fill([0, 0, 1, 1]).flat());
    expect(said('uTint', 4)).toEqual(Array(24).fill(0));
    expect(paints(1000)).toBe(0);
    reel.destroy();
  });

  it('leaves the page as it is where there is no graphics card', () => {
    HTMLCanvasElement.prototype.getContext.mockReturnValue(null);
    expect(createReel({ host, cells: () => cells, from: () => [0, 0] })).toBeNull();
    expect(host.children).toHaveLength(0);
  });
});

describe('From the results to the questions', () => {
  it('is nobody who gives when there is nothing to give', () => {
    expect(taken(COLOURS)).toBeNull();
    const stop = lend(() => 'four discs');
    expect(taken(COLOURS)).toBe('four discs');
    const other = lend(() => 'others');
    // The one that has already gone takes nothing from the one that came after it.
    stop();
    expect(taken(COLOURS)).toBe('others');
    other();
    expect(taken(COLOURS)).toBeNull();
  });

  it('takes the discs from where they are, comes out from behind the wall, and says when it is over', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    let see;
    vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe() { see = this.tell; } unobserve() {} disconnect() {} });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1300);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(600);
    const [put, done] = [vi.fn(), vi.fn()];
    const discs = [150, 500, 850, 1200].map((x) => ({ x, y: -200, r: 80 }));
    const stop = lend(() => ({ discs, edge: -90, put, done }));
    const { container } = show(<Discs {...live} />);
    const stage = screen.getByRole('group');
    const said = () => [...container.querySelectorAll('[data-disc] > button > span')].map((one) => Number(one.style.opacity));
    act(() => see([{ isIntersecting: true, intersectionRatio: 0.6, intersectionRect: { height: 500 } }]));
    expect(stage.dataset.falls).toBe('');
    expect(stage.style.clipPath).toContain('-90');
    expect(put.mock.calls.at(-1)).toEqual([3, { x: 1200, y: -200, r: 80 }]);
    // What they say is not read while they come down.
    act(() => vi.advanceTimersByTime(700));
    expect(said()).toEqual([0, 0, 0, 0]);
    expect(done).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1400));
    expect(said()).toEqual([1, 1, 1, 1]);
    act(() => vi.advanceTimersByTime(900));
    expect(done).toHaveBeenCalledTimes(1);
    expect(stage.dataset.falls).toBeUndefined();
    expect(stage.style.clipPath).toBe('');
    stop();
    vi.unstubAllGlobals();
  });
});
