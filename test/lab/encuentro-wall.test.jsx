import fs from 'fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createField, hillAt, lightAt } from '../../components/lab/encuentro/foot/field';
import { createJoint } from '../../components/lab/encuentro/integrations/calm/joint';
import { COLOUR, DRAWINGS, faceOf, HIGH as TALL, INK, PICTURES, wallOf, WIDE } from '../../components/lab/encuentro/sectors/story/tiles';
import { createWall, WALL } from '../../components/lab/encuentro/sectors/story/wall';

const read = (file) => fs.readFileSync(`components/lab/encuentro/${file}`, 'utf8');
const HIGH = 900;
/** A pen that draws nothing, and keeps what it was asked. */
const pen = () => { const asked = []; return new Proxy({ asked }, { get: (it, name) => it[name] ?? ((...what) => { asked.push([name, ...what]); }), set: (it, name, value) => { it[name] = value; return true; } }); };
let given;

beforeEach(() => {
  given = pen();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => given);
  vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe(target) { this.tell([{ isIntersecting: true, intersectionRatio: 1, target }], this); } unobserve() {} disconnect() {} });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: HIGH });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

/** An element that is where it is told, in its section and on the screen. */
const put = (element, [x, y, w, h], over = () => 0) => {
  Object.entries({ offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h, clientWidth: w }).forEach(([name, value]) => Object.defineProperty(element, name, { configurable: true, value }));
  element.getBoundingClientRect = () => ({ left: x, top: y + over(), width: w, height: h, right: x + w, bottom: y + over() + h });
  return element;
};
const run = (ms) => vi.advanceTimersByTime(ms);

