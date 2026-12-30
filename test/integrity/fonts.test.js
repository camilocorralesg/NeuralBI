import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

// The custom properties a CSS block defines, as { name: value }.
const tokens = (css) => Object.fromEntries([...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

describe('Pre-Flight Integrity: the font stack', () => {
  it('serves Archivo and Martian Mono from the site itself, on every page, and nothing from Google', () => {
    const layout = read('app/layout.jsx');
    expect(layout).toMatch(/import \{ archivo, martianMono \} from '\.\/fonts'/);
    expect(layout).toContain('className={`${archivo.variable} ${martianMono.variable}`}');
    expect(layout).not.toMatch(/next\/font\/google|fonts\.googleapis\.com|fonts\.gstatic\.com/);
    // The faces of the site before this one.
    ['app/layout.jsx', 'app/globals.css'].forEach((file) => expect(read(file), file).not.toMatch(/DM[ _]Sans|\bInter\b['",]|JetBrains|Montserrat/));
    // Their files are there, with their licences, and small enough for the first screen.
    [...read('app/fonts.js').matchAll(/src: '\.\/(fonts\/[^']+)'/g)].forEach(([, file]) => expect(fs.statSync(path.join(root, 'app', file)).size, file).toBeLessThan(90000));
    expect(fs.readdirSync(path.join(root, 'app/fonts')).filter((file) => /OFL|LICEN/i.test(file)).length).toBeGreaterThan(0);
  });

  it('keeps the cuts the page draws, the width axis included, and has the words stand in one of the visitor’s meanwhile', () => {
    const fonts = read('app/fonts.js');
    const archivo = fonts.match(/archivo = localFont\(\{([\s\S]*?)\}\);/)[1];
    expect(archivo).toMatch(/weight: '400 700'/);
    expect(archivo).toMatch(/prop: 'font-stretch', value: '100% 118%'/);
    const css = read('app/globals.css');
    [...fonts.matchAll(/fallback: \['([^']+)'\]/g)].forEach(([, face]) => expect(css, face).toContain(`@font-face { font-family: '${face}'; src: local(`));
    // The faces for each of the three widths of Archivo.
    ['100%', '108%', '118%'].forEach((width) => expect(css).toMatch(new RegExp(`'Archivo Respaldo';[^}]*font-stretch: ${width};`)));
  });

  it('maps the next/font variables onto the tokens, and no token refers to itself', () => {
    const t = tokens(read('app/globals.css').match(/:root\s*\{([\s\S]*?)\n\}/)[1]);
    expect(t['--font-sans']).toMatch(/^var\(--font-archivo\)/);
    expect(t['--font-body']).toMatch(/^var\(--font-archivo\)/);
    expect(t['--font-mono']).toMatch(/^var\(--font-martian\)/);
    // One family says everything.
    ['--font-ui', '--font-button', '--font-display', '--font-serif'].forEach((name) => expect(t[name], name).toBe('var(--font-sans)'));
    for (const [name, value] of Object.entries(t)) {
      expect(value.includes(`var(${name},`) || value.includes(`var(${name})`), `${name} refers to itself`).toBe(false);
    }
  });
});
