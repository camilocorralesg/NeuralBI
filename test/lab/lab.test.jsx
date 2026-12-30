import fs from 'fs';
import path from 'path';
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OldAddress from '../../app/lab/[...old]/page';
import * as about from '../../components/lab/about/encuentro';
import Shell from '../../components/lab/base/Shell';
import { whole } from '../../components/lab/base/whole';
import { ANCHOR, BEST, LAB_COPY, LATEST, pathOf, PICK, PROTOTYPES, SECTIONS, SHOWN, VARIATIONS } from '../../components/lab/catalog';
import Light from '../../components/lab/encuentro/phases/light/Light';
import PillButton from '../../components/lab/encuentro/PillButton';
import Fields from '../../components/lab/encuentro/services/fields/Fields';
import Work from '../../components/lab/encuentro/work/Work';
import Calm from '../../components/lab/encuentro/integrations/calm/Calm';
import BlueprintPage from '../../components/lab/encuentro/blueprint/BlueprintPage';
import DiscsPage from '../../components/lab/encuentro/questions/DiscsPage';
import StoryPage from '../../components/lab/encuentro/sectors/story/Story';
import Whole from '../../components/lab/encuentro/Whole';
import Hub from '../../components/lab/Hub';
import * as words from '../../components/lab/words/encuentro';
import * as blueprintWords from '../../components/lab/words/encuentro-blueprint';
import * as questionWords from '../../components/lab/words/encuentro-questions';
import * as resultWords from '../../components/lab/words/encuentro-results';
import * as sectorWords from '../../components/lab/words/encuentro-sectors';
import * as industryWords from '../../components/lab/words/industries';
import { FINANCE_PRODUCTS } from '../../components/lab/words/industries/finance-products';
import { LOGISTICS_PRODUCTS } from '../../components/lab/words/industries/logistics-products';
import { PLANT_PRODUCTS } from '../../components/lab/words/industries/plant-products';
import { RETAIL_PRODUCTS } from '../../components/lab/words/industries/retail-products';
import { LanguageProvider } from '../../context/LanguageContext';
import { dictionaries } from '../../lib/i18n';