describe('What the integrations tell who comes after them', () => {
  it('says each change once, to whoever still hears', () => {
    const joint = createJoint();
    const hear = vi.fn();
    const stop = joint.hear(hear);
    expect(joint.day).toBe(true);
    joint.set({ day: false });
    joint.set({ day: false });
    expect(hear).toHaveBeenCalledOnce();
    stop();
    joint.set({ day: true });
    expect(hear).toHaveBeenCalledOnce();
    expect(joint.day).toBe(true);
  });

  it('keeps in the dark what comes after them until it is day there, but for who gets to it with the keyboard', () => {
    const css = read('integrations/calm/Calm.module.css');
    expect(css).toMatch(/\.panel\[data-live\]:not\(\[data-laid\], \[data-plain\]\) \+ \.after:not\(:focus-within\) \{ opacity: 0; \}/);
    // Without a graphics card there is no night: nothing waits.
    expect(read('integrations/calm/Calm.jsx')).toMatch(/onPlain: \(\) => \{ joint\.set\(\{ day: true \}\)/);
    expect(read('integrations/calm/engine.js')).toMatch(/joint\?\.set\(\{ day: Boolean\(next\.day\) \}\)/);
  });
});

describe('The wall of tiles between the integrations and the industries', () => {
  /** The section at 1440 by 900, with its top at `at.y` on the screen. The products are from 170 to 725. */
  function scene(how = {}) {
    const at = { y: HIGH };
    const over = () => at.y;
    document.body.innerHTML = '<section><canvas></canvas><div data-stage=""></div><button></button></section>';
    const section = put(document.querySelector('section'), [0, 0, 1440, 1000], over);
    const stage = put(document.querySelector('[data-stage]'), [0, 170, 1440, 555], over);
    const joint = createJoint();
    joint.set({ day: false });
    const [onPoint, onHold, onCovered] = [vi.fn(), vi.fn(), vi.fn()];
    const wall = createWall({ section, canvas: document.querySelector('canvas'), stage, joint, onPoint, onHold, onCovered });
    wall.setMotion({ reduced: false, paused: false, ...how });
    wall.show({ sector: 0, colour: '#f2c811' });
    const go = (x, y) => { const event = new Event('pointermove', { bubbles: true }); Object.assign(event, { pointerType: 'mouse', clientX: x, clientY: y }); stage.dispatchEvent(event); };
    return { at, section, stage, joint, wall, onPoint, onHold, onCovered, go };
  }
  /** Runs until the wall is in a phase, and says how long it took. */
  const until = (wall, phase, most = 9000) => { let ms = 0; while (wall.phase !== phase && ms < most) { run(50); ms += 50; } return ms; };

  it('does not begin while it is night in the integrations, comes with who looks, asks, and opens by itself', () => {
    const { at, section, joint, wall, onHold } = scene();
    run(2000);
    expect(wall.phase).toBe('before');
    expect('said' in section.dataset).toBe(false);
    expect(onHold).toHaveBeenLastCalledWith(true);
    joint.set({ day: true });
    run(1500);
    expect(wall.phase).toBe('before');
    // At the edge of the screen it only gets as far as what is seen.
    at.y = 700;
    run(2500);
    expect(wall.phase).toBe('comes');
    at.y = 20;
    until(wall, 'asks');
    expect('said' in section.dataset).toBe(true);
    expect(onHold).toHaveBeenLastCalledWith(true);
    const waited = until(wall, 'opens');
    expect(waited).toBeGreaterThan(WALL.ASKS * 900);
    expect(waited).toBeLessThan(WALL.ASKS * 1000 + 600);
    expect(onHold).toHaveBeenLastCalledWith(false);
    expect(until(wall, 'open')).toBeLessThan(2200);
    // Coming back up does not bring it again.
    at.y = HIGH;
    run(800);
    at.y = 0;
    run(800);
    expect(wall.phase).toBe('open');
    wall.destroy();
    expect([section.dataset.wall, section.dataset.said]).toEqual([undefined, undefined]);
  });

  it('comes whole on a screen where the last of it is not seen', () => {
    const { at, joint, wall } = scene();
    joint.set({ day: true });
    at.y = 340;
    expect(until(wall, 'asks', 4000)).toBeLessThan(4000);
  });

  it('opens for whoever goes on without choosing: under a closed wall there would be nothing', () => {
    const { at, joint, wall } = scene();
    joint.set({ day: true });
    at.y = 700;
    run(1000);
    at.y = 0;
    until(wall, 'asks');
    run(200);
    // It has gone out by the top a little, and then as much as to see what comes after it.
    at.y = -200;
    run(100);
    expect(wall.phase).toBe('asks');
    at.y = -290;
    expect(until(wall, 'opens')).toBeLessThan(150);
  });

  it('is for who points: the industry under the pointer is lit, it waits for them, and it opens from the one they choose', () => {
    const { at, joint, wall, onPoint, go } = scene();
    run(60);
    joint.set({ day: true });
    at.y = 0;
    until(wall, 'asks');
    go(500, 400);
    go(510, 420);
    expect(onPoint).toHaveBeenCalledExactlyOnceWith(1);
    run(2000);
    go(1300, 400);
    expect(onPoint).toHaveBeenLastCalledWith(3);
    run(1000);
    expect(wall.phase).toBe('asks');
    wall.choose(3);
    expect(wall.phase).toBe('opens');
    expect(wall.closed).toBe(false);
    // Once it is open the pointer is of the products.
    onPoint.mockClear();
    until(wall, 'open');
    go(500, 400);
    expect(onPoint).not.toHaveBeenCalled();
  });

  it('covers the products while they change for the ones of another industry, and opens again', () => {
    const { at, joint, wall, onCovered, onHold } = scene();
    run(60);
    joint.set({ day: true });
    at.y = 0;
    until(wall, 'open');
    expect(wall.cover(2, 1100)).toBe(true);
    expect(onHold).toHaveBeenLastCalledWith(true);
    expect(onCovered).not.toHaveBeenCalled();
    until(wall, 'covered');
    expect(onCovered).toHaveBeenCalledOnce();
    expect(until(wall, 'open')).toBeLessThan(2400);
    // Whoever changes their mind half way finds the last one they asked for.
    wall.cover(0, 900);
    run(150);
    wall.cover(1, 1000);
    until(wall, 'open');
    expect(onCovered).toHaveBeenCalledTimes(2);
  });

  it('is not there for whoever does not want motion, has paused it, gets there at once or goes in with the keyboard', () => {
    const still = scene({ reduced: true });
    run(60);
    expect([still.wall.phase, still.wall.cover(1, 100)]).toEqual(['open', false]);
    expect('said' in still.section.dataset).toBe(true);
    const stopped = scene({ paused: true });
    run(60);
    expect(stopped.wall.phase).toBe('open');
    const jump = scene();
    jump.at.y = -200;
    run(60);
    expect(jump.wall.phase).toBe('open');
    const keys = scene();
    keys.joint.set({ day: true });
    keys.at.y = 100;
    run(300);
    keys.section.querySelector('button').focus();
    run(60);
    expect(keys.wall.phase).toBe('open');
  });

  it('has a drawing for each industry, whole in its part of the wall and with room for its name, on any screen', () => {
    DRAWINGS.forEach((draw) => Array.from({ length: PICTURES }, (_, f) => draw(f)).forEach((rows) => { expect(rows).toHaveLength(TALL); rows.forEach((row) => expect(row).toMatch(new RegExp(`^[#+.]{${WIDE}}$`))); }));
    // The one that is lit moves, and the others are still.
    DRAWINGS.forEach((_, k) => {
      const seen = (lit) => new Set(Array.from({ length: PICTURES }, (__, f) => Array.from({ length: TALL * WIDE }, (___, i) => faceOf(k, f, i % WIDE, Math.floor(i / WIDE), lit)).join('')));
      expect(seen(false).size).toBe(1);
      expect(seen(true).size).toBeGreaterThan(1);
      expect([...seen(true)][0]).toContain(String(COLOUR));
    });
    expect(faceOf(0, 0, -1, 3, true)).toBe(INK);
    [[1440, 555, false], [1920, 666, false], [1024, 456, false], [390, 484, true], [340, 430, true], [768, 620, true]].forEach(([width, high, stands]) => {
      const { cols, rows, side, across, down, spots, middle } = wallOf({ width, high, stands });
      expect(cols * side).toBeCloseTo(width, 6);
      [...spots.map(([x, y], k) => [x, y, [(k % across) * (cols / across), Math.floor(k / across) * (rows / down), cols / across, rows / down]]), [...middle, [0, 0, cols, rows]]].forEach(([x, y, [left, top, w, h]], k) => {
        expect(x).toBeGreaterThanOrEqual(left); expect(x + WIDE).toBeLessThanOrEqual(left + w);
        expect(y).toBeGreaterThanOrEqual(top); expect(y + TALL + (k < 4 ? 3 : 0)).toBeLessThanOrEqual(top + h);
      });
    });
  });

  it('is nothing without a canvas, and the page waits for nobody then', () => {
    HTMLCanvasElement.prototype.getContext.mockReturnValue(null);
    const section = document.createElement('section');
    expect(createWall({ section, canvas: document.createElement('canvas'), stage: section })).toBeNull();
    expect(section.dataset.wall).toBeUndefined();
    const hides = [...read('sectors/story/Story.module.css').matchAll(/\n([^\n{]+)\{[^}]*(?:opacity: 0;|visibility: hidden)[^}]*\}/g)].map(([, rule]) => rule).filter((rule) => rule.startsWith('.section'));
    expect(hides).toHaveLength(3);
    hides.forEach((rule) => expect(rule).toContain('[data-wall'));
  });
});

