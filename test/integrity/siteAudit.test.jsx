import React from 'react';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { translations } from '../../lib/translations';
import Loading from '../../app/loading';
import Foot from '../../components/lab/encuentro/foot/Foot';
import { LanguageProvider } from '../../context/LanguageContext';

const root = resolve(__dirname, '../..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');

const code = (folder) => readdirSync(resolve(root, folder), { recursive: true, withFileTypes: true }).filter((one) => one.isFile() && /\.(jsx?|css)$/.test(one.name)).map((one) => resolve(one.parentPath, one.name));

beforeEach(() => { vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} }); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('The site audit of 2026-11-08', () => {
  it('sends the footer to its own legal pages through the base path, and to Microsoft docs in a new tab', () => {
    render(<LanguageProvider><Foot /></LanguageProvider>);
    // next/link carries the /NeuralBI base path; a bare <a href="/privacy"> did not.
    expect(read('components/lab/encuentro/foot/Foot.jsx')).toMatch(/href\.startsWith\('\/'\)\s*\?\s*<Link href=\{href\}/);
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).not.toHaveAttribute('target');
    expect(screen.getByRole('link', { name: 'Terms of Service' })).not.toHaveAttribute('target');
    screen.getAllByRole('link', { name: 'Official Documentation' }).forEach((link) => {
      expect(link.getAttribute('href')).toMatch(/^https:\/\/learn\.microsoft\.com\//);
      expect(link).toHaveAttribute('target', '_blank');
    });
  });

  it('waits on the NeuralBI logo forming, never on a "neural pipeline" text', () => {
    render(<Loading />);
    const status = screen.getByRole('status', { name: 'Loading NeuralBI' });
    expect(status.querySelector('svg')).not.toBeNull();
    expect(status.querySelectorAll('path').length).toBeGreaterThan(10);
    expect(status.textContent).toBe('');
    expect(read('app/loading.jsx')).not.toMatch(/INITIALIZING|pipeline/i);
    expect(read('components/intro/LogoForming.module.css')).toMatch(/prefers-reduced-motion: reduce/);
  });

  it('says it plainly: no jargon in either language', () => {
    const jargon = /seamless|cognitiv|zero[- ](processing )?friction|surgically|applied intelligence|absolutely|high-velocity|eradicat|make it think|transmitting|cero fricci|quirúrgic|inteligencia aplicada|erradi|vías neuronales|neural pathways/i;
    const found = [];
    const walk = (value, path) => {
      if (typeof value === 'string') { if (!path.endsWith('.id') && jargon.test(value)) found.push(`${path}: ${value}`); }
      else if (value && typeof value === 'object') Object.entries(value).forEach(([key, child]) => walk(child, `${path}.${key}`));
    };
    walk(translations, 'translations');
    expect(found).toEqual([]);
  });

  it('keeps the Volt italic for the hero and the closing call; every section title is plain', () => {
    for (const language of ['en', 'es']) {
      const t = translations[language];
      const titles = [t.manifesto.sectionTitle, t.arsenal.sectionTitle, t.methodology.sectionTitle, t.verticals.sectionTitle,
        t.impact.titleLine1, t.impact.titleLine2, t.faq.sectionTitle];
      titles.forEach((title) => expect(title).not.toMatch(/\*/));
      expect(t.footerCta.headlinePart2).toMatch(/^\*.+\*$/);
    }
  });

  it('sets every section title at one size, always under the hero h1', () => {
    expect(read('app/globals.css')).toMatch(/--type-h2: clamp\(2rem, 1\.2rem \+ 2\.2vw, 3rem\);/);
    expect(read('components/lab/base/Base.module.css')).toMatch(/\.sectionTitle \{ font-size: min\(var\(--type-h2/);
  });

  it('never imports framer-motion’s `motion`, that brings all of its features to the first load', () => {
    const brings = /import \{[^}]*\bmotion\b[^}]*\} from ['"]framer-motion['"]|import \* as \w+ from ['"]framer-motion['"]/;
    [...code('app'), ...code('components')].forEach((file) => expect(readFileSync(file, 'utf8'), file).not.toMatch(brings));
  });

  it('puts every section on one container', () => {
    expect(read('app/globals.css')).toMatch(/--container: 1320px;[\s\S]*--gutter: clamp\(20px, 3vw, 40px\);/);
    for (const file of ['work/Work', 'phases/light/Light', 'services/fields/Fields']) {
      expect(read(`components/lab/encuentro/${file}.module.css`), file).toMatch(/max-width: calc\(var\(--container\) \+ 2 \* var\(--gutter\)\)/);
    }
    for (const file of ['integrations/calm/Calm', 'sectors/story/Story', 'results/moving/Moving', 'questions/Discs', 'closing/Closing']) {
      expect(read(`components/lab/encuentro/${file}.module.css`), file).toMatch(/var\(--gutter\)/);
    }
  });

  it('ships no three.js: every picture runs on a bare WebGL renderer', () => {
    const pkg = JSON.parse(read('package.json'));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    ['three', '@react-three/fiber', '@react-three/drei', 'ogl'].forEach((name) => expect(deps[name], name).toBeUndefined());
    [...code('app'), ...code('components')].forEach((file) => expect(readFileSync(file, 'utf8'), file).not.toMatch(/from ['"](three|ogl|@react-three\/[\w-]+)['"]/));
  });

  it('loads the signature face as a tiny WOFF2 of its letters', () => {
    const css = read('app/globals.css');
    expect(css).toMatch(/font-family: 'Absolut';\s*src: url\('\/NeuralBI\/assets\/fonts\/AbsolutMedium-signature\.woff2'\) format\('woff2'\);/);
    expect(statSync(resolve(root, 'public/assets/fonts/AbsolutMedium-signature.woff2')).size).toBeLessThan(4096);
  });

  it('gives the footer\'s logos lazy loading and their size', () => {
    const logos = read('components/lab/encuentro/foot/Foot.jsx').match(/<img [^>]*>/g);
    expect(logos.length).toBeGreaterThan(1);
    logos.forEach((logo) => { expect(logo).toContain('loading="lazy"'); expect(logo).toMatch(/width="\d+" height="\d+"/); });
  });

  it('carries nothing of the home before this one', () => {
    ['components/App.jsx', 'components/sections', 'components/graphics', 'components/mockups'].forEach((file) => expect(existsSync(resolve(root, file)), file).toBe(false));
    expect(translations.en.caseStudy).toBeUndefined();
    expect(translations.en.integrations).toBeUndefined();
  });
});
