import { readFileSync } from 'node:fs';
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRODUCTS } from '../../components/lab/base/products';
import { whole } from '../../components/lab/base/whole';
import finance from '../../components/lab/encuentro/products/finance';
import logistics from '../../components/lab/encuentro/products/logistics';
import plant from '../../components/lab/encuentro/products/plant';
import retail from '../../components/lab/encuentro/products/retail';
import { bringAll } from '../../components/lab/encuentro/sectors/show/Show';
import { Story } from '../../components/lab/encuentro/sectors/story/Story';
import { SECTOR_WORDS } from '../../components/lab/words/encuentro-sectors';
import { INDUSTRY_WORDS } from '../../components/lab/words/industries';
import { LanguageProvider } from '../../context/LanguageContext';

const LANGUAGES = ['es', 'en'];
const FOUR = [0, 1, 2, 3];
const NAMES = ['Power BI', 'Power Apps', 'Power Automate', 'Copilot Studio'];
const PACKS = [logistics, finance, plant, retail];
const ALL = FOUR.flatMap((sector) => FOUR.map((solution) => [PACKS[sector].products[solution].name, sector, solution]));
/** A figure as it is written in each language. */
const read = (text, language = 'es') => Number(text.replace(/[^\d.,-]/g, '').replaceAll(language === 'es' ? '.' : ',', '').replace(',', '.'));
const sum = (list) => Math.round(list.reduce((all, one) => all + one, 0) * 10) / 10;

