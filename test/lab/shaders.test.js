import { describe, expect, it } from 'vitest';
import { join } from '../../components/lab/base/film';

// Every program the site exports, whole, and every file as it is written.
const modules = import.meta.glob('../../components/lab/**/*.js', { eager: true });
const texts = (value, seen = new Set()) => {
  if (typeof value === 'string') return [value];
  if (!value || typeof value !== 'object' || seen.has(value)) return [];
  seen.add(value);
  return Object.values(value).flatMap((part) => texts(part, seen));
};
const code = (text) => text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
const written = Object.entries(import.meta.glob('../../components/lab/**/*.js', { query: '?raw', import: 'default', eager: true })).map(([file, text]) => [file, code(text)]);
const sources = written.map(([, text]) => text);
const inside = (folder) => [...new Set(Object.entries(modules).filter(([file]) => file.includes(`/${folder}/`)).flatMap(([, module]) => texts({ ...module })))].filter((text) => text.includes('void main')).map(code);
const programs = ['base', 'encuentro'].flatMap(inside);
/** Whatever is drawn with a 2D pen is on its way to a texture, but for the ones that are drawn on the page itself, that no graphics program reads. */
const PEN = /getContext(?:\?\.)?\('2d'[^)]*\)/g;
const ON_THE_PAGE = ['/encuentro/closing/touch.js', '/encuentro/foot/field.js', '/encuentro/sectors/story/wall.js'];
const pens = written.filter(([, text]) => text.match(PEN));
const inks = pens.filter(([file]) => !ON_THE_PAGE.some((one) => file.endsWith(one))).map(([, text]) => text);

/** The arguments of every call to a function. */
function calls(text, name) {
  return [...text.matchAll(new RegExp(`\\b${name}\\(`, 'g'))].map((match) => {
    const list = [''];
    for (let i = match.index + match[0].length, depth = 0; depth >= 0; i += 1) {
      depth += { '(': 1, ')': -1 }[text[i]] ?? 0;
      if (depth === 0 && text[i] === ',') list.push('');
      else if (depth >= 0) list[list.length - 1] += text[i];
    }
    return list.map((part) => part.trim());
  });
}

