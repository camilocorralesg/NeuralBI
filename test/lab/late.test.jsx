import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTurns } from '../../components/lab/base/captions';
import { createFilm } from '../../components/lab/base/film';
import { createLate } from '../../components/lab/base/late';
import { createHands } from '../../components/lab/encuentro/hand/hands';
import Work from '../../components/lab/encuentro/work/Work';
import { hardwareContext } from '../../components/webglContext';
import { LanguageProvider } from '../../context/LanguageContext';

vi.mock('../../components/webglContext', () => ({ hardwareContext: vi.fn() }));
vi.mock('../../components/lab/encuentro/hand/hands', async (original) => ({ ...await original(), createHands: vi.fn() }));

/** A graphics card that says yes to everything but what `how` changes. */
const card = (how = {}) => new Proxy({ isContextLost: () => false, getExtension: () => ({ loseContext() {} }), getProgramParameter: () => true, getInternalformatParameter: () => [4], ...how }, { get: (it, name) => it[name] ?? (/^[A-Z]/.test(name) ? name : () => ({})) });
const later = () => { let [keep, refuse] = []; const promise = new Promise((yes, no) => { [keep, refuse] = [yes, no]; }); return { promise, keep, refuse }; };
const settle = () => act(async () => { for (let i = 0; i < 12; i += 1) await Promise.resolve(); });

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

describe('Lab: what comes after the first screen', () => {
  it('is fetched once, however many times it is asked for, and tells of it when it is all there', async () => {
    const [one, two, arrive] = [later(), later(), vi.fn()];
    const gets = [vi.fn(() => one.promise), vi.fn(() => two.promise)];
    const late = createLate(gets, arrive);
    [0, 1, 2].forEach(() => late.ask());
    one.keep('a');
    await settle();
    expect(arrive).not.toHaveBeenCalled();
    two.keep('b');
    await settle();
    late.ask();
    expect(arrive).toHaveBeenCalledExactlyOnceWith(['a', 'b']);
    gets.forEach((get) => expect(get).toHaveBeenCalledOnce());
  });

  it('is asked for again when the network fails, but not at once', async () => {
    vi.useFakeTimers({ toFake: ['performance'] });
    const [get, arrive, fail] = [vi.fn(() => Promise.reject(new Error('no network'))), vi.fn(), vi.fn()];
    const late = createLate([get], arrive, fail);
    late.ask();
    await settle();
    late.ask();
    expect([get.mock.calls.length, late.fails, fail.mock.calls.length]).toEqual([1, 1, 1]);
    vi.advanceTimersByTime(2000);
    get.mockResolvedValueOnce('there');
    late.ask();
    await settle();
    expect(arrive).toHaveBeenCalledExactlyOnceWith(['there']);
  });

  it('is told to nobody once the page has gone', async () => {
    const [one, arrive] = [later(), vi.fn()];
    const late = createLate([() => one.promise], arrive);
    late.ask();
    late.destroy();
    one.keep('a');
    await settle();
    expect(arrive).not.toHaveBeenCalled();
  });
});

describe('Lab: the first load', () => {
  const home = path.resolve(__dirname, '../../components/lab');
  /** Every file that comes with another one: what it imports by its name, and not what it asks for later. */
  const cameWith = (file, found = new Set()) => {
    if (found.has(file)) return found;
    found.add(file);
    [...fs.readFileSync(file, 'utf8').matchAll(/^(?:import|export|\}) .*?from '(\.[^']+)'/gm)].forEach(([, to]) => {
      const at = ['', '.js', '.jsx'].map((end) => path.resolve(path.dirname(file), to) + end).find((one) => /\.jsx?$/.test(one) && fs.existsSync(one));
      if (at?.startsWith(home)) cameWith(at, found);
    });
    return found;
  };
  const short = (file) => path.relative(home, file).replaceAll('\\', '/');
  const pages = ['services', 'phases', 'integrations'].flatMap((folder) => fs.globSync(`encuentro/${folder}/*/*.jsx`, { cwd: home })).concat(fs.globSync('encuentro/{sectors,questions,closing,blueprint,results}/**/*.jsx', { cwd: home })).map((file) => path.join(home, file));

  it('has the engine of the opening, and none of the sections that go on from it', () => {
    const [own, later] = [pages.map((file) => [...cameWith(file)].map(short)), /^(?:words\/industries\/\w+-products|encuentro\/products\/.+|encuentro\/sectors\/story\/wall|encuentro\/paper\/\w+|encuentro\/results\/(?:quiet|moving\/reel)|encuentro\/closing\/(?:meet|touch|dusk)|encuentro\/(?:services|phases|integrations)\/.*(?:engine|shaders|tiles|rest|story|untangled|telling|paint|pen|landing|plain|flow|layout|outline|tones|trail|drawings|sheet|turn|looks|lines|scenes\/\w+|ways\/\w+))\.js$/];
    expect(pages.length).toBeGreaterThan(10);
    expect(own.flat().filter((file) => later.test(file))).toEqual([]);
    expect(own.filter((files) => files.includes('encuentro/work/engine.js')).length).toBeGreaterThanOrEqual(6);
    // What they weigh is looked at in the build; this is why it stays where it is.
    pages.forEach((file, i) => expect(own[i].filter((one) => /^encuentro\/(services|phases)\/.*plan\.js$/.test(one)).map((one) => fs.statSync(path.join(home, one)).size).reduce((sum, size) => sum + size, 0), short(file)).toBeLessThan(500));
  });
});