// The products come after the page; here they are waited for, so that a clock that is moved by hand does not get ahead of them.
beforeAll(() => bringAll());
beforeEach(() => localStorage.clear());
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('The sixteen products, whole', () => {
  it('are the four of each industry, with their words in both languages', () => {
    PACKS.forEach(({ products, words }) => { expect(products).toHaveLength(4); LANGUAGES.forEach((language) => expect(words[language]).toHaveLength(4)); });
    expect(new Set(PACKS.flatMap(({ products }) => products)).size).toBe(16);
  });

  it.each(ALL)('«%s» rests with everything told', (_, sector, solution) => {
    const One = PACKS[sector].products[solution];
    LANGUAGES.forEach((language) => {
      const { container, unmount } = render(<One live={false} words={PACKS[sector].words[language][solution]} />);
      expect(container.querySelector('[data-product]')).not.toBeNull();
      expect(container.innerHTML).not.toMatch(/NaN|undefined|\[object/);
      expect(container.textContent.length).toBeGreaterThan(120);
      unmount();
    });
  });

  it.each(ALL)('«%s» is told from its beginning, says when it is over and begins again', (_, sector, solution) => {
    vi.useFakeTimers();
    const [One, end] = [PACKS[sector].products[solution], vi.fn()];
    const { container, unmount } = render(<One live words={PACKS[sector].words.es[solution]} onEnd={end} />);
    const first = container.textContent;
    const told = new Set();
    for (let i = 0; i < 120 && !end.mock.calls.length; i += 1) { act(() => { vi.advanceTimersByTime(250); }); told.add(container.innerHTML); }
    expect(end).toHaveBeenCalledOnce();
    // It says other things on its way, and what it begins with comes back.
    expect(told.size).toBeGreaterThan(3);
    act(() => { vi.advanceTimersByTime(20); });
    expect(container.textContent).toBe(first);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  // What happened is told with days and parts of the day, never with the hour of a clock.
  const CLOCK = /\b\d{1,2}:\d{2}\b|\b(a|desde|hasta) las \d|\b\d{1,2} ?[ap]\.? ?m\b/i;
  it.each(ALL)('«%s» never says the hour, at any moment and in either language', (_, sector, solution) => {
    vi.useFakeTimers();
    LANGUAGES.forEach((language) => {
      const [One, words, end] = [PACKS[sector].products[solution], PACKS[sector].words[language][solution], vi.fn()];
      expect(JSON.stringify(words)).not.toMatch(CLOCK);
      const { container, unmount } = render(<One live words={words} onEnd={end} />);
      const said = new Set([container.textContent]);
      for (let i = 0; i < 120 && !end.mock.calls.length; i += 1) { act(() => { vi.advanceTimersByTime(250); }); said.add(container.textContent); }
      expect(end).toHaveBeenCalledOnce();
      said.forEach((text) => expect(text).not.toMatch(CLOCK));
      unmount();
    });
  });
});

describe('How the products get to the page', () => {
  const file = (name) => readFileSync(`components/lab/encuentro/${name}`, 'utf8');

  it('what they are built with comes once, and before all of them', () => {
    const index = file('products/index.js');
    const at = [index.indexOf("import './kit'"), ...['logistics', 'finance', 'plant', 'retail'].map((name) => index.indexOf(`import('./${name}')`))];
    expect(at.every((place) => place >= 0)).toBe(true);
    expect(at.slice(1).every((place) => place > at[0])).toBe(true);
    // Whoever asked for one of them without going through there would bring the kit again, over the styles of the others.
    expect(file('sectors/show/Show.jsx')).not.toMatch(/products\/(?:logistics|finance|plant|retail)/);
  });

  it('on a computer they are whole, and not as they are made for a phone', () => {
    const narrow = Number(file('products/kit.module.css').match(/@container product \(max-width: (\d+)px\)/)[1]);
    const least = Number(file('sectors/story/Story.module.css').match(/--wide: clamp\((\d+)px/)[1]);
    expect(least).toBeGreaterThan(narrow);
  });
});

describe('The figures of the products', () => {
  const of = (sector, solution, language) => PACKS[sector].words[language][solution];

  it.each(LANGUAGES)('of logistics add up (%s)', (language) => {
    const [tower, dock, customs] = FOUR.map((k) => of(0, k, language));
    expect(sum(tower.places.map(([, pallets]) => pallets))).toBe(read(tower.figures[0][1], language));
    // 24 pallets of 40 bags of 25 kilos, and what is paid for them.
    const [bags, kilos] = dock.goods.match(/\d+/g).map(Number);
    const [invoice, declared] = customs.papers;
    expect(24 * bags * kilos).toBe(read(invoice.has[2], language));
    expect(24 * read(invoice.says[3][2], language)).toBe(read(invoice.has[3], language));
    const [, , , , , wrong, right] = declared.has;
    expect(read(right, language) - read(wrong, language)).toBe(Number(declared.notes[0].match(/\d+/)[0]));
    expect(read(right, language)).toBe(read(invoice.has[3], language));
  });

  it.each(LANGUAGES)('of finance add up (%s)', (language) => {
    const [cash, credit, checks] = FOUR.map((k) => of(1, k, language));
    // What goes out of one currency goes into another, before and after.
    const last = (list) => sum(list.map((one) => Number(one.at(-1))));
    const first = (list) => sum(list.map((one) => Number(one[1])));
    expect(first(cash.out)).toBe(first(cash.into)); expect(last(cash.out)).toBe(last(cash.into));
    expect(first(cash.out)).toBe(Number(cash.figures[2][1])); expect(last(cash.out)).toBe(Number(cash.figures[2][3]));
    expect(28 + 15 - 28).toBe(15); expect(Number(cash.facts[1][2]) - Number(cash.facts[1][1])).toBe(15);
    // The ratios are the ones of the accounts.
    const [, earned, debt, due] = credit.rows.map((row) => read(row[3], language));
    expect((debt / earned).toFixed(1)).toBe(read(credit.checks[0][1], language).toFixed(1));
    expect((earned / due).toFixed(1)).toBe(read(credit.checks[1][1], language).toFixed(1));
    expect(sum(checks.checks.map(([, , risk]) => Number(risk)))).toBe(checks.total);
  });

  it.each(LANGUAGES)('of manufacturing add up (%s)', (language) => {
    const { parts, total } = of(2, 0, language);
    [1, 2].forEach((at) => expect((parts.reduce((all, part) => all * (part[at] / 100), 1) * 100).toFixed(1)).toBe(read(total[at - 1], language).toFixed(1)));
  });

  it.each(LANGUAGES)('of retail add up (%s)', (language) => {
    const [sales, , restock] = FOUR.map((k) => of(3, k, language));
    expect(sum(sales.sides.map(([, much]) => read(much, language)))).toBe(read(sales.figures[0][1], language));
    // Those who buy in both places are counted in both.
    const [web, shop, both] = sales.groups.map(([, people]) => read(people, language));
    expect(sales.only.map((one) => read(one, language))).toEqual([web - both, both, shop - both]);
    expect(sum(restock.list.map(([, units]) => Number(units)))).toBe(Number(restock.units[1]));
    restock.orders.forEach(({ lines, total }) => expect(sum(lines.map(([, , cost]) => read(cost, language)))).toBe(read(total, language)));
  });
});

describe('How they are told', () => {
  const show = (language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider><Story reduced={false} paused={false} /></LanguageProvider>); };
  const says = SECTOR_WORDS.es;
  const pressed = (list) => list.map((one) => one.getAttribute('aria-pressed'));

  it('has a tab for each industry, that also goes with the keys, and says that the data are an example', () => {
    LANGUAGES.forEach((language) => {
      const { unmount } = show(language);
      const { sectors, title, sample } = SECTOR_WORDS[language];
      expect(screen.getByRole('region', { name: whole(title) }).id).toBe('verticals');
      const tabs = screen.getAllByRole('tab');
      expect(tabs.map((tab) => tab.textContent)).toEqual(sectors.map(({ name }) => name));
      sectors.forEach(({ headline }, i) => {
        fireEvent.click(tabs[i]);
        expect(tabs[i].getAttribute('aria-selected')).toBe('true');
        expect(within(screen.getByRole('region')).getByRole('heading', { level: 3 }).textContent).toBe(whole(headline));
        expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tabs[i].id);
      });
      fireEvent.keyDown(tabs[3], { key: 'ArrowRight' });
      expect(document.activeElement).toBe(tabs[0]);
      expect(tabs[0].getAttribute('aria-selected')).toBe('true');
      expect(screen.getByText(sample)).toBeInTheDocument();
      unmount();
    });
  });

  it('tells what the four products do as one story, and goes to the one that is asked for', () => {
    // The last sentence closes it. There is no hour in it, nor a line that tells the case before it begins.
    LANGUAGES.forEach((language) => INDUSTRY_WORDS[language].forEach(({ story, ...rest }) => {
      expect(rest).toEqual({});
      expect(story.map(({ product }) => product).sort()).toEqual(FOUR);
      story.forEach(({ says: text }) => { expect(text).toMatch(/\.$/); expect(text).not.toMatch(/\d{1,2}:\d{2}/); });
      expect(story[3].says).toMatch(/^(Y|And) /);
    }));
    show();
    FOUR.forEach((sector) => {
      fireEvent.click(screen.getAllByRole('tab')[sector]);
      const { story } = INDUSTRY_WORDS.es[sector];
      const list = screen.getByRole('list', { name: says.story });
      const sentences = within(list).getAllByRole('button');
      // The four products of Power Platform on one line, in the order the story goes through them, and no hours.
      expect(sentences.map((one) => one.textContent)).toEqual(story.map(({ product, says: text }) => `${NAMES[product]}${whole(text)}`));
      expect(sentences.map((one) => one.querySelector('img').getAttribute('src'))).toEqual(story.map(({ product }) => PRODUCTS[product].logo));
      expect(list.nextElementSibling.textContent).toBe(says.sample);
      expect(pressed(sentences)).toEqual(['true', 'false', 'false', 'false']);
      fireEvent.click(sentences[2]);
      fireEvent.keyDown(sentences[2], { key: 'ArrowRight' });
      expect(pressed(sentences)).toEqual(['false', 'false', 'false', 'true']);
      expect(document.activeElement).toBe(sentences[3]);
      fireEvent.click(sentences[1]);
      expect(pressed(sentences)).toEqual(['false', 'true', 'false', 'false']);
    });
  });

  it('goes on to the next product by itself, but not once somebody has chosen', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe(target) { this.tell([{ isIntersecting: true, intersectionRatio: 1, target }], this); } unobserve() {} disconnect() {} });
    const { container } = show();
    const at = () => { const list = [...container.querySelectorAll('[role=tabpanel] [aria-pressed]')].filter((one) => one.querySelector('img')); return list.findIndex((one) => one.getAttribute('aria-pressed') === 'true'); };
    const pass = async (ms) => { for (let t = 0; t < ms; t += 250) await act(async () => { await vi.advanceTimersByTimeAsync(250); }); };
    expect(at()).toBe(0);
    for (let i = 0; i < 40 && at() === 0; i += 1) await pass(1000);
    expect(at()).toBe(1);
    const buttons = [...container.querySelectorAll('[role=tabpanel] [aria-pressed]')].filter((one) => one.querySelector('img'));
    fireEvent.click(buttons[2]);
    await pass(30000);
    expect(at()).toBe(2);
  });
});
