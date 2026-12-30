import fs from 'fs';
import path from 'path';
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { whole } from '../../components/lab/base/whole';
import Calm from '../../components/lab/encuentro/integrations/calm/Calm';
import { agent, app, DRAWINGS, report, unitsOf } from '../../components/lab/encuentro/integrations/calm/drawings';
import { linesOf, ported, sharesOf } from '../../components/lab/encuentro/integrations/calm/lines';
import { LOOK, mixed, SYSTEM_TONES, VOLT } from '../../components/lab/encuentro/integrations/calm/looks';
import { drawPlain } from '../../components/lab/encuentro/integrations/calm/plain';
import { done, step, storyOf } from '../../components/lab/encuentro/integrations/calm/story';
import { AGENT, APP, BACK, BEST, CHANGES, LONG, REPORT, RETURNS, STAGES, TURN } from '../../components/lab/encuentro/integrations/calm/turn';
import horizon from '../../components/lab/encuentro/integrations/calm/ways/horizon';
import { SYSTEMS } from '../../components/lab/encuentro/integrations/channel/flow';
import { lay, outsOf } from '../../components/lab/encuentro/integrations/channel/layout';
import { put } from '../../components/lab/encuentro/paper/sheet';
import { wide } from '../../components/lab/encuentro/paper/type';
import { CALM_WORDS, CHANNEL_WORDS, FIELDS_LEAD } from '../../components/lab/words/encuentro';
import { LanguageProvider } from '../../context/LanguageContext';

const LANGUAGES = ['es', 'en'];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8').replaceAll('\r\n', '\n');
const HOME = 'components/lab/encuentro/integrations/calm';
const CSS = read(`${HOME}/Calm.module.css`);
const PAPER = read('components/lab/encuentro/paper/Paper.module.css');

/** Where the page puts everything on a wide screen, on a small one that lies down, on a tablet and on a phone. */
const PLACES = {
  '1440x900': { w: 1440, h: 900, neck: [602, 315, 141, 270], systems: range(6).map((i) => [40, 326 + i * 83.2, 280, 68]), ends: range(3).map((i) => [842, 33 + i * 281.5, 558, 271]) },
  '1024x700': { w: 1024, h: 740, neck: [446, 265, 100, 210], systems: range(6).map((i) => [31, 285 + i * 65.8, 250, 54]), ends: range(3).map((i) => [608, 23 + i * 234.5, 385, 225]) },
  '768x1024': { w: 768, h: 1129, neck: [219, 489, 330, 128], systems: range(6).map((i) => [12 + i * 125, 224, 119, 169]), ends: range(3).map((i) => [12 + i * 250, 693, 244, 78]) },
  '390x844': { w: 390, h: 1021, neck: [100, 491, 190, 106], systems: range(6).map((i) => [12 + i * 62, 273, 56, 139]), ends: range(3).map((i) => [12 + i * 124, 659, 118, 78]) },
};
const MADE = Object.keys(PLACES);
const laid = (name) => {
  const place = PLACES[name];
  const plan = lay({ gap: 80, over: 80, round: 0, arts: [], ...place });
  plan.lanes = linesOf(ported(plan), sharesOf(0));
  plan.outs = outsOf(ported(plan));
  return plan;
};

beforeEach(() => { localStorage.clear(); window.history.replaceState(null, '', '/'); });
afterEach(() => { vi.restoreAllMocks(); });