const { go } = vi.hoisted(() => ({ go: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect: go, useRouter: () => ({ push: go }) }));

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const files = (folder, keep) => fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((item) => {
  const at = `${folder}/${item.name}`;
  return item.isDirectory() ? (keep(at) ? files(at, keep) : []) : [at];
});
const show = (what, language = 'es') => {
  localStorage.setItem('neuralbi_lang', language);
  return render(<LanguageProvider>{what}</LanguageProvider>);
};
/** Every prototype there is, by its address, in the order of the catalogue. */
const MADE = {
  '/lab/encuentro/1': Work, '/lab/encuentro/fases/1': Light, '/lab/encuentro/servicios/1': Fields, '/lab/encuentro/integraciones/1': Calm, '/lab/encuentro/industrias/1': StoryPage,
  '/lab/encuentro/blueprint/1': BlueprintPage, '/lab/encuentro/preguntas/1': DiscsPage, '/lab/encuentro/resultados/1': Whole, '/lab/encuentro/cierre/1': Whole,
};
/** The sections that each one has: the ones before it on the page, and its own. The last two go on to the footer, and the blueprint too, to be compared with them. The questions are on no page of the site: they are after the results, where they were. */
const ORDER = ['why', 'phases', 'services', 'integrations', 'industries', 'results', 'closing'];
const INDUSTRIES = ORDER.slice(0, 5);
const toldIn = (section) => (section === 'instead' ? [...INDUSTRIES, 'instead', 'questions', 'closing'] : section === 'questions' ? [...INDUSTRIES, 'results', 'questions'] : section === 'results' ? ORDER : ORDER.slice(0, ORDER.indexOf(section) + 1));
const PAGES = PROTOTYPES.map(({ path: address, section }) => [address, toldIn(section), MADE[address]]);
/** What the dictionaries call each section, and the page that is published the one that is not in them. */
const titleOf = (section, language) => {
  const t = dictionaries[language];
  if (section === 'integrations') return words.CHANNEL_WORDS[language].title;
  if (section === 'results') return resultWords.RESULT_WORDS[language].title;
  if (section === 'instead') return blueprintWords.BLUEPRINT[language].title;
  if (section === 'closing') return `${t.footerCta.headlinePart1} ${t.footerCta.headlinePart2.replaceAll('*', '')}`;
  return t[{ why: 'manifesto', services: 'arsenal', phases: 'methodology', industries: 'verticals', questions: 'faq' }[section]].sectionTitle;
};
/** And what the index calls it: the menu has a shorter name for two of them, and what is only proposed has one of the lab. */
const listed = (section, language) => ({ integrations: dictionaries[language].nav.integrations, closing: dictionaries[language].nav.bookCall, instead: LAB_COPY[language].instead, results: dictionaries[language].nav.results })[section] ?? titleOf(section, language);

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('What the site and the lab say', () => {
  const shape = (value) => (Array.isArray(value) ? value.map(shape) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, inside]) => [key, shape(inside)])) : typeof value);
  const all = (value) => (typeof value === 'string' ? [value] : Object.values(value).flatMap(all));

  it('says the same things in both languages, and leaves nothing empty', () => {
    // Whatever is in two languages, wherever it is among its words.
    const found = (value) => (value?.es && value?.en ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(found) : []);
    const pairs = [LAB_COPY, ...found({ ...words }), ...found({ ...sectorWords }), ...found({ ...blueprintWords }), ...found({ ...questionWords }), ...found({ ...resultWords }), ...found({ ...industryWords }), ...found({ ...about })];
    // What is drawn inside the products has cells with nothing in them, as any sheet and any table.
    const drawn = [LOGISTICS_PRODUCTS, FINANCE_PRODUCTS, PLANT_PRODUCTS, RETAIL_PRODUCTS];
    expect(pairs.length).toBeGreaterThan(20);
    [...pairs, ...drawn].forEach(({ es, en }) => {
      expect(shape(es)).toEqual(shape(en));
      if (drawn.some((one) => one.es === es)) return;
      expect(all({ es, en }).every((text) => text.trim().length > 0)).toBe(true);
    });
  });

  it('has the one way of telling each section that was chosen, and the blueprint and the questions, that are on no page', () => {
    // The phases go right after «Por qué NeuralBI», the services after them, then the integrations and the industries, what goes
    // in the place of the results, the questions and the closing.
    expect(SECTIONS).toEqual(['why', 'phases', 'services', 'integrations', 'industries', 'instead', 'results', 'questions', 'closing']);
    expect(SECTIONS.map((section) => VARIATIONS[section].length)).toEqual(SECTIONS.map(() => 1));
    // Every section of the page is chosen. The blueprint, that was proposed in the place of the results, is on none, and the questions are answered where they come up.
    expect(SECTIONS.filter((section) => !(section in PICK))).toEqual(['instead', 'questions']);
    Object.entries(PICK).forEach(([section, number]) => expect(VARIATIONS[section][number - 1], section).toBeTruthy());
    // Nothing is recommended where the choice is already made.
    expect(Object.keys(PICK).filter((section) => section in BEST)).toEqual([]);
    // Each one has an idea of its own: a name, how it gets there, what it does and what to try.
    PROTOTYPES.forEach(({ item }) => expect(Object.keys(item.es)).toEqual(['name', 'way', 'section', 'tryIt']));
    expect(new Set(PROTOTYPES.map(({ item }) => item.es.name)).size).toBe(PROTOTYPES.length);
  });

  it('has a page for each one, with its name on it, and no page of the ones that are gone', () => {
    expect(files('app/lab/encuentro', () => true).filter((file) => /\/\d+\/page\.jsx$/.test(file)).sort()).toEqual(PROTOTYPES.map(({ path: address }) => `app${address}/page.jsx`).sort());
    PROTOTYPES.forEach(({ path: address, section, number, item }) => {
      const page = read(`app${address}/page.jsx`);
      expect(page, address).toMatch(new RegExp(`<Shell${section === 'why' ? '' : ` section="${section}"`} active=\\{${number}\\}`));
      expect(page, address).toContain(item.es.name);
    });
  });
});

