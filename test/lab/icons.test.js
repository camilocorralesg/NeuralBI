import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as components from '../../components/lab/encuentro/icons';
import { ICONS } from '../../components/lab/encuentro/icons/paths';

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const files = (folder) => fs.readdirSync(path.join(process.cwd(), folder), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.jsx?$/.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name));

describe('The icons of the site', () => {
  it('are its own: nobody brings the ones of a library', () => {
    const { dependencies, devDependencies } = JSON.parse(read('package.json'));
    expect(Object.keys({ ...dependencies, ...devDependencies }).filter((name) => /icon|lucide/.test(name))).toEqual([]);
    [...files('app'), ...files('components')].forEach((file) => expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(/from ['"](lucide-react|react-icons|@heroicons|@radix-ui\/react-icons|@tabler\/icons)/));
  });

  it('are full, on the same sheet of 24, and none is the same as another', () => {
    const drawn = Object.entries(ICONS);
    expect(drawn.length).toBeGreaterThan(70);
    drawn.forEach(([name, d]) => { expect(d, name).toMatch(/^M/); expect(d, name).not.toMatch(/NaN|undefined/); });
    expect(new Set(drawn.map(([, d]) => d)).size).toBe(drawn.length);
    // Closed or not, they are painted by what is inside of them: no line has a width of its own.
    expect(read('components/lab/encuentro/icons/index.jsx')).not.toMatch(/stroke/);
  });

  it('are all there: each one that a component asks for has its drawing', () => {
    Object.values(components).forEach((Icon) => expect(Icon({}).props.children.props.d, Icon.displayName).toBeTruthy());
    const there = Object.keys(components);
    files('components/lab').forEach((file) => {
      [...fs.readFileSync(file, 'utf8').matchAll(/import \{([^}]+)\} from '[./]*icons'/g)].flatMap(([, names]) => names.split(',')).map((name) => name.trim().split(' as ')[0]).filter(Boolean)
        .forEach((name) => expect(there, `${name} in ${file}`).toContain(name));
    });
  });
});