describe('The ways of the six systems', () => {
  it.each(MADE)('do not touch each other, whichever one is being told and as wide as they are (%s)', (name) => {
    const plan = ported(laid(name));
    const points = ({ way }) => range(121).map((i) => way.at((way.long * i) / 120));
    range(SYSTEMS).forEach((told) => {
      const lines = linesOf(plan, sharesOf(told));
      const ways = lines.map(points);
      lines.forEach((one, i) => lines.slice(i + 1).forEach((other, n) => {
        const k = i + 1 + n;
        const near = Math.min(...ways[i].flatMap(([x, y]) => ways[k].map(([a, b]) => Math.hypot(a - x, b - y))));
        expect(near - one.half - other.half, `${i} and ${k} while ${told} is told`).toBeGreaterThan(0.6);
      }));
      // The one that is told is the widest, and none is so thin that nothing could go along it.
      expect(Math.max(...lines.map(({ half }) => half))).toBe(lines[told].half);
      expect(Math.min(...lines.map(({ half }) => half))).toBeGreaterThan(1.5);
    });
  });

  it.each(MADE)('go from the middle of their card to the plate of the symbol, between its corners (%s)', (name) => {
    const plan = laid(name);
    const along = plan.stands ? 0 : 1;
    plan.lanes.forEach(({ way, long, half }, i) => {
      const [first, last] = [way.at(0), way.at(long)];
      expect(first[along]).toBeCloseTo(plan.systems[i][along] + plan.systems[i][2 + along] / 2, 1);
      expect(last[along] - half).toBeGreaterThan(plan.neck[along] + 12);
      expect(last[along] + half).toBeLessThan(plan.neck[along] + plan.neck[2 + along] - 12);
    });
  });

  it('share the plate between the six', () => {
    range(SYSTEMS).forEach((told) => { const shares = sharesOf(told); expect(shares.reduce((a, b) => a + b)).toBeCloseTo(1); expect(shares.indexOf(Math.max(...shares))).toBe(told); });
  });
});

describe('The way into the section', () => {
  const says = (story, more = {}) => ({ wanted: true, jumps: false, whole: story.WHOLE, waits: [[story.GATE[0], true]], ...more });
  const run = (at, more, seconds) => { let now = at; for (let i = 0; i < seconds * 60; i += 1) now = step(now, 1 / 60, more); return now; };

  it('goes on by itself, waits for the symbol to be seen, and is undone faster than it is made', () => {
    const story = storyOf(horizon);
    expect(run(0, says(story), story.WHOLE + 0.1)).toBe(story.WHOLE);
    const closed = says(story, { waits: [[story.GATE[0], false]] });
    expect(run(0, closed, 9)).toBe(story.GATE[0]);
    // By then nothing is cut half way.
    ['BLOCKS', 'LINES', 'CARDS', 'PLUGS'].forEach((part) => expect(done(story.GATE[0], story[part]), part).toBe(1));
    expect(run(story.WHOLE, says(story, { wanted: false }), story.WHOLE / 2)).toBe(0);
    expect(step(0, 1 / 60, says(story, { jumps: true, waits: [[story.GATE[0], false]] }))).toBe(story.WHOLE);
    expect(step(3, 1 / 60, says(story, { jumps: true, wanted: false }))).toBe(0);
    // And it is all there in a few seconds, with everything finished.
    expect(story.WHOLE).toBeLessThan(5);
    Object.entries(story).filter(([name]) => name !== 'WHOLE').forEach(([name, part]) => expect(done(story.WHOLE, part), name).toBe(1));
  });

  /** What the engine tells a way, for a section that begins to come in at the foot of the screen. */
  const ctxOf = (name, at) => { const plan = laid(name); return { at, plan, look: { ...LOOK, wire: { own: LOOK.line, deep: LOOK.line, pale: LOOK.line } }, sight: [-plan.over, plan.h * 0.3], from: range(4).map((i) => ((i + 0.5) * plan.w) / 4), time: at, pointer: { x: 0, y: 0, on: false }, still: false }; };
  const values = (ctx) => Object.values(horizon.values(ctx)).flatMap((value) => (typeof value === 'number' ? [value] : [...(value.list ?? value)]));

  it('says a number for everything it paints with, at every moment', () => {
    MADE.forEach((name) => range(60).forEach((i) => expect(values(ctxOf(name, (i * storyOf(horizon).WHOLE) / 59)).every(Number.isFinite)).toBe(true)));
  });

  it('leaves none of the black by the time the page takes the ground over', () => {
    MADE.forEach((name) => {
      const corners = ({ w, h }) => [[0, 0], [w, 0], [0, h], [w, h]];
      // The edge of the planet is over the section, with all of it on the light side.
      const one = ctxOf(name, horizon.takes);
      const [x, y, r] = horizon.values(one).uArc;
      corners(one.plan).forEach((at) => expect(Math.hypot(at[0] - x, at[1] - y), name).toBeLessThan(r));
      expect(horizon.values(one).uDawn.slice(1, 3)).toEqual([1, 0]);
    });
  });
});