describe('The blocks of the footer', () => {
  it('follow the hill the footer has', () => {
    expect(hillAt(0)).toBeCloseTo(1 / 140, 3);
    expect(hillAt(1)).toBeCloseTo(1, 3);
    expect(hillAt(-0.4)).toBeCloseTo(hillAt(0.4), 6);
    const down = Array.from({ length: 21 }, (_, i) => hillAt(i / 20));
    expect(down).toEqual([...down].sort((a, b) => a - b));
    expect(read('foot/Foot.jsx')).toContain('M0 140 C 360 140 520 1 720 1 C 920 1 1080 140 1440 140');
  });

  it('are lit at once and go out little by little, and what is far, later', () => {
    expect(lightAt(300, 0)).toBe(0);
    const reach = [100, 300, 700].map((far) => { let age = 0; while (lightAt(far, age) < 0.5 && age < 5) age += 0.01; return age; });
    expect(reach).toEqual([...reach].sort());
    expect(reach[2]).toBeLessThan(1.4);
    expect(lightAt(300, 0.6)).toBeGreaterThan(lightAt(300, 0.9));
    expect(lightAt(300, 3)).toBeLessThan(0.02);
  });

  it('leave the footer as it is when there is no canvas', () => {
    HTMLCanvasElement.prototype.getContext.mockReturnValue(null);
    expect(createField({ foot: document.createElement('footer'), sheet: document.createElement('canvas') })).toBeNull();
  });

  it('leave the closing the room of the hill, the same in both', () => {
    const [foot, closing] = ['foot/Foot.module.css', 'closing/Closing.module.css'].map((file) => read(file).match(/--hill: (clamp\([^;]+\));/)[1]);
    expect(closing).toBe(foot);
  });
});
