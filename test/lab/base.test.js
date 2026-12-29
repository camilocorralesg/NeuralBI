import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCaptions } from '../../components/lab/base/captions';
import { lamp, lamps } from '../../components/lab/base/colours';
import { inkOf } from '../../components/lab/base/places';
import { createScene } from '../../components/lab/base/scene';
import { whole } from '../../components/lab/base/whole';
import { INK } from '../../components/lab/encuentro/world';

// What the film's curve and the screen make of a light.
const shown = (light) => light.map((value) => {
  const linear = 1 - Math.exp(-value);
  return Math.round((linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055) * 255);
});
const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });

describe('What the whole site uses: light', () => {
  it('gives every colour back as it was written, once the film has developed it', () => {
    ['#040c08', '#aef238', '#12915a', '#0a8268', '#7f7f7f'].forEach((hex) => {
      const wanted = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
      shown(lamp(hex)).forEach((value, i) => expect(Math.abs(value - wanted[i]), hex).toBeLessThanOrEqual(1));
    });
    expect(lamps({ uTint: '#ffffff', uHalo: 0.2 }).uHalo).toBe(0.2);
  });

  it('writes its lights in the green family of the brand', () => {
    // Nothing but NeuralBI's own colours: in every light, green is the channel that leads (or it is grey, or white).
    Object.entries(INK).forEach(([name, [red, green, blue]]) => expect(green, name).toBeGreaterThanOrEqual(Math.max(red, blue) - 1e-6));
  });
});

describe('What the whole site uses: words', () => {
  it('never breaks a compound at its hyphen, and leaves the rest as it is written', () => {
    expect(whole('componentes React pro-code hechos para usted')).toBe('componentes React pro-\u2060code hechos para usted');
    expect(whole('Agentes que actúan sobre sus datos')).toBe('Agentes que actúan sobre sus datos');
  });

  it('keeps a short word, or one that denies, with the next', () => {
    const lines = (text) => whole(text).split(' ').map((piece) => piece.replaceAll('\u00a0', ' '));
    expect(lines('En producción en semanas, no en trimestres')).toEqual(['En producción', 'en semanas,', 'no en trimestres']);
    expect(lines('In production in weeks, not in quarters')).toEqual(['In production', 'in weeks,', 'not in quarters']);
    expect(lines('de 2 a 8 semanas')).toEqual(['de 2', 'a 8', 'semanas']);
    expect(lines('Notas sinceras')).toEqual(['Notas', 'sinceras']);
  });

  it('measures a text by its lines, not by the room around them, and leaves out what nobody sees', () => {
    const lines = new Map();
    const element = (place, { text = '', children = [], wide = place.width, of = [] } = {}) => {
      const made = { textContent: text, children, offsetWidth: wide, getBoundingClientRect: () => place };
      lines.set(made, of);
      return made;
    };
    let picked = null;
    const range = vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents: (node) => { picked = node; }, getClientRects: () => lines.get(picked) });
    const found = [
      element(box(0, 100, 900, 60), { text: 'Dos renglones', of: [box(300, 100, 300, 30), box(320, 130, 200, 30)] }),
      element(box(400, 200, 100, 50), { text: 'Un botón', children: [{}] }),
      element(box(10, 900, 1, 1), { text: 'Solo para un lector', of: [box(10, 900, 400, 20)] }),
    ];
    const root = { getBoundingClientRect: () => box(10, -200, 1000, 4000), querySelectorAll: () => found };
    expect(inkOf(root, 'p')).toEqual([290, 300, 590, 450]);
    root.querySelectorAll = () => [found[2]];
    expect(inkOf(root, 'p')).toBeNull();
    range.mockRestore();
  });
});