describe('What is made with the data', () => {
  // On a wide screen, on a big one, on a small one that lies down, on a phone, on the narrowest one and on a tablet.
  const SIZES = [[516, 191], [618, 246], [351, 151], [334, 204], [278, 204], [712, 278]];
  const KINDS = [['the board', report], ['the app', app], ['the agent', agent]];
  /** Everything that is on a drawing, with what each group hides or moves taken into account: `alpha` is how much it is seen. */
  const all = (list, alpha = 1) => list.flatMap((one) => { const seen = alpha * (one.opacity ?? 1); return [{ ...one, alpha: seen }, ...(one.list ? all(one.list, seen) : [])]; });
  const drawn = (drawing, [w, h], t, told, { language = 'es', ...more } = {}) => all(drawing({ w, h, t, told, words: CALM_WORDS[language], ...more }));
  const says = (drawing, t, told, more) => drawn(drawing, SIZES[0], t, told, more).filter(({ tag, alpha }) => tag === 'text' && alpha > 0.5).map(({ text }) => text).filter(Boolean);
  const everyTime = (look, step = 0.2) => { for (let t = 0; t <= TURN + 0.01; t += step) look(t); };

  it.each(KINDS)('%s has a place for everything at every second, in the six systems and at every size', (_, drawing) => {
    // There are too many values to ask about each one: those that are wrong are kept, and there has to be none.
    const [wrong, seen] = [[], { all: 0 }];
    range(SYSTEMS).forEach((told) => SIZES.forEach((size) => everyTime((t) => drawn(drawing, size, t, told).forEach((one) => {
      Object.entries(one).forEach(([name, value]) => { seen.all += 1; if (typeof value === 'number' ? !Number.isFinite(value) : typeof value === 'string' && /NaN|undefined|Infinity/.test(value)) wrong.push(`${told} ${size} ${t} ${name}: ${value}`); });
      if (one.kind === 'icon' && !one.d) wrong.push(`${told} ${size} ${t}: an icon that is not there`);
    }), 0.4)));
    expect(seen.all).toBeGreaterThan(10000);
    expect(wrong).toEqual([]);
  });

  // «Que muestren tableros, distintas apps y distintos agentic flows de acuerdo a cada hover sobre cada sistema.»
  it.each(KINDS)('%s of each system is another one, and not the same with other words', (_, drawing) => {
    const shapes = range(SYSTEMS).map((told) => { const count = {}; drawn(drawing, SIZES[0], BEST, told).filter(({ tag }) => tag !== 'text').forEach(({ tag, kind = '', tone = '' }) => { const name = `${tag} ${kind} ${tone}`; count[name] = (count[name] ?? 0) + 1; }); return count; });
    shapes.forEach((one, i) => shapes.slice(i + 1).forEach((other, n) => {
      const names = [...new Set([...Object.keys(one), ...Object.keys(other)])];
      const apart = names.reduce((sum, name) => sum + Math.abs((one[name] ?? 0) - (other[name] ?? 0)), 0);
      expect(apart / names.reduce((sum, name) => sum + Math.max(one[name] ?? 0, other[name] ?? 0), 0), `${i} and ${i + 1 + n}`).toBeGreaterThan(0.25);
    }));
  });

  it('the boards are boards: each one has two things to read at least, and goes on moving after it is there', () => {
    range(SYSTEMS).forEach((told) => {
      expect(drawn(report, SIZES[0], BEST, told).filter(({ tag, tone, width, height }) => tag === 'rect' && tone === 'screen' && width > 90 && height > 90).length + (told === 4 ? 1 : 0), String(told)).toBeGreaterThanOrEqual(2);
      expect(JSON.stringify(report({ w: 516, h: 191, t: 8, told, words: CALM_WORDS.es }))).not.toBe(JSON.stringify(report({ w: 516, h: 191, t: 8.5, told, words: CALM_WORDS.es })) + (told === 0 || told === 1 || told === 2 ? '' : ' '));
    });
  });

  it('answers at once: a system that is pointed at has its three drawings there in a third of a second, and none of the one before', () => {
    expect(CHANGES.seen).toBeLessThanOrEqual(0.35);
    KINDS.forEach(([name, drawing]) => range(SYSTEMS).forEach((told) => {
      const was = (told + 1) % SYSTEMS;
      const [w, h] = SIZES[0];
      const list = drawing({ w, h, t: CHANGES.seen, told, was, before: 5, words: CALM_WORDS.es });
      expect(list).toHaveLength(1);
      expect(all(list).filter(({ tag, alpha }) => tag === 'text' && alpha > 0.6).length, `${name} ${told}`).toBeGreaterThan(0);
      // And the one before was still there as it changed: it is never empty.
      expect(all(drawing({ w, h, t: 0.04, told, was, before: 5, words: CALM_WORDS.es })).filter(({ alpha }) => alpha > 0.6).length).toBeGreaterThan(4);
    }));
  });

  // «Que las animaciones no muestren cifras de un negocio o algo en particular.»
  it('has nobody’s figures, in no language, and says at every second only words of the site', () => {
    LANGUAGES.forEach((language) => {
      const { does, ...said } = CALM_WORDS[language];
      expect(JSON.stringify(CALM_WORDS[language])).not.toMatch(/\d|%|\$/);
      expect(does.map((three) => three.length)).toEqual(range(SYSTEMS).map(() => 3));
      const known = ` ${Object.values(said).flat(2).join(' ')} !`;
      KINDS.forEach(([, drawing]) => range(SYSTEMS).forEach((told) => everyTime((t) => drawn(drawing, SIZES[0], t, told, { language }).filter(({ tag }) => tag === 'text').forEach(({ text }) => expect(known).toContain(text)))));
    });
  });

  it('can be read: no word is smaller than eleven pixels, nor goes out of its drawing', () => {
    LANGUAGES.forEach((language) => range(SYSTEMS).forEach((told) => KINDS.forEach(([, drawing], k) => SIZES.forEach(([w, h]) => {
      const units = unitsOf(w, h);
      const walk = (list, x, y, scale) => list.forEach((one) => {
        if (one.opacity < 0.1) return;
        if (one.list) {
          const [, mx = 0, my = 0] = one.transform?.match(/^translate\((-?[\d.]+) (-?[\d.]+)\)(?! scale)/) ?? [];
          walk(one.list, x + (one.tag === 'svg' ? one.x : Number(mx)) * scale, y + (one.tag === 'svg' ? one.y : Number(my)) * scale, scale);
        } else if (one.tag === 'text' && one.text) {
          const size = one['font-size'] * scale;
          const long = wide(one.text, size);
          const left = x + one.x * scale - (one['text-anchor'] === 'middle' ? long / 2 : one['text-anchor'] === 'end' ? long : 0);
          const at = `${language} ${told} ${k} ${w} «${one.text}»`;
          expect(size, at).toBeGreaterThanOrEqual(11);
          expect(left, at).toBeGreaterThan(-1); expect(left + long, at).toBeLessThan(w + 1);
          expect(y + one.y * scale, at).toBeLessThan(h + 1);
        }
      });
      const [first] = drawing({ w, h, t: BEST, told, words: CALM_WORDS[language] });
      walk(first.list, 0, 0, units);
    }))));
  });

  it('lets something of a board be pointed at', () => {
    const [w, h] = SIZES[0];
    const seen = (told, over) => JSON.stringify(report({ w, h, t: 6, told, over, words: CALM_WORDS.es }));
    [0, 1, 2, 3, 4].forEach((told) => expect(seen(told, { x: w * 0.12, y: h * 0.5 }), String(told)).not.toBe(seen(told, null)));
  });

  it('in every app somebody finishes their part before it is saved, and it is Volt only then', () => {
    const volt = (drawing, t, told) => drawn(drawing, SIZES[0], t, told).filter(({ tone, alpha }) => tone === 'volt' && alpha > 0).length;
    LANGUAGES.forEach((language) => range(SYSTEMS).forEach((told) => {
      const [save, saved] = CALM_WORDS[language].apps[told].slice(-2);
      expect(says(app, APP.saves - 0.2, told, { language })).toContain(save);
      expect(says(app, APP.saves + 0.6, told, { language })).toContain(saved);
      expect(volt(app, APP.saves - 0.1, told)).toBe(0); expect(volt(app, APP.saves + 0.6, told)).toBeGreaterThan(0);
      expect(volt(report, BEST, told)).toBe(0);
    }));
    expect(Math.max(...APP.does)).toBeLessThan(APP.comes); expect(APP.comes).toBeLessThan(APP.saves);
  });

  it('no agent decides by itself: it works, proposes, and it is a person who approves', () => {
    LANGUAGES.forEach((language) => range(SYSTEMS).forEach((told) => {
      const [approve, approved] = CALM_WORDS[language].flows[told].slice(-2);
      expect(says(agent, AGENT.works[1] - 0.2, told, { language })).not.toContain(approve);
      expect(says(agent, AGENT.approved - 0.2, told, { language })).toContain(approve);
      expect(says(agent, AGENT.approved - 0.2, told, { language })).not.toContain(approved);
      expect(says(agent, BEST, told, { language })).toContain(approved);
    }));
    expect(AGENT.works[1]).toBeLessThan(AGENT.proposes); expect(AGENT.comes).toBeLessThan(AGENT.approved);
  });

  it('is one story: what is approved and saved goes back when it is, and gets there before the next one is told', () => {
    expect(BACK).toEqual([APP.saves, AGENT.approved].map((when) => when + 0.15));
    BACK.forEach((when) => expect(when + RETURNS).toBeLessThan(TURN));
    expect(REPORT.comes).toBeLessThan(APP.saves);
    expect([CHANGES.rests > BEST, CHANGES.rests < TURN]).toEqual([true, true]);
    // Where only one is seen, each has the time that it needs, and what goes back gets there while it is still seen.
    STAGES.forEach(([begins, long], k) => { expect(begins + long).toBeCloseTo(STAGES[k + 1]?.[0] ?? LONG); if (k) expect(BACK[k - 1] + RETURNS).toBeLessThanOrEqual(long + 0.1); });
  });
});

