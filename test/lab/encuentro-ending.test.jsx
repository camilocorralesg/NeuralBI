import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Here } from '../../components/lab/base/here';
import { whole } from '../../components/lab/base/whole';
import Blueprint from '../../components/lab/encuentro/blueprint/Blueprint';
import Closing from '../../components/lab/encuentro/closing/Closing';
import { CELLS as BLOCKS, countOf, edgesOf, EMBER, ORDER as FILLS } from '../../components/lab/encuentro/closing/fill';
import { placeOf } from '../../components/lab/encuentro/closing/meet';
import { CELLS, createTouch, HANDS, ORDER, planOf } from '../../components/lab/encuentro/closing/touch';
import Foot from '../../components/lab/encuentro/foot/Foot';
import Discs from '../../components/lab/encuentro/questions/Discs';
import { bestOf, finder, plain } from '../../components/lab/encuentro/questions/find';
import { createWeight, partsOf, placesOf, sizesOf } from '../../components/lab/encuentro/questions/weight';
import { BLUEPRINT } from '../../components/lab/words/encuentro-blueprint';
import { QUESTION_WORDS } from '../../components/lab/words/encuentro-questions';
import { LanguageProvider } from '../../context/LanguageContext';
import { dictionaries } from '../../lib/i18n';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const LANGUAGES = ['es', 'en'];
const show = (what, language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider>{what}</LanguageProvider>); };
const still = { reduced: false, paused: false };

beforeEach(() => localStorage.clear());
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); push.mockReset(); });