describe('What runs on the graphics card', () => {
  it('finds its programs', () => {
    expect(inside('encuentro').length).toBeGreaterThan(12);
  });

  it('says its version on the first line, where WebGL2 wants it', () => {
    programs.forEach((text) => expect(text.startsWith('#version 300 es'), text.slice(0, 60)).toBe(true));
  });

  it('takes no name that the language keeps for itself: some computers would not paint anything', () => {
    const own = /\b(?:float|int|uint|bool|[biu]?vec[234]|mat[234])\s+(?:\w+\s*(?:=[^,;]*)?,\s*)*(active|asm|class|common|partition|half|long|short|double|fixed|unsigned|filter|input|output|sample|smooth|flat|noise1|template|this|resource|patch|goto|inline|public|static|extern|external|interface|superp|namespace|using|sizeof|cast|union|enum|typedef|volatile)\b/;
    expect(programs.map((text) => text.match(own)?.[0]).filter(Boolean)).toEqual([]);
  });

  it('hides a point outside the picture on every side: with all four numbers alike it would land on a corner', () => {
    expect(programs.flatMap((text) => text.match(/gl_Position\s*=\s*vec4\(\s*[1-9][\d.]*\s*\)/g) ?? [])).toEqual([]);
  });

  // On a small screen what is at the back of a scene is farther than that: it came in grey, with a straight cut across it.
  it('has nothing in the shade for being farther than its lamp sees, and lets the picture of the lamp cut it point by point', () => {
    const casts = programs.filter((text) => text.includes('uFold') && /gl_Position = .*-s\.z/.test(text));
    expect(casts.length).toBeGreaterThan(2);
    expect(casts.filter((text) => /clamp\(\s*-s\.z/.test(text))).toEqual([]);
    const shaded = programs.filter((text) => text.includes('float shadeOf('));
    expect(shaded.length).toBeGreaterThan(0);
    shaded.forEach((text) => expect(text).toMatch(/if \(edge > \.49 \|\| s\.z < 0\.\) return 1\.;/));
  });

  // What is written on is averaged as it is going to be seen: smoothed once more, the black beside it took beads of its light.
  it('smooths the outlines of what shines, and leaves what is written on alone, with the black right beside it', () => {
    const last = sources.filter((text) => text.includes('vec3 outlined(vec2 at)'));
    expect(last).toHaveLength(1);
    const [body] = last[0].split('vec3 outlined(vec2 at) {')[1].split('\n}');
    const [guard, smooths] = [body.indexOf('if (min(min(A.a, B.a), min(D.a, E.a)) < .98) return c;'), body.indexOf('along =')];
    expect(guard).toBeGreaterThan(0);
    expect(smooths).toBeGreaterThan(guard);
    expect(last[0]).toMatch(/here\.a < \.98 \? developed\(/);
  });

  it('lets the symbol throw rays, and never the skin of a hand in full light', () => {
    const [, from, to] = sources.find((text) => text.includes('uRays')).match(/smoothstep\(([\d.]+), ([\d.]+), one\.g \/ max\(one\.r/).map(Number);
    const share = ([red, green]) => Math.min(Math.max((green / red - from) / (to - from), 0), 1);
    // As they are lit: the back of a hand and its palm, and then lime, the white heart of the symbol and the robot's ceramic.
    expect([[1.86, 1.0], [2.1, 1.17]].map(share)).toEqual([0, 0]);
    expect([[0.56, 1], [1, 1], [0.8, 0.82]].map(share)).toEqual([1, 1, 1]);
  });

  // The standard says nothing of these two, and each card answers what it likes. On a phone it may be no number at all.
  it('never writes the edges of a step the wrong way round', () => {
    const number = (text) => (/^-?[\d.]+$/.test(text) ? Number(text) : NaN);
    const steps = sources.flatMap((text) => calls(text, 'smoothstep'));
    expect(steps.length).toBeGreaterThan(40);
    expect(steps.filter(([from, to]) => number(from) >= number(to) || from === `${to}`.replace(/^-/, '')).map((step) => step.join(', '))).toEqual([]);
  });

  it('takes a square with its own function, because pow() cannot take one of a negative number', () => {
    expect(sources.flatMap((text) => calls(text, 'pow')).filter(([, times]) => times === '2.' || times === '2.0').map((power) => power.join(', '))).toEqual([]);
    const squares = programs.filter((text) => calls(text, 'sq').length > 1);
    expect(squares.length).toBeGreaterThan(3);
    programs.forEach((text) => expect(text.match(/float sq\(/g)?.length ?? 0, text.slice(0, 200)).toBeLessThanOrEqual(1));
    squares.forEach((text) => expect(text).toMatch(/float sq\(float v\) \{ return v \* v; \}/));
  });

  it('scatters its points by mixing whole numbers, and not with the sine of thousands of turns', () => {
    expect(sources.filter((text) => /fract\(\s*sin\(/.test(text))).toEqual([]);
    programs.forEach((text) => expect(text.match(/float hash\(float/g)?.length ?? 0, text.slice(0, 200)).toBeLessThanOrEqual(1));
  });

  // A number that nobody gives is a zero, and a picture that nobody gives is another one: the card says nothing about it.
  it('asks for no number and no picture that the page does not give', () => {
    const given = new Set(sources.flatMap((text) => text.replace(/`[^`]*`/g, '').match(/\bu[A-Z]\w*\b/g) ?? []));
    const asked = programs.flatMap((text) => [...text.matchAll(/\buniform\s+(?:(?:high|medium|low)p\s+)?\w+\s+([^;]+);/g)].flatMap(([, names]) => names.split(',').map((name) => name.trim().replace(/\[.*$/, ''))));
    expect(new Set(asked).size).toBeGreaterThan(60);
    expect([...new Set(asked)].filter((name) => !given.has(name))).toEqual([]);
  });

  it('has nothing to do with what is drawn on the page itself', () => {
    const drawn = pens.filter(([file]) => ON_THE_PAGE.some((one) => file.endsWith(one)));
    expect(drawn.length).toBe(ON_THE_PAGE.length);
    drawn.forEach(([file, text]) => expect(text, file).not.toMatch(/webgl|texImage|texture|\bfilm\b/i));
  });

  // With Vulkan, which is what many phones paint with, a canvas the GPU has drawn can reach a texture with nothing on it.
  it('draws in memory whatever will be a texture', () => {
    const asked = inks.flatMap((text) => text.match(PEN));
    // No picture of the site is drawn like that now: this is for the next one.
    expect(pens.length).toBeGreaterThan(0);
    expect(asked.filter((pen) => !pen.includes('willReadFrequently: true'))).toEqual([]);
  });

  // A texture is given each ink as if it covered its whole pixel: on a clear canvas the sides of a letter come out as steps.
  // Said to the canvas itself, or painted under everything: then its letters are smoothed in greys, and turned they show no colours.
  it('lets nothing be seen through a canvas that goes whole to a texture', () => {
    inks.filter((text) => !text.includes('getImageData')).forEach((text) => text.match(PEN).forEach((pen) => expect(pen.includes('alpha: false') || /fillStyle = ground;\s*ctx\.fillRect\(/.test(text), pen).toBe(true)));
  });

  it('does not let a variation take the name of one of the site’s: a thing would be painted with the other’s', () => {
    expect(join({ grains: 1 }, { shoal: 2 })).toEqual({ grains: 1, shoal: 2 });
    expect(() => join({ grains: 1, silk: 2 }, { grains: 3 })).toThrow(/grains/);
  });
});