describe('Lab: the words of a section whose picture has not come', () => {
  const place = (element, top) => vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top });
  const seen = (names) => names.map((name) => document.querySelector(`[data-caption="${name}"]`).style.getPropertyValue('--seen'));

  it('are read one at a time, where the page is, and given back as they were', () => {
    document.body.innerHTML = '<section><h2 data-mark="title" data-caption="title"></h2><nav data-caption="dock"></nav><div data-mark="a"><p data-caption="a"></p></div><div data-mark="b"><p data-caption="b"></p></div></section><section><div data-mark="row"><p data-caption="x"></p><p data-caption="y"></p></div></section>';
    const names = ['title', 'a', 'b', 'x', 'y', 'dock'];
    const turns = createTurns([...document.querySelectorAll('section')]);
    const at = (title, a, b, row) => { Object.entries({ title, a, b, row }).forEach(([mark, top]) => place(document.querySelector(`[data-mark="${mark}"]`), top)); turns.update(900); };
    at(100, 700, 1600, 2500);
    // Of several that share the same place, the first. What belongs to no piece of the page is always there.
    expect(seen(names)).toEqual(['1', '0', '0', '1', '0', '']);
    at(-500, 100, 1000, 1900);
    expect(seen(names)).toEqual(['0', '1', '0', '1', '0', '']);
    at(-1500, -900, 0, 900);
    expect(seen(names)).toEqual(['0', '0', '1', '1', '0', '']);
    turns.destroy();
    expect(seen(names)).toEqual(['', '', '', '', '', '']);
  });
});

describe('Lab: a film that is given more shaders while it runs', () => {
  let host;
  const film = (gl) => { hardwareContext.mockReturnValue(gl); return createFilm(host, { programs: { own: ['', ''] }, develop: '' }); };
  beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] }); host = document.body.appendChild(document.createElement('div')); });

  it('goes on with its picture, and says when they can be used', async () => {
    let slow = false;
    const gl = card({ getExtension: (name) => (name === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 'DONE' } : {}), getProgramParameter: (_, what) => what !== 'DONE' || !slow });
    const made = film(gl);
    vi.advanceTimersByTime(50);
    expect(made.live).toBe(true);
    slow = true;
    const there = vi.fn();
    made.add({ more: ['', ''] }).then(there);
    vi.advanceTimersByTime(200);
    await settle();
    expect(there).not.toHaveBeenCalled();
    expect(made.ink.more).toBeUndefined();
    slow = false;
    vi.advanceTimersByTime(50);
    await settle();
    expect(there).toHaveBeenCalledOnce();
    expect(made.ink.more.use).toBeTypeOf('function');
    // Two with one name would paint a thing with the other's.
    expect(() => made.add({ own: ['', ''] })).toThrow(/own/);
  });

  it('lets the picture go when one of them is broken, and says nothing when the card was taken away', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const loseContext = vi.fn();
    let [linked, lost] = [true, false];
    const gl = card({ getExtension: () => ({ loseContext }), isContextLost: () => lost, getProgramParameter: (_, what) => what !== 'LINK_STATUS' || linked, getShaderInfoLog: () => '', getProgramInfoLog: () => 'broken' });
    const made = film(gl);
    vi.advanceTimersByTime(50);
    const there = vi.fn();
    linked = false;
    made.add({ more: ['', ''] }).then(there);
    vi.advanceTimersByTime(50);
    expect(said).toHaveBeenCalledOnce();
    expect(loseContext).toHaveBeenCalledOnce();
    lost = true;
    made.add({ other: ['', ''] }).then(there);
    vi.advanceTimersByTime(50);
    await settle();
    expect(there).not.toHaveBeenCalled();
    expect(said).toHaveBeenCalledOnce();
  });
});