describe.each(PAGES)('%s: the words, with no GPU to paint behind them', (address, told, Page) => {
  it.each(['es', 'en'])('has the headline and, whole, its section with the ones before it (%s)', (language) => {
    const t = dictionaries[language];
    const { container } = show(<Page />, language);
    expect(container.querySelector('[data-flat]')).not.toBeNull();
    const titles = screen.getAllByRole('heading', { level: 1 });
    expect(titles).toHaveLength(1);
    expect(titles[0].textContent).toBe(words.OPENING[language].title.join(' '));
    // Every section up to the one it was made for, in their order, and none after it.
    const inFoot = container.querySelector('footer');
    expect(screen.getAllByRole('heading', { level: 2 }).filter((title) => !inFoot?.contains(title)).map((title) => whole(title.textContent))).toEqual(told.map((one) => whole(titleOf(one, language))));
    // The page only ends, with its footer, where it closes.
    expect(Boolean(inFoot)).toBe(told.includes('closing'));
    const third = screen.getAllByRole('heading', { level: 3 }).map((title) => title.textContent);
    t.manifesto.cards.forEach(({ title, body }) => { expect(third).toContain(whole(title)); expect(container.textContent).toContain(whole(body)); });
    expect(container.querySelectorAll('#arsenal')).toHaveLength(told.includes('services') ? 1 : 0);
    if (told.includes('services')) {
      const services = container.querySelector('#arsenal').textContent;
      ['powerBi', 'powerApps', 'powerAutomate', 'copilotStudio'].forEach((id) => { const { tool, title, body } = t.arsenal.tools[id]; [tool, whole(title), whole(body)].forEach((part) => expect(services).toContain(part)); });
    }
    expect(container.querySelectorAll('#integrations')).toHaveLength(told.includes('integrations') ? 1 : 0);
    expect(container.querySelectorAll('#protocol')).toHaveLength(told.includes('phases') ? 1 : 0);
    if (told.includes('phases')) {
      const { phases, phasePrefix, sectionSubtitle } = t.methodology;
      const protocol = container.querySelector('#protocol').textContent;
      phases.forEach(({ title, desc }, i) => [`${phasePrefix} ${i + 1}`, whole(title), whole(desc)].forEach((part) => expect(protocol).toContain(part)));
      if (sectionSubtitle) expect(protocol).toContain(whole(sectionSubtitle));
    }
  });

  it('leads to the call, and the picture can be stopped', () => {
    show(<Page />);
    expect(screen.getAllByRole('link', { name: dictionaries.es.hero.cta })[0].getAttribute('href')).toBe('/#contact');
    fireEvent.click(screen.getByRole('button', { name: LAB_COPY.es.pause }));
    expect(screen.getByRole('button', { name: LAB_COPY.es.play })).toBeInTheDocument();
  });

  it('shows only pictures that are there', () => {
    const { container } = show(<Page />);
    // The ones that wait for the page to get near them have no address yet.
    const pictures = [...container.querySelectorAll('img, source')].filter((img) => img.getAttribute('src') || img.getAttribute('srcset')).map((img) => decodeURI(img.getAttribute('src') ?? img.getAttribute('srcset')).replace('/NeuralBI/', 'public/'));
    expect(pictures.length).toBeGreaterThan(3);
    pictures.forEach((file) => expect(fs.existsSync(path.join(root, file)), file).toBe(true));
  });
});