describe('The blueprint, in the place of the results', () => {
  it.each(LANGUAGES)('promises only what the site already says, and says that its document is an example (%s)', (language) => {
    const t = dictionaries[language];
    const c = BLUEPRINT[language];
    show(<Blueprint {...still} />, language);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(whole(c.title));
    // The five business days, the fixed scope and the NDA are in the dictionaries.
    const site = JSON.stringify([t.footerCta, t.methodology, t.faq]);
    const days = c.title.match(/5 (días hábiles|business days)/i)[0];
    expect(site.toLowerCase()).toContain(days.toLowerCase());
    expect(site).toContain('NDA');
    expect(screen.getAllByText(c.sample)).toHaveLength(4);
    expect(screen.getByRole('link').getAttribute('href')).toBe('#contact');
  });

  it('brings the sheet that is asked for to the front, with the pointer and with the keys', () => {
    const { container } = show(<Blueprint {...still} />);
    const names = within(screen.getByRole('group', { name: BLUEPRINT.es.list })).getAllByRole('button');
    const front = () => [...container.querySelectorAll('[data-stage] > div')].map((sheet) => sheet.hasAttribute('data-told'));
    expect(front()).toEqual([true, false, false, false]);
    fireEvent.click(names[2]);
    expect(front()).toEqual([false, false, true, false]);
    fireEvent.keyDown(names[2], { key: 'End' });
    expect(front()).toEqual([false, false, false, true]);
    expect(document.activeElement).toBe(names[3]);
    fireEvent.click(container.querySelectorAll('[data-stage] > div')[1]);
    expect(names.map((name) => name.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false']);
  });

  it('has a plan that goes from one week to the next, with nothing out of it', () => {
    LANGUAGES.forEach((language) => BLUEPRINT[language].plan.rows.forEach(([name, from, to], i, all) => {
      expect(to, name).toBeGreaterThan(from);
      if (i) expect(from, name).toBeLessThanOrEqual(all[i - 1][2]);
      expect(to, name).toBeLessThanOrEqual(8);
    }));
  });
});

describe('The questions: what is written finds its answer', () => {
  const ASKS = {
    es: [['¿Qué es Power Platform?', 0], ['copilot', 0], ['En qué se diferencian de otra consultora', 1], ['capacitan a mi equipo', 1], ['¿Cuánto tarda?', 2], ['cuantas semanas', 2], ['¿Es seguro?', 3], ['privacidad de los datos', 3]],
    en: [['What is Power Platform?', 0], ['How are you different', 1], ['how long does it take', 2], ['weeks', 2], ['is my data safe', 3], ['privacy', 3]],
  };

  it.each(LANGUAGES)('goes to the right one, with accents or without them (%s)', (language) => {
    const find = finder(dictionaries[language].faq.items, QUESTION_WORDS[language]);
    ASKS[language].forEach(([text, i]) => { expect(bestOf(find(text)), text).toBe(i); expect(bestOf(find(plain(text))), text).toBe(i); });
  });

  it('says that it is not here when nothing has to do with it', () => {
    LANGUAGES.forEach((language) => {
      const find = finder(dictionaries[language].faq.items, QUESTION_WORDS[language]);
      ['zzzz', 'xilófono', '   ', '¿?'].forEach((text) => expect(bestOf(find(text)), text).toBe(-1));
      expect(QUESTION_WORDS[language].short).toHaveLength(dictionaries[language].faq.items.length);
      expect(QUESTION_WORDS[language].more).toHaveLength(dictionaries[language].faq.items.length);
    });
  });
});

describe('The questions: four discs with weight', () => {
  // A big screen, a laptop, a flat window, a tablet, a phone and the narrowest one.
  const SIZES = [[1840, 760], [1360, 620], [1286, 440], [712, 760], [350, 560], [280, 520]];
  const apart = (list) => list.every((a, i) => list.slice(i + 1).every((b) => Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r - 0.5));

  it('has a place for each one at every size, with none over another nor out of its place', () => {
    SIZES.forEach(([w, h]) => [-1, 0, 1, 2, 3].forEach((open) => {
      const places = placesOf({ w, h, open, scores: null });
      expect(places).toHaveLength(4);
      expect(apart(places), `${w} ${h} ${open}`).toBe(true);
      places.forEach(({ x, r }) => { expect(x - r).toBeGreaterThanOrEqual(-1); expect(x + r).toBeLessThanOrEqual(w + 1); });
      if (open >= 0) expect(Math.max(...places.map(({ r }) => r))).toBe(places[open].r);
    }));
  });

  it('keeps them inside, and apart, whatever each one has to do with what is written', () => {
    const marks = [0, 0.44, 0.45, 0.7, 1];
    SIZES.forEach(([w, h]) => marks.forEach((a) => marks.forEach((b) => marks.forEach((c) => {
      const places = placesOf({ w, h, open: -1, scores: [a, 1, b, c] });
      expect(apart(places), `${w} ${h} ${a} ${b} ${c}`).toBe(true);
      places.forEach(({ x, r }) => { expect(x - r).toBeGreaterThanOrEqual(-1); expect(x + r).toBeLessThanOrEqual(w + 1); });
      if (w >= 760) expect(Math.max(...places.map(({ r }) => r))).toBeCloseTo(places[1].r);
    }))));
  });

  it('never leaves a disc with nothing written on it', () => {
    SIZES.forEach(([w, h]) => {
      const sizes = sizesOf(w, h);
      // At rest and open; and while one writes, whatever each one has to do with it.
      [-1, 0, 1, 2, 3].forEach((open) => placesOf({ w, h, open, scores: null }).forEach(({ r }, i) => {
        const { question, word, answer } = partsOf(r, sizes);
        expect(open === i ? answer : Math.max(question, word), `${w} ${h} ${open} ${i}`).toBeGreaterThan(0.95);
      }));
      [0, 0.2, 0.44, 0.45, 0.5, 0.75, 1].forEach((score) => {
        const { question, word, answer } = partsOf(placesOf({ w, h, open: -1, scores: [score, 0, 0, 0] })[0].r, sizes);
        expect(Math.max(question, word), `${w} ${h} ${score}`).toBeGreaterThan(0.95);
        expect(answer).toBe(0);
      });
    });
  });

  it('they fall, get to their places and rest there', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    const paint = vi.fn();
    const weight = createWeight({ paint });
    weight.fit(1360, 620);
    weight.fall();
    expect(weight.discs.every(({ y }) => y < 0)).toBe(true);
    vi.advanceTimersByTime(6000);
    weight.discs.forEach(({ x, y, to }) => { expect(Math.abs(x - to.x)).toBeLessThan(9); expect(Math.abs(y - to.y)).toBeLessThan(9); });
    // And it stops working when nothing moves.
    const painted = paint.mock.calls.length;
    vi.advanceTimersByTime(1000);
    expect(paint.mock.calls.length).toBe(painted);
    weight.set(1, null);
    vi.advanceTimersByTime(3000);
    expect(Math.abs(weight.discs[1].r - sizesOf(1360, 620).big)).toBeLessThan(6);
    weight.end();
  });

  it('is at its place at once for whoever asks for less motion', () => {
    const weight = createWeight({ paint: vi.fn(), still: true });
    weight.fit(1360, 620);
    weight.fall();
    weight.set(2, null);
    weight.discs.forEach(({ x, y, r, to }) => expect([x, y, r]).toEqual([to.x, to.y, to.r]));
  });
});

describe('The questions, on the page', () => {
  it.each(LANGUAGES)('has the words of the site, and each question is a button that opens its answer (%s)', (language) => {
    const { faq } = dictionaries[language];
    show(<Discs {...still} />, language);
    expect(screen.getByRole('region', { name: whole(faq.sectionTitle) }).id).toBe('faq');
    const buttons = within(screen.getByRole('group', { name: QUESTION_WORDS[language].list })).getAllByRole('button');
    expect(buttons.map((button) => button.textContent)).toEqual(faq.items.map(({ q }) => whole(q)));
    faq.items.forEach(({ a }, i) => {
      fireEvent.click(buttons[i]);
      expect(buttons.map((button) => button.getAttribute('aria-expanded'))).toEqual(faq.items.map((_, k) => String(k === i)));
      const answer = document.getElementById(buttons[i].getAttribute('aria-controls'));
      expect(answer.textContent).toContain(whole(a));
      expect(answer.getAttribute('aria-hidden')).toBeNull();
    });
    fireEvent.keyDown(buttons[3], { key: 'Escape' });
    expect(buttons.some((button) => button.getAttribute('aria-expanded') === 'true')).toBe(false);
  });

  it('opens the best one with Enter', () => {
    show(<Discs {...still} />);
    fireEvent.change(screen.getByRole('textbox', { name: QUESTION_WORDS.es.ask }), { target: { value: '¿cuánto tarda?' } });
    fireEvent.submit(screen.getByRole('search'));
    expect(screen.getAllByRole('button', { expanded: true }).map((button) => button.textContent)).toEqual([whole(dictionaries.es.faq.items[2].q)]);
  });

  it('takes a question that is not here to the form, already written; without a form on the page, to the one of the home', () => {
    show(<Here value={['contact']}><Discs {...still} /><Closing {...still} /></Here>);
    fireEvent.change(screen.getByRole('textbox', { name: QUESTION_WORDS.es.ask }), { target: { value: 'xilófono azul' } });
    const link = screen.getByRole('link', { name: QUESTION_WORDS.es.write });
    expect(link.getAttribute('href')).toBe('#contact');
    expect(document.getElementById('contact')).not.toBeNull();
    fireEvent.click(link);
    expect(screen.getByRole('textbox', { name: dictionaries.es.footerCta.messageLabel }).value).toBe('xilófono azul');
  });

  it('without a form on the page, leads to the one of the home', () => {
    show(<Discs {...still} />);
    fireEvent.change(screen.getByRole('textbox', { name: QUESTION_WORDS.es.ask }), { target: { value: 'xilófono azul' } });
    expect(screen.getByRole('link', { name: QUESTION_WORDS.es.write }).getAttribute('href')).toBe('/#contact');
  });
});

describe('The closing: the symbol between the two hands', () => {
  it('is the symbol in blocks, that go in from its foot up', () => {
    expect(CELLS.length).toBeGreaterThan(120);
    expect(CELLS.some(([, , volt]) => volt) && CELLS.some(([, , volt]) => !volt)).toBe(true);
    expect([...ORDER].sort((a, b) => a - b)).toEqual(CELLS.map((_, i) => i));
    const half = Math.floor(ORDER.length / 2);
    const middle = (list) => list.reduce((all, i) => all + CELLS[i][1], 0) / list.length;
    expect(middle(ORDER.slice(0, half))).toBeGreaterThan(middle(ORDER.slice(half)));
  });

  it('has arms that come from outside of the section, also when they touch it', () => {
    [[1440, 420], [1920, 520], [1024, 380], [768, 420], [390, 300], [320, 280]].forEach(([width, height]) => {
      const { half, close, far, cell, scale } = planOf({ width, height, x: width / 2, y: height / 2 });
      expect(far).toBeGreaterThan(close);
      // From the tip of each finger to where its picture ends: with the hand on the symbol, it gets to the edge.
      const tip = width / 2 - half + cell * 0.2;
      if (width >= 760) [HANDS.robot.tip[0], HANDS.person.w - HANDS.person.tip[0]].forEach((arm) => expect(arm * scale, `${width}`).toBeGreaterThanOrEqual(tip - 1));
      expect(scale).toBeGreaterThan(0.3);
    });
  });

  it('fills up with what is written and is whole when it has gone', () => {
    const pen = new Proxy({}, { get: (it, name) => it[name] ?? (() => {}), set: (it, name, value) => { it[name] = value; return true; } });
    const place = document.createElement('div');
    const canvas = Object.assign(document.createElement('canvas'), { getContext: () => pen });
    const box = { left: 0, top: 0, width: 1440, height: 420 };
    [place, canvas].forEach((one) => { one.getBoundingClientRect = () => box; });
    const touch = createTouch({ place, canvas, robot: document.createElement('img'), person: document.createElement('img'), still: true });
    touch.fit();
    expect(touch.count).toBe(0);
    touch.write(0.5);
    expect(touch.count).toBe(Math.round(CELLS.length * 0.47));
    touch.write(1);
    expect(touch.count).toBeLessThan(CELLS.length);
    touch.touch();
    expect(touch.count).toBe(CELLS.length);
    touch.back();
    expect(touch.count).toBeLessThan(CELLS.length);
    touch.end();
  });
});

describe('The closing: the two hands of the opening, alive', () => {
  it('puts the symbol between them and the fingers beside it, at every size', () => {
    [[1440, 900, 420], [1920, 1080, 520], [1366, 650, 330], [768, 1024, 420], [390, 844, 300], [320, 640, 260]].forEach(([width, height, high]) => {
      const { heart, size, half, far, close, unit, grid } = placeOf({ width, height, box: [0, 200, width, high] });
      expect(heart).toEqual([width / 2, 200 + high / 2]);
      expect(far).toBeGreaterThan(close);
      // The symbol fits in its place, with room at each side for the finger that waits.
      expect(size, `${width}`).toBeLessThanOrEqual(Math.max(high, 96));
      expect(half + far + unit * 12, `${width}`).toBeLessThan(width / 2);
      expect(grid.columns * grid.pitch).toBeGreaterThanOrEqual(width);
      expect(grid.rows * grid.pitch * grid.line).toBeGreaterThanOrEqual(height);
    });
  });

  it('fills the symbol from the middle outwards, and keeps the last blocks for when they touch', () => {
    expect([...FILLS].sort((a, b) => a - b)).toEqual(BLOCKS.map((_, i) => i));
    expect(countOf(0)).toBe(EMBER);
    expect(countOf(0.5)).toBeGreaterThan(countOf(0.2));
    expect(countOf(1)).toBeLessThan(BLOCKS.length);
    const [rows, columns] = [0, 1].map((k) => (Math.max(...BLOCKS.map((cell) => cell[k])) + Math.min(...BLOCKS.map((cell) => cell[k]))) / 2);
    const far = (list) => list.reduce((all, i) => all + Math.hypot(BLOCKS[i][0] - rows, BLOCKS[i][1] - columns), 0) / list.length;
    expect(far(FILLS.slice(0, EMBER))).toBeLessThan(far(FILLS.slice(-EMBER)) / 2);
  });

  it('draws an edge only where the symbol ends', () => {
    // Alone, a block has all of its twelve edges; with all the others, one in the middle has none on its face.
    BLOCKS.forEach((_, i) => expect(edgesOf(i, () => false)).toBe(4095));
    const faces = BLOCKS.map((_, i) => edgesOf(i, () => true) & 15);
    expect(faces.some((edges) => edges === 0)).toBe(true);
    expect(faces.some((edges) => edges > 0)).toBe(true);
  });
});

describe('The closing: its form', () => {
  // Spanish is in place once the tests begin.
  let t;
  beforeEach(() => { t = dictionaries.es.footerCta; });
  const field = (name) => screen.getByRole('textbox', { name: t[`${name}Label`] });
  const write = (values) => Object.entries(values).forEach(([name, value]) => fireEvent.change(field(name), { target: { value } }));
  const send = async () => { await act(async () => { fireEvent.click(screen.getByRole('button')); }); };
  const answers = (what) => { const fetch = vi.fn(what); vi.stubGlobal('fetch', fetch); return fetch; };
  const LEAD = { name: 'Ana', email: 'ana@empresa.com', message: 'Unir las ventas de las sedes' };

  it.each(LANGUAGES)('has the words of the published one (%s)', (language) => {
    const c = dictionaries[language].footerCta;
    show(<Closing {...still} />, language);
    const region = screen.getByRole('region');
    expect(region.id).toBe('contact');
    [c.headlinePart1, c.headlinePart2.replaceAll('*', ''), whole(c.subtitle), whole(c.confidentialNote)].forEach((text) => expect(region.textContent).toContain(text));
    ['name', 'email', 'message'].forEach((name) => expect(screen.getByRole('textbox', { name: c[`${name}Label`] }).placeholder).toBe(c[`${name}Placeholder`]));
  });

  it('says what is missing, takes one to the first of it, and sends nothing', async () => {
    const fetch = answers();
    show(<Closing {...still} />);
    await send();
    ['nameRequired', 'emailRequired', 'messageRequired'].forEach((error) => expect(screen.getByText(t.errors[error])).toBeInTheDocument());
    expect(document.activeElement).toBe(field('name'));
    write({ name: 'Ana', email: 'ana@' });
    await send();
    expect(document.activeElement).toBe(field('email'));
    expect(field('email').getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(field('email').getAttribute('aria-describedby')).textContent).toBe(whole(t.errors.emailInvalid));
    expect(field('name').getAttribute('aria-invalid')).toBe('false');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('sends the same as the published one to the same place, says that it has gone and goes on to the thanks', async () => {
    vi.useFakeTimers();
    const fetch = answers(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) }));
    show(<Closing {...still} />);
    write(LEAD);
    await send();
    expect(fetch).toHaveBeenCalledExactlyOnceWith('/NeuralBI/api/lead', expect.objectContaining({ method: 'POST', body: JSON.stringify(LEAD) }));
    expect(screen.getByRole('status').textContent).toContain(whole(t.success.headline));
    expect(document.activeElement.textContent).toBe(whole(t.success.headline));
    expect(push).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(2500); });
    expect(push).toHaveBeenCalledExactlyOnceWith('/thank-you');
  });

  it.each([
    ['the server says no', () => Promise.resolve({ ok: false, json: () => Promise.resolve({ error: 'No se pudo guardar' }) }), 'No se pudo guardar'],
    ['the server says nothing', () => Promise.resolve({ ok: false, json: () => Promise.resolve({}) }), 'submitFailed'],
    ['there is no network', () => Promise.reject(new Error('no network')), 'networkError'],
  ])('when %s, it says so, keeps what was written and can be sent again', async (_, what, says) => {
    const fetch = answers(what);
    show(<Closing {...still} />);
    write(LEAD);
    await send();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(t.errors[says] ?? says));
    Object.entries(LEAD).forEach(([name, value]) => expect(field(name).value).toBe(value));
    expect(push).not.toHaveBeenCalled();
    await send();
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('The footer', () => {
  const links = (container) => [...container.querySelectorAll('footer a')].map((link) => [link.textContent.trim(), link.getAttribute('href')]);

  const LEARN = 'https://learn.microsoft.com/en-us/';
  const LEADS = {
    powerBiDocs: `${LEARN}power-bi/`, directLake: `${LEARN}fabric/get-started/direct-lake-overview`, enterpriseData: `${LEARN}power-bi/guidance/`,
    powerAppsDocs: `${LEARN}power-apps/`, pcfReact: `${LEARN}power-apps/developer/component-framework/overview`, modelDriven: `${LEARN}power-apps/maker/`,
    powerAutomateDocs: `${LEARN}power-automate/`, headlessRpa: `${LEARN}power-automate/desktop-flows/introduction`, cloudFlows: `${LEARN}power-automate/guidance/`,
    copilotDocs: `${LEARN}microsoft-copilot-studio/`, genAi: `${LEARN}microsoft-copilot-studio/nlu-gpt-overview`, actionPlugins: `${LEARN}microsoft-copilot-studio/advanced-plugin-actions`,
    privacyPolicy: '/privacy', termsOfService: '/terms', contactArchitects: 'mailto:automation@aineuralnet.onmicrosoft.com',
  };

  it.each(LANGUAGES)('leads to the product guides, the legal pages, the mail and LinkedIn, and nowhere else (%s)', (language) => {
    const { container } = show(<Foot />, language);
    const ours = links(container);
    const { copyright, trademarks, columns, links: names } = dictionaries[language].footer;
    expect(ours).toEqual(expect.arrayContaining(Object.entries(LEADS).map(([name, to]) => [names[name], to])));
    const others = ours.filter(([, to]) => !Object.values(LEADS).includes(to));
    expect(others.filter(([name]) => name)).toEqual([['LinkedIn', 'https://www.linkedin.com/company/neuralnet/']]);
    [copyright, trademarks, ...Object.values(columns)].forEach((text) => expect(container.textContent).toContain(text));
  });

  it('opens what is out of the site in another tab, without giving it the page', () => {
    const { container } = show(<Foot />);
    const out = [...container.querySelectorAll('a[href^="http"]')];
    expect(out.length).toBeGreaterThan(10);
    out.forEach((link) => { expect(link.target).toBe('_blank'); expect(link.rel).toContain('noopener'); });
  });
});
