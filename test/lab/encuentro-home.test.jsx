import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NotFound from '../../app/not-found';
import PrivacyPolicyPage from '../../app/privacy/page';
import TermsOfServicePage from '../../app/terms/page';
import ThankYouPage from '../../app/thank-you/page';
import Both from '../../components/lab/base/Both';
import { comesBack } from '../../components/lab/base/comesBack';
import { whole } from '../../components/lab/base/whole';
import Notice from '../../components/lab/encuentro/notice/Notice';
import Site from '../../components/lab/encuentro/Site';
import { OPENING } from '../../components/lab/words/encuentro';
import { firstOf } from '../../components/lab/words/first';
import { UI_WORDS } from '../../components/lab/words/ui';
import { LanguageProvider } from '../../context/LanguageContext';
import { detectPreferredLanguage, dictionaries, LANGUAGE_BOOTSTRAP } from '../../lib/i18n';
import en from '../../lib/translations.en';
import es from '../../lib/translations.es';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const LANGUAGES = ['es', 'en'];
const FIRST = { en: firstOf(en), es: firstOf(es) };
const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const html = document.documentElement;
const show = (what, language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider first={FIRST}>{what}</LanguageProvider>); };

beforeEach(() => { localStorage.clear(); html.lang = 'en'; delete html.dataset.language; });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); html.lang = 'en'; delete html.dataset.language; });

describe('The language, before the first paint', () => {
  const speaks = (language, languages = [language]) => vi.stubGlobal('navigator', { language, languages });

  it.each([
    ['es', undefined, 'es'], ['es-CO', undefined, 'es'], ['ES-mx', undefined, 'es'], ['en-US', undefined, 'en'], ['pt-BR', undefined, 'en'], ['', undefined, 'en'],
    ['es-CO', 'en', 'en'], ['en-US', 'es', 'es'], ['es', 'fr', 'es'],
  ])('is the same one that the page finds later: a browser in «%s», with «%s» saved', (browser, saved, wants) => {
    vi.useFakeTimers();
    speaks(browser);
    if (saved) localStorage.setItem('neuralbi_lang', saved);
    new Function(LANGUAGE_BOOTSTRAP)();
    expect(detectPreferredLanguage()).toBe(wants);
    expect(html.lang).toBe(wants);
    expect(html.dataset.language).toBe(wants === 'es' ? 'late' : undefined);
    // Whatever becomes of the copy, the page is not left unseen.
    vi.advanceTimersByTime(4000);
    expect(html.dataset.language).toBeUndefined();
  });

  it('is English where the choice cannot be read, as later', () => {
    speaks('es-CO');
    vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); } });
    new Function(LANGUAGE_BOOTSTRAP)();
    expect(html.lang).toBe('en');
    expect(detectPreferredLanguage()).toBe('en');
  });

  it('runs in the head, and what is not the visitor’s is not seen from then on', () => {
    expect(read('app/layout.jsx')).toMatch(/<head>[\s\S]*__html: LANGUAGE_BOOTSTRAP[\s\S]*<\/head>/);
    const css = read('app/globals.css');
    expect(css).toMatch(/html\[lang='es'\] \[data-lang='en'\],\s*html:not\(\[lang='es'\]\) \[data-lang='es'\] \{ display: none; \}/);
    expect(css).toContain("html[data-language='late'] [data-words='first'] ~ * { visibility: hidden; }");
  });
});

