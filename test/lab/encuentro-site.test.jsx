import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as addressBefore } from '../../app/encuentro/route';
import Home from '../../app/page';
import sitemap from '../../app/sitemap';
import { whole } from '../../components/lab/base/whole';
import { createDusk, FALLS } from '../../components/lab/encuentro/closing/dusk';
import Notice from '../../components/lab/encuentro/notice/Notice';
import { useRun } from '../../components/lab/encuentro/sectors/show/Show';
import Site from '../../components/lab/encuentro/Site';
import { CHANNEL_WORDS, OPENING } from '../../components/lab/words/encuentro';
import { RESULT_WORDS } from '../../components/lab/words/encuentro-results';
import { UI_WORDS } from '../../components/lab/words/ui';
import { LanguageProvider } from '../../context/LanguageContext';
import { CONSENT_KEY } from '../../lib/consent';
import { dictionaries } from '../../lib/i18n';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const LANGUAGES = ['es', 'en'];
const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');
const show = (what, language = 'es') => { localStorage.setItem('neuralbi_lang', language); return render(<LanguageProvider>{what}</LanguageProvider>); };

beforeEach(() => localStorage.clear());
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('The whole site', () => {
  it.each(LANGUAGES)('has every section that was chosen, in their order, with the form and the footer (%s)', (language) => {
    const { container } = show(<Site />, language);
    const t = dictionaries[language];
    const main = screen.getByRole('main');
    const foot = container.querySelector('footer');
    const titles = within(main).getAllByRole('heading', { level: 2 }).filter((title) => !foot.contains(title)).map((title) => whole(title.textContent));
    expect(titles).toEqual([t.manifesto.sectionTitle, t.methodology.sectionTitle, t.arsenal.sectionTitle, CHANNEL_WORDS[language].title, t.verticals.sectionTitle, RESULT_WORDS[language].title, `${t.footerCta.headlinePart1} ${t.footerCta.headlinePart2.replaceAll('*', '')}`].map(whole));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // The form is the only place where something is written.
    expect(within(main).getAllByRole('textbox')).toHaveLength(3);
  });

  it('leads, from its header and its buttons, to places of its own page', () => {
    const { container } = show(<Site />);
    const [header] = screen.getAllByRole('banner');
    expect(within(header).getByRole('link', { name: UI_WORDS.es.home }).getAttribute('href')).toBe('/');
    const ways = within(header).getAllByRole('link').map((link) => link.getAttribute('href')).filter((way) => way.includes('#'));
    expect(ways).toEqual(['#protocol', '#arsenal', '#integrations', '#verticals', '#contact']);
    const all = [...container.querySelectorAll('a[href^="#"], a[href^="/#"]')].map((link) => link.getAttribute('href'));
    all.forEach((way) => { expect(way[0], way).toBe('#'); expect(container.querySelector(way), way).not.toBeNull(); });
  });

  it('has nothing of the lab over it, nor downloads what the lab says', () => {
    show(<Site />);
    expect(screen.queryByRole('complementary', { name: 'Prototipos' })).toBeNull();
    expect(screen.queryByText('Ver todos')).toBeNull();
    ['Header', 'PauseControl'].forEach((name) => expect(read(`components/lab/base/${name}.jsx`), name).not.toMatch(/catalog'/));
  });

  it('is the home, and the address it had before leads to it', () => {
    show(<Home />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(OPENING.es.title.join(' '));
    const answer = addressBefore();
    expect([answer.status, answer.headers.get('location')]).toEqual([307, read('next.config.mjs').match(/basePath: '([^']+)'/)[1]]);
    expect(JSON.stringify(sitemap())).not.toContain('encuentro');
  });
});

describe('The notice of what is measured', () => {
  it('is on every page of the site, and not over the prototypes of the lab nor of the studio', () => {
    expect(read('app/layout.jsx')).toMatch(/<LanguageProvider first=\{FIRST\}>\s*\{children\}\s*<Notice \/>\s*<\/LanguageProvider>/);
    expect(read('app/lab/layout.jsx')).toContain('<div data-lab="">');
    // It is the `section` after the page: the studio hides it by that.
    expect(read('components/lab/encuentro/notice/Notice.module.css')).toContain(':global([data-lab]) ~ .notice { display: none; }');
  });

  it.each(LANGUAGES)('says what is measured, and it is as easy to say no (%s)', (language) => {
    show(<Notice />, language);
    const c = dictionaries[language].cookieBanner;
    const notice = screen.getByRole('region', { name: whole(c.title) });
    expect(notice.textContent).toContain(whole(c.text));
    expect(within(notice).getByRole('link').getAttribute('href')).toBe('/privacy');
    expect(within(notice).getAllByRole('button').map((button) => button.textContent)).toEqual([c.decline, c.accept]);
  });

  it.each([['decline', 'essential'], ['accept', 'accepted']])('keeps the choice and does not ask again anywhere (%s)', (which, kept) => {
    document.documentElement.dataset.consent = 'pending';
    const { unmount } = show(<Notice />);
    fireEvent.click(screen.getByRole('button', { name: dictionaries.es.cookieBanner[which] }));
    expect(localStorage.getItem(CONSENT_KEY)).toBe(kept);
    expect(screen.queryByRole('region')).toBeNull();
    expect(document.documentElement.dataset.consent).toBeUndefined();
    unmount();
    show(<Notice />);
    expect(screen.queryByRole('region')).toBeNull();
  });
});

describe('The night that falls over the closing', () => {
  let [gl, host] = [];
  const pass = (ms) => vi.advanceTimersByTime(ms);
  const paints = (ms) => { const was = gl.drawArrays.mock.calls.length; pass(ms); return gl.drawArrays.mock.calls.length - was; };
  const said = (name) => gl.uniform1f.mock.calls.findLast(([at]) => at === name)[1];
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    const all = { getProgramParameter: () => true, isContextLost: () => false, getExtension: () => null, getParameter: () => 'A card', getAttribLocation: () => 0, createProgram: () => ({}), getUniformLocation: (_, name) => name };
    gl = new Proxy(all, { get: (it, name) => { if (!(name in it)) it[name] = /^[A-Z\d_]+$/.test(name) ? name : vi.fn(); return it[name]; } });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl);
    vi.stubGlobal('IntersectionObserver', class { constructor(tell) { this.tell = tell; } observe() { this.tell([{ isIntersecting: true }]); } disconnect() {} });
    host = document.createElement('div');
    host.getBoundingClientRect = () => ({ width: 1440, height: 'done' in host.dataset ? 100 : 1200 });
  });

  it('is paper until it is told, falls once, and leaves only its edge, with nothing painted any more', () => {
    const onReady = vi.fn();
    const dusk = createDusk({ host, edge: () => 100, onReady });
    dusk.setMotion({ reduced: false, paused: false });
    pass(200);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(said('uGoes')).toBe(0);
    expect(paints(1000)).toBe(0);
    dusk.begin();
    pass(500);
    const early = said('uGoes');
    expect(early).toBeGreaterThan(0);
    pass(500);
    expect(said('uGoes')).toBeGreaterThan(early);
    expect(host.dataset.done).toBeUndefined();
    pass(FALLS * 1000);
    expect(host.dataset.done).toBe('');
    // The canvas is as small as the strip that is left.
    expect(host.firstChild.height).toBe(100);
    expect(paints(2000)).toBe(0);
    dusk.begin();
    expect(paints(500)).toBeLessThan(3);
    dusk.destroy();
    expect(host.children).toHaveLength(0);
  });

  it('has already fallen for whoever does not want motion, or gets there before it does', () => {
    [[{ reduced: true, paused: false }], [{ reduced: false, paused: true }], [{ reduced: false, paused: false }, true]].forEach(([motion, over]) => {
      delete host.dataset.done;
      const dusk = createDusk({ host, edge: () => 100 });
      dusk.setMotion(motion);
      dusk.begin(over);
      pass(100);
      expect(host.dataset.done).toBe('');
      expect(paints(1000)).toBe(0);
      dusk.destroy();
    });
  });

  it('leaves the circle of the styles to the browsers without a graphics card', () => {
    HTMLCanvasElement.prototype.getContext.mockReturnValue(null);
    expect(createDusk({ host, edge: () => 100 })).toBeNull();
    const css = read('components/lab/encuentro/closing/Closing.module.css');
    expect(css).toContain('.section[data-waits]:not([data-dusk]) .night { clip-path: circle(0 at 50% 44%); }');
    expect(css).toContain('.section[data-dusk] .night { clip-path: none; transition: none; }');
  });
});

describe('When a section begins', () => {
  it('does so when enough of it is seen or, with the page very enlarged, when it fills most of the window', () => {
    let tell;
    vi.stubGlobal('IntersectionObserver', class { constructor(say) { this.say = say; } observe() { tell = this.say; } disconnect() {} });
    const Part = () => { const place = React.useRef(null); const { begun } = useRun(place, { reduced: false, paused: false }, 0.45); return <p ref={place}>{begun ? 'begun' : 'waits'}</p>; };
    const seen = (ratio, height) => act(() => tell([{ isIntersecting: true, intersectionRatio: ratio, intersectionRect: { height } }]));
    const { container, unmount } = render(<Part />);
    seen(0.4, 300);
    expect(container.textContent).toBe('waits');
    seen(0.45, 340);
    expect(container.textContent).toBe('begun');
    unmount();
    const other = render(<Part />);
    seen(0.2, window.innerHeight * 0.7);
    expect(other.container.textContent).toBe('begun');
  });
});