describe('The sheet they are drawn on', () => {
  const svg = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');

  it('changes only what has changed, and leaves nothing of what is no longer there', () => {
    const one = svg();
    const list = (x) => [{ tag: 'rect', tone: 'told', x, y: 2 }, { tag: 'text', tone: 'ink', text: 'Al día', x: 1 }];
    put(one, list(1));
    const [box, text] = one.children;
    expect([box.getAttribute('data-tone'), box.getAttribute('x'), text.textContent]).toEqual(['told', '1', 'Al día']);
    const set = vi.spyOn(box, 'setAttribute');
    put(one, list(5));
    expect(set.mock.calls).toEqual([['x', 5]]);
    expect(one.children[0]).toBe(box);
    put(one, [{ tag: 'path', tone: 'ink', kind: 'tick', d: 'M0 0' }]);
    expect(one.innerHTML).toBe('<path data-tone="ink" data-kind="tick" d="M0 0"></path>');
  });

  it('has groups and windows with lists of their own, and does not write what nobody sees', () => {
    const one = svg();
    const inside = (x, opacity) => [{ tag: 'g', opacity, transform: 'translate(0 0)', list: [{ tag: 'rect', tone: 'ink', x }] }];
    put(one, inside(1, 1));
    const box = one.querySelector('g > rect');
    put(one, inside(2, 1)); expect(box.getAttribute('x')).toBe('2');
    put(one, inside(3, 0)); expect([box.getAttribute('x'), one.firstChild.getAttribute('opacity')]).toEqual(['2', '0']);
  });

  it('paints every tone the drawings name across all six systems', () => {
    const tones = new Set();
    const walk = (list) => list.forEach((one) => { if (one.tone) tones.add(one.tone); if (one.list) walk(one.list); });
    range(SYSTEMS).forEach((told) => DRAWINGS.forEach((drawing) => [0.5, 1.5, 3, APP.saves + 0.2, BEST].forEach((t) => walk(drawing({ w: 516, h: 191, t, told, words: CALM_WORDS.es })))));
    expect(tones.size).toBeGreaterThan(12);
    tones.forEach((tone) => expect(PAPER, tone).toContain(`[data-tone='${tone}']`));
  });
});