describe('Lab: «Encuentro» goes on from the panel with what comes later', () => {
  const HIGH = 900;
  /** How far down each piece of the page is, in screens. */
  const DOWN = { hero: 0, cross: 1, title: 1.8, one: 2.2, two: 4.1, three: 6, services: 8, powerBi: 9, powerApps: 10 };
  let frames;
  let tops;
  const run = async (times = 3) => { for (let i = 0; i < times; i += 1) { act(() => { vi.advanceTimersByTime(20); }); await settle(); } };
  const go = async (screens) => { tops = screens; act(() => { window.dispatchEvent(new Event('scroll')); }); await run(); };

  /** A section after the panel that says what it was asked. */
  function section() {
    const said = { pick: vi.fn(), measure: vi.fn(), words: vi.fn() };
    const make = vi.fn(() => ({ gone: (state) => state.through('services', 1, 0.5), measure: said.measure, words: said.words, set() {}, block: (_, before) => before(), view: { spin: [0, 0, 0, 1], cell: 20, lamp: [0, -1, 0], at: [0, 0, 0], reach: 200, gloss: [0, 0, 0], pool: [0, 0, 0], far: 200, floor: { up: [0, 0, 1], at: [0, 0, 0], fade: 20, much: 0 } }, api: { pick: said.pick } }));
    make.programs = { more: ['', ''] };
    return { make, said };
  }
  const page = async (get) => {
    let engine = null;
    const { container } = render(
      <LanguageProvider>
        <Work sequels={[get]}>{(held) => { engine = held; return <section><h2 data-mark="services" data-caption="services">.</h2><article data-mark="powerBi"><p data-caption="powerBi">.</p></article><article data-mark="powerApps"><p data-caption="powerApps">.</p></article></section>; }}</Work>
      </LanguageProvider>,
    );
    await run();
    return { container, tell: (...what) => engine.current.tell(...what), stage: container.querySelector('canvas').closest('div').parentElement };
  };
  const seen = (container) => ['services', 'powerBi', 'powerApps'].map((name) => container.querySelector(`[data-caption="${name}"]`).style.getPropertyValue('--seen'));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    [frames, tops] = [0, 0];
    localStorage.setItem('neuralbi_lang', 'es');
    vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe(target) { if (target.tagName !== 'A') this.tell([{ isIntersecting: true, target }], this); } unobserve() {} disconnect() {} });
    hardwareContext.mockReset().mockImplementation(() => card({ clear: () => { frames += 1; } }));
    createHands.mockReturnValue({ ready: true, fit() {}, draw() {}, cast() {}, destroy() {}, dots: { texture: {}, width: 1, height: 1 }, lit: { texture: {}, width: 1, height: 1 } });
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => HIGH });
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 1440 });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function box() {
      const top = ((DOWN[this.dataset?.mark] ?? 0) - tops) * HIGH;
      return { left: 0, top, right: 1440, bottom: top + HIGH, width: 1440, height: HIGH };
    });
  });
  afterEach(() => { delete HTMLElement.prototype.clientHeight; delete HTMLElement.prototype.clientWidth; });

  it('waits for the opening to be at rest, or for the page to leave it', async () => {
    const { make } = section();
    const get = vi.fn(() => Promise.resolve(make));
    await page(get);
    await run(20);
    expect(frames).toBeGreaterThan(0);
    expect(get).not.toHaveBeenCalled();
    await run(200);
    expect(get).toHaveBeenCalledOnce();
    expect(make).toHaveBeenCalledOnce();

    const other = vi.fn(() => Promise.resolve(section().make));
    await page(other);
    expect(other).not.toHaveBeenCalled();
    await go(1);
    await run(20);
    expect(other).toHaveBeenCalledOnce();
  });

  it('leaves the words alone where the picture has not come, and tells it then all that the page said', async () => {
    const { make, said } = section();
    const coming = later();
    const { container, stage, tell } = await page(() => coming.promise);
    await go(6.2);
    expect(stage.dataset.waits).toBeUndefined();
    await go(9.2);
    expect(stage.dataset.waits).toBe('');
    expect(seen(container)).toEqual(['0', '1', '0']);
    tell('pick', 1);
    tell('pick', 2);
    coming.keep(make);
    await run();
    expect(stage.dataset.waits).toBeUndefined();
    expect(seen(container)).toEqual(['', '', '']);
    expect(said.pick).toHaveBeenCalledExactlyOnceWith(2);
    expect(said.measure.mock.calls[0][0].where('services')).toBeCloseTo(-1.2);
    expect(said.words).toHaveBeenCalled();
    tell('pick', 0);
    expect(said.pick).toHaveBeenLastCalledWith(0);
  });

  it('leaves the page as without a GPU if it never comes, but only to who has got there', async () => {
    const get = vi.fn(() => Promise.reject(new Error('no network')));
    const { container, stage } = await page(get);
    await go(3);
    await run(500);
    expect(get.mock.calls.length).toBeGreaterThan(3);
    expect(stage.dataset.flat).toBeUndefined();
    await go(8.5);
    await run(60);
    expect(stage.dataset.flat).toBe('true');
    expect(container.querySelector('canvas')).toBeNull();
    expect(seen(container)).toEqual(['', '', '']);
  });
});