describe('What the whole site uses: one picture behind several screens of page', () => {
  let page;
  let frames;
  const settle = () => { const wave = [...frames]; frames.length = 0; wave.forEach((call) => call(performance.now())); };
  const scrollTo = (y) => { page.scroll = y; window.dispatchEvent(new Event('scroll')); settle(); };

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (call) => { frames.push(call); return frames.length; });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.stubGlobal('IntersectionObserver', undefined);
    page = { scroll: 0 };
    document.body.innerHTML = '<div id="root"><div id="stage"></div><section data-mark="hero"></section><section data-mark="why"></section></div>';
    const place = (selector, top, height) => { document.querySelector(selector).getBoundingClientRect = () => box(0, top - page.scroll, 1000, height); };
    place('#root', 0, 4000);
    place('[data-mark="hero"]', 0, 800);
    place('[data-mark="why"]', 1600, 2400);
    const stage = document.querySelector('#stage');
    Object.defineProperties(stage, { clientWidth: { value: 1000 }, clientHeight: { value: 800 } });
    stage.getBoundingClientRect = () => box(0, 0, 1000, 800);
  });

  const make = (more = {}) => {
    const seen = [];
    const scene = createScene({ root: document.querySelector('#root'), stage: document.querySelector('#stage'), frame: (state) => seen.push(state.where('why', true)), ...more });
    settle();
    return { scene, seen, state: scene.state };
  };

  it('says where each marked piece is, in screens, and how far it has gone', () => {
    const { scene, state } = make();
    expect(state.where('why', true)).toBe(2);
    expect(state.where('nothing')).toBe(9);
    scrollTo(1200);
    expect(state.where('why', true)).toBe(0.5);
    expect(state.through('why', 1, 0, true)).toBe(0.5);
    expect(state.through('why', 0.4, 0, true)).toBe(0);
    scene.destroy();
  });

  it('takes a stuck section away with the page, and not before', () => {
    const { scene, state } = make();
    // Its foot is at 4000: with a screen of 800 it starts to leave at 3200.
    [[0, 0], [3200, 0], [3300, 100], [3600, 400]].forEach(([y, gone]) => { scrollTo(y); expect(state.lift('why'), `at ${y}`).toBe(gone); });
    expect(state.lift('nothing')).toBe(0);
    scene.destroy();
  });

  it('says where the page ends, also once the next thing is coming up over the picture', () => {
    Object.defineProperty(document.querySelector('#root'), 'offsetHeight', { value: 4000 });
    const { scene, state } = make();
    [[0, 4000], [3200, 800], [3600, 400]].forEach(([y, foot]) => { scrollTo(y); expect(state.foot(), `at ${y}`).toBe(foot); });
    scene.destroy();
  });

  it('goes from one finished picture to the next for whoever asked for less motion', () => {
    const { scene, state } = make();
    scene.setMotion({ reduced: true, paused: false });
    settle();
    [[1200, 1], [1190, 0]].forEach(([y, share]) => { scrollTo(y); expect(state.through('why', 1, 0)).toBe(share); });
    scene.destroy();
  });

  it('gives the hand to the picture, but never the press of a button', () => {
    const onDown = vi.fn();
    const { scene, state } = make({ onDown });
    const root = document.querySelector('#root');
    root.dispatchEvent(new PointerEvent('pointermove', { clientX: 250, clientY: 200, pointerType: 'mouse', bubbles: true }));
    settle();
    expect(state.goal).toEqual({ x: 0.25, y: 0.25 });
    const button = document.createElement('button');
    document.querySelector('[data-mark="hero"]').append(button);
    button.dispatchEvent(new PointerEvent('pointerdown', { clientX: 10, clientY: 10, bubbles: true }));
    expect(onDown).not.toHaveBeenCalled();
    document.querySelector('[data-mark="hero"]').dispatchEvent(new PointerEvent('pointerdown', { clientX: 500, clientY: 400, bubbles: true }));
    expect(onDown.mock.calls[0][0]).toEqual({ x: 0.5, y: 0.5 });
    // A finger that only goes by scrolls the page: it does not move the picture.
    root.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true }));
    root.dispatchEvent(new PointerEvent('pointermove', { clientX: 900, clientY: 700, pointerType: 'touch', bubbles: true }));
    settle();
    expect(state.goal).toBe(null);
    scene.destroy();
  });
});

describe('What the whole site uses: words that change in place', () => {
  it('takes one away before the next one comes', () => {
    document.body.innerHTML = '<div id="root"><p data-caption="one"></p><p data-caption="two"></p></div>';
    const root = document.querySelector('#root');
    const captions = createCaptions(root, { one: ['one', 'two'], two: ['two'] });
    const seen = (name) => Number(root.querySelector(`[data-caption="${name}"]`).style.getPropertyValue('--seen'));
    for (let gone = 0; gone < 3; gone += 0.02) {
      const at = { one: 1 - gone, two: 2.4 - gone };
      captions.update({ through: (mark, from, to) => Math.min(1, Math.max(0, (from - at[mark]) / (from - to))) });
      // Never two at once.
      expect(Math.min(seen('one'), seen('two')), `gone ${gone.toFixed(2)}`).toBe(0);
    }
    expect([seen('one'), seen('two')]).toEqual([0, 1]);
    // And what is not read is not pressed.
    expect(['one', 'two'].map((name) => root.querySelector(`[data-caption="${name}"]`).style.pointerEvents)).toEqual(['none', '']);
  });
});