describe('PillButton', () => {
  it('is a link when it leads somewhere and a button when it does something', () => {
    const press = vi.fn();
    const { rerender } = render(<PillButton href="/#contact">Agendar Llamada</PillButton>);
    expect(screen.getByRole('link', { name: 'Agendar Llamada' }).getAttribute('href')).toBe('/#contact');
    rerender(<PillButton onClick={press}>Agendar Llamada</PillButton>);
    fireEvent.click(screen.getByRole('button', { name: 'Agendar Llamada' }));
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('says when it is working and does nothing when it is off', () => {
    const press = vi.fn();
    const { rerender } = render(<PillButton busy>Enviando</PillButton>);
    expect(screen.getByRole('button', { name: 'Enviando' }).getAttribute('aria-busy')).toBe('true');
    rerender(<PillButton disabled onClick={press}>Enviar</PillButton>);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(press).not.toHaveBeenCalled();
  });

  it('is tall enough for a finger, answers the press, shows its focus and rests for whoever asks for it', () => {
    const css = read('components/lab/encuentro/PillButton.module.css');
    const heights = [...css.matchAll(/min-height: (\d+)px/g)].map(([, height]) => Number(height));
    expect(heights.length).toBeGreaterThan(1);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    expect(css).toMatch(/:active[^{]*\{ transform: (scale\(\.97\)|translateY\(1px\)); \}/);
    expect(css).toMatch(/\.button:focus-visible \{ outline: 2px solid/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
  });
});

describe('The frame around a prototype', () => {
  const shell = () => show(<Shell section="phases" active={1} here={['protocol']} action={<PillButton small href="/#contact">Agendar Llamada</PillButton>}><p>Encuentro</p></Shell>);

  it('has the site’s own sections in the header, folded on a phone, and closes them with Escape', () => {
    shell();
    const header = screen.getByRole('banner');
    const { nav } = dictionaries.es;
    // In the order of the page, and the one that is on it leads to itself.
    const links = within(within(header).getByRole('navigation')).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(['protocol', 'arsenal', 'integrations', 'verticals'].map((id) => [nav[id], id === 'protocol' ? '#protocol' : `/#${id}`]));
    const menu = within(header).getByRole('button', { name: LAB_COPY.es.menu });
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });

  it('changes language, and leads to all the others and to the index', async () => {
    shell();
    const { es, en } = VARIATIONS.phases[0];
    fireEvent.click(screen.getByRole('button', { name: `${LAB_COPY.es.bar}: ${es.name}` }));
    const list = within(screen.getByRole('complementary', { name: LAB_COPY.es.bar }));
    const links = list.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([...PROTOTYPES.map(({ path: address }) => address), '/lab']);
    expect(links.filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.getAttribute('href'))).toEqual(['/lab/encuentro/fases/1']);
    // One goes on to the next: here, to the section that comes after.
    expect(screen.getByText(`${titleOf('services', 'es')}, 1`).closest('a').getAttribute('href')).toBe('/lab/encuentro/servicios/1');
    fireEvent.click(screen.getByRole('button', { name: LAB_COPY.es.language }));
    expect(await screen.findByRole('button', { name: `${LAB_COPY.en.bar}: ${en.name}` })).toBeInTheDocument();
  });

  it('goes on from the last one of all to the first', () => {
    const last = PROTOTYPES.at(-1);
    show(<Shell section={last.section} active={last.number}><p>El último</p></Shell>);
    expect(screen.getByText(`${titleOf('why', 'es')}, 1`).closest('a').getAttribute('href')).toBe('/lab/encuentro/1');
  });
});

describe('The index', () => {
  it.each(['es', 'en'])('has every section, what is on no page last, and the button in its five states (%s)', (language) => {
    const { container } = show(<Hub />, language);
    const c = LAB_COPY[language];
    expect(screen.getByRole('heading', { level: 1, name: c.title })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((title) => title.textContent)).toEqual([...['closing', 'results', 'industries', 'integrations', 'services', 'phases', 'why', 'questions', 'instead'].map((section) => listed(section, language)), c.buttons]);
    expect([...SHOWN].sort()).toEqual([...SECTIONS].sort());
    SECTIONS.forEach((section) => {
      const part = within(screen.getByRole('region', { name: listed(section, language) }));
      expect(part.getAllByRole('heading', { level: 3 })).toHaveLength(VARIATIONS[section].length);
      VARIATIONS[section].forEach((item, i) => expect(part.getByRole('link', { name: item[language].name }).getAttribute('href')).toBe(`${pathOf(section, i + 1)}${ANCHOR[section]}`));
      // What was chosen says so; where nobody has chosen, what is recommended, and with neither, the section says that it is to be chosen.
      const says = PICK[section] ? c.pick : BEST[section] ? c.best : c.none;
      [c.pick, c.best, c.none].filter((other) => other !== says).forEach((other) => expect(part.queryByText(other), other).toBeNull());
      if (says === c.none) expect(part.getByText(says)).toBeInTheDocument();
      else expect(part.getByText(says).closest('h3').textContent).toContain(VARIATIONS[section][(PICK[section] ?? BEST[section]) - 1][language].name);
    });
    c.states.forEach((state) => expect(screen.getByText(state)).toBeInTheDocument());
    [...container.querySelectorAll('img, source')].forEach((img) => {
      const file = decodeURI(img.getAttribute('src') ?? img.getAttribute('srcset')).replace('/NeuralBI/', 'public/');
      expect(fs.existsSync(path.join(root, file)), file).toBe(true);
    });
  });

  it('leads to the whole site', () => {
    show(<Hub />);
    expect(screen.getByRole('link', { name: LAB_COPY.es.enter }).getAttribute('href')).toBe(LATEST);
    expect(LATEST).toBe('/');
  });
});

describe('The lab stays a lab', () => {
  it('takes the old addresses to where they went', async () => {
    const ask = async (address) => { go.mockClear(); await OldAddress({ params: Promise.resolve({ old: address.split('/') }) }); return go.mock.calls[0][0]; };
    expect(await ask('heroes/22')).toBe('/lab/encuentro/1');
    // The other prototypes were deleted: their addresses lead to the index, and none to an error.
    for (const gone of ['heroes/25', 'senal/3', 'senal/servicios/1', 'marea/1', 'nebulosa/2', 'plano/1', 'norte/1', 'area/1', 'heroes/3', 'botones']) expect(await ask(gone), gone).toBe('/lab');
  });

  it('is hidden from search engines, and the site neither uses what is only of the lab nor leads to it', () => {
    expect(read('app/lab/layout.jsx')).toMatch(/robots: \{ index: false, follow: false \}/);
    // The site is made with the sections that were designed in it: everything that a page of its own brings, however far.
    const reach = (at, found = new Set()) => {
      if (found.has(at)) return found;
      found.add(at);
      if (/\.jsx?$/.test(at)) [...read(at).matchAll(/(?:from|import)[\s(]*'(\.[^']+)'/g)].forEach(([, to]) => {
        const next = path.posix.join(path.posix.dirname(at), to);
        const file = [next, `${next}.js`, `${next}.jsx`, `${next}/index.js`, `${next}/index.jsx`].find((one) => fs.existsSync(path.join(root, one)) && fs.statSync(path.join(root, one)).isFile());
        expect(file, `${to} in ${at}`).toBeTruthy();
        reach(file, found);
      });
      return found;
    };
    const site = [...['layout', 'page', 'not-found', 'loading', 'privacy/page', 'terms/page', 'thank-you/page'].reduce((found, page) => reach(`app/${page}.jsx`, found), new Set())];
    expect(site.length).toBeGreaterThan(100);
    expect(site.filter((file) => /components\/lab\/(about\/|catalog|Hub|base\/(Bar|Shell))|encuentro\/(blueprint|industries)\//.test(file))).toEqual([]);
    site.filter((file) => file.endsWith('.jsx')).forEach((file) => expect(read(file), file).not.toMatch(/href[=:{ ]*['"`]\/lab/));
  });

  it('only gives a function to a component from a file that runs in the browser: the server cannot, and the build stops there', () => {
    const wrong = ['app', 'components/lab'].flatMap((folder) => files(folder, () => true)).filter((file) => file.endsWith('.jsx')).filter((file) => {
      const text = read(file);
      return !/^'use client';/.test(text) && /<[A-Z]\w*[^<>]*>\s*\{\s*(?:\([^()]*\)|\w+)\s*=>/.test(text);
    });
    expect(wrong).toEqual([]);
  });

  it('writes in colours that can be read on its ground', () => {
    const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    const contrast = (a, b) => { const [low, high] = [light(a), light(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05); };
    // What is written on the buttons: on the white pill and on the one that is off.
    expect(contrast('#0a0b08', '#f1f2ee')).toBeGreaterThan(7);
    expect(contrast('#a3a8a0', '#1b1d1b')).toBeGreaterThan(4.5);
    // And the ink of what is written on paper or on Volt, in the drawings of the services.
    ['#e9eee6', '#c6ff34'].forEach((face) => expect(contrast('#0a120d', face)).toBeGreaterThan(7));
    // And what is drawn as printed or written by hand, on its white: a price tag, an order, the sheet that is filled in today.
    const [dark, printed] = [['#0a0b08', '#0a120d'], ['#4a5047', '#2a2e27', '#5a5f55', '#4f5449']];
    printed.forEach((ink) => expect(contrast(ink, '#f1f2ee'), ink).toBeGreaterThan(5));
    ['encuentro', 'base'].forEach((folder) => files(`components/lab/${folder}`, () => true).filter((file) => file.endsWith('.css')).forEach((file) => {
      [...read(file).matchAll(/[ {;]color: (#[0-9a-f]{6})/g)].filter(([, hex]) => ![...dark, ...printed].includes(hex)).forEach(([, hex]) => expect(contrast(hex, '#000000'), `${hex} in ${file}`).toBeGreaterThanOrEqual(4.5));
    }));
  });
});