describe('What is read first', () => {
  const written = (what) => { const place = document.createElement('div'); place.innerHTML = renderToString(<LanguageProvider first={FIRST}>{what}</LanguageProvider>); return place; };
  const said = (place, language) => [...place.querySelectorAll(`[data-lang='${language}']`)].map((one) => one.textContent);

  it('comes from the server in both languages: the header, the headline, the button and the notice', () => {
    const page = written(<><Site /><Notice /></>);
    LANGUAGES.forEach((language) => {
      const t = dictionaries[language];
      const all = said(page, language);
      [...['protocol', 'arsenal', 'integrations', 'verticals', 'bookCall'].map((id) => t.nav[id]), t.hero.cta, OPENING[language].title.join(' '), OPENING[language].lead, t.cookieBanner.accept, t.cookieBanner.decline, whole(t.cookieBanner.title)].forEach((text) => expect(all, text).toContain(text));
      page.querySelectorAll(`[data-lang='${language}']`).forEach((one) => expect(one.lang).toBe(language));
    });
    // Everything else comes after it, among its brothers: that is what waits for the Spanish copy.
    const opening = page.querySelector('[data-words="first"]');
    expect(opening.querySelector('h1')).not.toBeNull();
    const after = []; for (let one = opening.nextElementSibling; one; one = one.nextElementSibling) after.push(one);
    page.querySelectorAll('main h2').forEach((title) => expect(after.some((one) => one.contains(title)), title.textContent).toBe(true));
  });

  it.each(LANGUAGES)('is left in only one of them once the page is alive, with nothing to mend (%s)', async (language) => {
    localStorage.setItem('neuralbi_lang', language);
    const what = <LanguageProvider first={FIRST}><Site /></LanguageProvider>;
    const place = document.createElement('div');
    place.innerHTML = renderToString(what);
    document.body.append(place);
    html.dataset.language = 'late';
    const mended = [];
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    let root;
    await act(async () => { root = hydrateRoot(place, what, { onRecoverableError: (error) => mended.push(error.message) }); });
    expect(mended).toEqual([]);
    expect(errors.mock.calls.filter(([message]) => /hydrat/i.test(String(message)))).toEqual([]);
    expect(place.querySelectorAll('[data-lang]')).toHaveLength(0);
    expect(place.querySelector('h1').textContent).toBe(OPENING[language].title.join(' '));
    expect(html.lang).toBe(language);
    expect(html.dataset.language).toBeUndefined();
    act(() => root.unmount());
    place.remove();
  });

  it('is only in one from the start where there are no two to say it in', () => {
    const { container } = render(<Both>{(t, language) => `${language}: ${t.nav.arsenal}`}</Both>);
    expect(container.innerHTML).toBe(`en: ${en.nav.arsenal}`);
  });
});

describe('The header, when the page goes up', () => {
  let [header, undo, held, y, title] = [];
  /** The browser tells where the page is; `later` is the time that goes by after. */
  const to = (next, later = 16) => { y = next; window.dispatchEvent(new Event('scroll')); vi.advanceTimersByTime(later); };
  const at = () => header.dataset.at;
  beforeEach(() => {
    vi.useFakeTimers();
    y = 0; held = false;
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => y);
    document.body.innerHTML = '<header><a href="/">N</a><button>EN</button></header><a id="way" href="#place">Way</a><h2 id="place" tabindex="0">Title</h2>';
    header = document.querySelector('header');
    title = document.querySelector('h2');
    Object.defineProperty(header, 'offsetHeight', { value: 72 });
    undo = comesBack(header, () => held);
  });
  afterEach(() => { undo(); document.body.innerHTML = ''; });

  it('leaves with the first screen, comes back when the page goes up enough, and leaves again when it goes down', () => {
    expect(at()).toBeUndefined();
    to(60); expect(at()).toBeUndefined();
    to(400); expect(at()).toBe('away');
    // It has not moved yet: it left with the page.
    expect(header.dataset.moves).toBeUndefined();
    to(370); expect(at()).toBe('away');
    to(330); expect(at()).toBe('back');
    expect(header.dataset.moves).toBe('');
    to(336); expect(at()).toBe('back');
    to(350); expect(at()).toBe('away');
    // At the top it is the one of the page again.
    to(200); to(0);
    expect(at()).toBeUndefined();
    expect(header.dataset.moves).toBeUndefined();
  });

  it('does not come over the title that a link of the page leads to, nor after a page that stops half way', () => {
    to(3000);
    document.querySelector('#way').click();
    to(2400); to(1800, 150); to(1200);
    expect(at()).toBe('away');
    // The page draws a section and does not move for a while: its frames do not come either.
    vi.stubGlobal('requestAnimationFrame', () => 0);
    vi.advanceTimersByTime(400);
    to(900);
    expect(at()).toBe('away');
    vi.unstubAllGlobals();
    vi.useFakeTimers();
    to(700); vi.advanceTimersByTime(400);
    // Once it has arrived, it answers to whoever reads.
    to(620);
    expect(at()).toBe('back');
  });

  it('stays while its menu is open, and when the language changes the length of the page', () => {
    to(3000); to(2900);
    expect(at()).toBe('back');
    held = true;
    to(3100); expect(at()).toBe('back');
    held = false;
    header.querySelector('button').click();
    to(3300); expect(at()).toBe('back');
    vi.advanceTimersByTime(600);
    to(3400); expect(at()).toBe('away');
  });

  it('comes to the keyboard, and gets out of the way of what the keyboard has reached', () => {
    to(3000);
    header.querySelector('a').focus();
    expect(at()).toBe('back');
    vi.spyOn(title, 'matches').mockReturnValue(true);
    title.getBoundingClientRect = () => ({ top: 20 });
    title.focus();
    expect(at()).toBe('away');
  });

  it('lets go of the page when it is taken away', () => {
    to(400);
    undo();
    to(100);
    expect(at()).toBe('away');
  });
});