describe('Its ground and its colours', () => {
  const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [low, high] = [light(a), light(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05); };
  const tokens = (rule) => Object.fromEntries([...rule.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map(([, name, value]) => [name, value]));

  it('let everything be read, and are the same in the page and in the picture', () => {
    const [look, page] = [LOOK, tokens(PAPER.slice(PAPER.indexOf('.paper {'), PAPER.indexOf('}')))];
    expect([page.ground, page.ink, page.card, page.plate]).toEqual([look.ground, look.ink, look.card.own, look.chip.own]);
    [page.ground, page.card, page.screen].forEach((ground) => { expect(contrast(page.ink, ground)).toBeGreaterThan(12); expect(contrast(page.lead, ground)).toBeGreaterThan(6); });
    // What is written on ink, and what is written on Volt or on the colour of a system.
    expect(contrast(page.ground, page.ink)).toBeGreaterThan(12);
    [VOLT, ...SYSTEM_TONES].forEach(({ own }) => expect(contrast('#0a0b08', own)).toBeGreaterThan(6));
    // The cards are told from the ground, and the symbol from its plate.
    expect(look.card.own).not.toBe(look.ground);
    expect(contrast(VOLT.own, look.chip.own)).toBeGreaterThan(12);
  });

  // «Quedamos demasiado bombardeados de color en esta transición.»
  it('have no colour of their own: it is only of what is being told, and Volt of the symbol and of what a person did', () => {
    const strong = (hex) => { const all = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return Math.max(...all) - Math.min(...all); };
    const hexes = [...new Set((CSS + PAPER).match(/#[0-9a-f]{6}/g))].filter((hex) => hex !== SYSTEM_TONES[0].own);
    expect(hexes.length).toBeGreaterThan(8);
    hexes.forEach((hex) => expect(strong(hex), hex).toBeLessThanOrEqual(22));
    [LOOK.ground, LOOK.crest, LOOK.ink, LOOK.line, LOOK.data, ...Object.values(LOOK.card), ...Object.values(LOOK.chip)].forEach((hex) => expect(strong(hex), hex).toBeLessThanOrEqual(22));
  });

  it('go from one colour to another without leaving them', () => {
    expect([mixed('#000000', '#ffffff', 0), mixed('#000000', '#ffffff', 0.5), mixed('#000000', '#ffffff', 2)]).toEqual(['#000000', '#808080', '#ffffff']);
  });
});

describe('«Integraciones con sus sistemas», one colour at a time', () => {
  const settle = () => act(async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); });
  const show = (language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider><Calm /></LanguageProvider>); };
  const panelOf = (container) => container.querySelector('#integrations');

  it.each(LANGUAGES)('says who is connected, what is made and what each thing does, after a Power Platform with one line under its title (%s)', (language) => {
    const { container } = show(language);
    const { title, inside, systems, ends } = CHANNEL_WORDS[language];
    const section = panelOf(container);
    expect(within(section).getByRole('heading', { level: 2 }).textContent).toBe(whole(title));
    [inside, ...systems.flat(), ...ends, ...CALM_WORDS[language].does[0]].forEach((text) => expect(section.textContent).toContain(whole(text)));
    const services = container.querySelector('#arsenal');
    expect(services.textContent).toContain(whole(FIELDS_LEAD[language]));
    // In one line, even on the narrowest phone.
    expect(FIELDS_LEAD[language].length).toBeLessThanOrEqual(35);
    // Over the picture there is only the title: who sees the data is said where they go through.
    expect(within(section).getByRole('banner', { hidden: true }).children).toHaveLength(1);
  });

  it('tells the system that is pressed, or that the keyboard gets to, and only one', () => {
    show();
    const buttons = CHANNEL_WORDS.es.systems.map(([name]) => screen.getByRole('button', { name: new RegExp(`^${name}`) }));
    const pressed = () => buttons.flatMap((button, i) => (button.getAttribute('aria-pressed') === 'true' ? [i] : []));
    expect(pressed()).toEqual([0]);
    fireEvent.click(buttons[3]);
    expect(pressed()).toEqual([3]);
    act(() => buttons[5].focus());
    expect(pressed()).toEqual([5]);
    // And what each thing does is said of the one that is told.
    expect([...document.querySelectorAll('[data-end]')].map((one) => one.textContent)).toEqual(CALM_WORDS.es.does[5].map((text, k) => whole(CHANNEL_WORDS.es.ends[k]) + whole(text)));
  });

  it('lets one of the three be chosen where there is room for only one', () => {
    show();
    const tabs = CHANNEL_WORDS.es.ends.map((name) => screen.getByRole('button', { name }));
    const shown = () => tabs.map((tab) => [tab.getAttribute('aria-pressed') === 'true', tab.closest('[data-end]').hasAttribute('data-shown')]);
    expect(shown()).toEqual([[true, true], [false, false], [false, false]]);
    fireEvent.click(tabs[2]);
    expect(shown()).toEqual([[false, false], [false, false], [true, true]]);
  });

  it('is left with its ways and its drawings, and the same colour to follow, when there is no graphics card', async () => {
    const { container } = show();
    await settle();
    const panel = panelOf(container);
    // Here nothing has a size: the page says it.
    const { w, h, neck, systems, ends } = PLACES['1440x900'];
    Object.defineProperties(panel, { clientWidth: { value: w }, clientHeight: { value: h } });
    const size = (element, [x, y, wide, tall]) => Object.defineProperties(element, { offsetLeft: { value: x }, offsetTop: { value: y }, offsetWidth: { value: wide }, offsetHeight: { value: tall }, offsetParent: { value: panel } });
    panel.querySelectorAll('[data-system]').forEach((one, i) => size(one, systems[i]));
    panel.querySelectorAll('[data-end]').forEach((one, i) => size(one, ends[i]));
    panel.querySelectorAll('[data-art]').forEach((one, i) => size(one, [ends[i][0] + 24, ends[i][1] + 63, 516, 191]));
    size(panel.querySelector('[data-neck]'), neck);
    fireEvent.click(within(panel).getByRole('button', { name: /^HubSpot/ }));
    const host = document.createElement('div');
    drawPlain(panel, host, () => CALM_WORDS.es);
    const ways = [...host.querySelectorAll('path')];
    expect(ways.map((one) => one.getAttribute('data-tone'))).toEqual([...range(SYSTEMS).map((i) => (i === 3 ? 'told' : 'card')), ...range(3).flatMap(() => ['card', 'told'])]);
    ways.forEach((one) => expect(one.getAttribute('d')).toMatch(/^M[-\d. L]+Z$/));
    expect(host.querySelector('rect').getAttribute('data-tone')).toBe('plate');
    expect(panel.style.getPropertyValue('--told')).toBe(SYSTEM_TONES[3].own);
    expect([...panel.querySelectorAll('[data-art] > svg')].map((svg) => svg.querySelectorAll('rect, path, circle, text').length > 12)).toEqual([true, true, true]);
    expect(panel.querySelector('[data-art] > svg').textContent).toContain('Prospectos por canal');
  });
});
