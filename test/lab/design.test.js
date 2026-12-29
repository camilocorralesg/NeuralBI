import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BEST, PICK, SECTIONS, VARIATIONS } from '../../components/lab/catalog';

// The site that is being designed is described in a file of its own (DESIGN.md, section 8). What it says has to be what its code does.
const ROOT = process.cwd();
const LAB = path.join(ROOT, 'components/lab');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replaceAll('\r\n', '\n');
const files = (folder) => fs.readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(jsx?|css)$/.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name));
const code = (folder) => files(folder).map((file) => fs.readFileSync(file, 'utf8')).join('\n');

/** The front matter of a design file, as far as this one uses it: groups of `name: "value"`, two or three levels deep. */
function frontMatter(text) {
  const tree = {};
  let [group, item] = ['', ''];
  text.split('\n---\n')[0].split('\n').forEach((line) => {
    const [, space, name, value] = line.match(/^( *)([\w-]+): *(.*)$/) || [];
    if (!name) return;
    const plain = value.replace(/^"|"$/g, '');
    if (!space) { group = name; tree[group] = plain || {}; }
    else if (space.length === 2) { item = name; tree[group][item] = plain || {}; }
    else tree[group][item][name] = plain;
  });
  return tree;
}

const DOC = read('DESIGN.encuentro.md');
const plain = (colour) => colour.toLowerCase().replace(/\s+/g, '').replace(/([(,])0\./g, '$1.');

describe('The design file of «Encuentro»', () => {
  const tree = frontMatter(DOC);

  it('only names colours that are in its code', () => {
    const used = plain(`${code(path.join(LAB, 'encuentro'))}\n${code(path.join(LAB, 'base'))}\n${read('app/globals.css')}`);
    const missing = Object.entries(tree.colors).filter(([, value]) => !used.includes(plain(value))).map(([name]) => name);
    expect(Object.keys(tree.colors).length).toBeGreaterThan(20);
    expect(missing).toEqual([]);
  });

  it('only points at tokens it has', () => {
    const asked = [...DOC.matchAll(/\{(colors|typography|rounded|spacing)\.([\w-]+)\}/g)];
    expect(asked.length).toBeGreaterThan(5);
    asked.forEach(([token, group, name]) => expect(tree[group], token).toHaveProperty([name]));
  });

  it('only mentions files that exist', () => {
    const named = [...DOC.matchAll(/`((?:[\w-]+\/)*[\w-]+\.(?:jsx?|bin))`/g)].map(([, name]) => name);
    const all = [...files(LAB), path.join(ROOT, 'public/assets/lab/encuentro/hand.bin'), ...files(path.join(ROOT, 'test/lab'))].map((file) => file.replaceAll('\\', '/'));
    expect(named.length).toBeGreaterThan(5);
    named.forEach((name) => expect(all.some((file) => file.endsWith(`/${name}`)), name).toBe(true));
  });

  it('tells every variation there is of each section, by its number and its name, and which one was chosen or is recommended', () => {
    SECTIONS.forEach((section) => VARIATIONS[section].forEach(({ es }, i) => {
      const says = PICK[section] === i + 1 ? ' (chosen)' : BEST[section] === i + 1 ? ' (recommended)' : '';
      expect(DOC, es.name).toContain(`**${i + 1}. ${es.name}**${says}`);
    }));
  });
});

describe('The site and what all of it uses', () => {
  const imports = (folder) => files(folder).filter((file) => !file.endsWith('.css')).flatMap((file) => [...fs.readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)]
    .map(([, to]) => path.relative(LAB, path.resolve(path.dirname(file), to)).replaceAll('\\', '/')));

  it('keeps `base/` free of the site: another one can be built on it', () => {
    const shared = imports(path.join(LAB, 'base'));
    expect(shared.length).toBeGreaterThan(5);
    expect(shared.filter((to) => /^encuentro\/|^(words|about)\/encuentro/.test(to))).toEqual([]);
  });

  it('makes no visitor download what the lab says about it', () => {
    expect(imports(path.join(LAB, 'encuentro')).filter((to) => to.startsWith('about/') || to === 'catalog')).toEqual([]);
  });

});

describe('The documents', () => {
  it.each(['README.md', 'DESIGN.md', 'DESIGN.encuentro.md', 'components/lab/BRIEF.md'])('%s only links to files that exist', (name) => {
    const links = [...read(name).matchAll(/\]\((?!https?:|#)([^)#]+)(?:#[^)]*)?\)/g)].map(([, to]) => to);
    expect(links.length).toBeGreaterThan(0);
    links.forEach((to) => expect(fs.existsSync(path.resolve(ROOT, path.dirname(name), to)), to).toBe(true));
  });
});