describe('After the form', () => {
  it.each(LANGUAGES)('says in the visitor’s language what happens next (%s)', async (language) => {
    show(<ThankYouPage />, language);
    const { title, lead, steps, back, sooner } = dictionaries[language].thankYou;
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(whole(title));
    const main = screen.getByRole('main');
    expect(main.textContent).toContain(whole(lead));
    const told = within(main).getAllByRole('list').find((list) => list.localName === 'ol');
    expect(within(told).getAllByRole('listitem').map((item) => item.textContent)).toEqual(steps.map((step) => whole(step.title) + whole(step.body)));
    expect(within(main).getByRole('link', { name: back }).getAttribute('href')).toBe('/');
    const [mail] = within(main).getAllByRole('link').filter((link) => link.getAttribute('href').startsWith('mailto:'));
    expect(mail.closest('p').textContent).toContain(sooner);
    expect(main.querySelector('form')).toBeNull();
    expect(document.title).toBe(`${title.replace('.', '')} | NeuralBI`);
    // Next writes the title of the server when the page is already there: the visitor's stays.
    await act(async () => { document.title = 'We have your request | NeuralBI'; await Promise.resolve(); });
    expect(document.title).toBe(`${title.replace('.', '')} | NeuralBI`);
  });

  it('is written by the server in both, and has the footer, that waits for its copy', () => {
    const place = document.createElement('div');
    place.innerHTML = renderToString(<LanguageProvider first={FIRST}><ThankYouPage /></LanguageProvider>);
    LANGUAGES.forEach((language) => expect(place.querySelector(`h1 [data-lang='${language}']`).textContent).toBe(whole(dictionaries[language].thankYou.title)));
    expect(place.querySelector('[data-words="first"] ~ footer')).not.toBeNull();
  });

  it('can be stopped, as everything that moves by itself', () => {
    show(<ThankYouPage />);
    fireEvent.click(screen.getByRole('button', { name: UI_WORDS.es.pause }));
    expect(screen.getByRole('button', { name: UI_WORDS.es.play })).toBeInTheDocument();
  });
});

describe('An address with no page', () => {
  it.each(LANGUAGES)('says so plainly and leads somewhere (%s)', (language) => {
    show(<NotFound />, language);
    const { title, lead, back, services } = dictionaries[language].notFound;
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(whole(title));
    const main = screen.getByRole('main');
    expect(main.textContent).toContain(whole(lead));
    expect(within(main).getByRole('link', { name: back }).getAttribute('href')).toBe('/');
    expect(within(main).getByRole('link', { name: services }).getAttribute('href')).toBe('/#arsenal');
  });
});

describe('The terms', () => {
  it.each([['privacy', PrivacyPolicyPage, 'Privacy Policy', 7], ['terms', TermsOfServicePage, 'Terms of Service', 8]])('are read in the design of the site, and say that they are only in English (%s)', (name, Page, title, sections) => {
    const { container, unmount } = show(<Page />);
    const article = container.querySelector('article');
    expect(article.lang).toBe('en');
    expect(within(article).getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(within(article).getAllByRole('heading', { level: 2 })).toHaveLength(sections);
    expect(screen.getByText(UI_WORDS.es.onlyEnglish)).toBeInTheDocument();
    expect(read(`app/${name}/page.jsx`)).not.toMatch(/style=|ShaderButton/);
    unmount();
    show(<Page />, 'en');
    expect(screen.queryByText(UI_WORDS.en.onlyEnglish)).toBeNull();
  });
});
