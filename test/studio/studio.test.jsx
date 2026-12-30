import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext';
import { dictionaries } from '../../lib/i18n';
import StudioHub from '../../components/studio/StudioHub';
import FocoPage from '../../components/studio/foco/FocoPage';
import MarcoPage from '../../components/studio/marco/MarcoPage';
import { FOCO_INVOICE, FOCO_MILESTONES } from '../../components/studio/foco/focoData';
import { MARCO_CASE, MARCO_LEGACY_GRID, MARCO_SPRINTS } from '../../components/studio/marco/marcoData';

const ROOT = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const walk = (folder) =>
  fs.readdirSync(path.join(ROOT, folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(jsx?|css)$/.test(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name));

const renderWithLang = (ui, language = 'es') => {
  localStorage.setItem('neuralbi_lang', language);
  return render(<LanguageProvider>{ui}</LanguageProvider>);
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Studio isolation and engineering guardrails', () => {
  it('stays noindex and completely isolated from /lab, framer motion, and combined translations', () => {
    expect(read('app/studio/layout.jsx')).toMatch(/robots: \{ index: false, follow: false \}/);
    const studioFiles = [...walk('app/studio'), ...walk('components/studio')];
    expect(studioFiles.length).toBeGreaterThan(10);
    studioFiles.forEach((file) => {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, file).not.toMatch(/from ['"][^'"]*\blab\//);
      expect(content, file).not.toMatch(/import \{[^}]*\bmotion\b[^}]*\} from 'framer-motion'/);
      expect(content, file).not.toMatch(/from ['"][./]*(lib\/)?translations(\.es)?['"]/);
    });
  });

  it('keeps Foco and Marco strictly decoupled from each other', () => {
    walk('components/studio/foco').forEach((file) => {
      expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(/marco/);
    });
    walk('components/studio/marco').forEach((file) => {
      expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(/foco/);
    });
  });

  it('enforces CSS craft rules: no transition: all, fine-pointer hover, focus-visible and reduced motion', () => {
    const cssFiles = [...walk('app/studio'), ...walk('components/studio')].filter((f) => f.endsWith('.css'));
    cssFiles.forEach((file) => {
      expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(/transition:\s*all\b/);
    });
    ['components/studio/foco/Foco.module.css', 'components/studio/marco/Marco.module.css'].forEach(
      (file) => {
        const css = read(file);
        expect(css, file).toMatch(/:focus-visible/);
        expect(css, file).toMatch(/prefers-reduced-motion: reduce/);
        expect(css, file).toMatch(/@media \(hover: hover\) and \(pointer: fine\)/);
      }
    );
  });

  it('reconciles every sample financial, timing, and sprint figure accurately', () => {
    expect(Math.round(FOCO_INVOICE.subtotal * FOCO_INVOICE.taxRate)).toBe(FOCO_INVOICE.tax);
    expect(FOCO_INVOICE.subtotal + FOCO_INVOICE.tax).toBe(FOCO_INVOICE.total);
    expect(FOCO_INVOICE.total - FOCO_INVOICE.contractTotal).toBe(FOCO_INVOICE.variance);
    expect(FOCO_INVOICE.stepsMs.reduce((a, b) => a + b, 0)).toBe(FOCO_INVOICE.totalMs);

    expect(Math.round(MARCO_CASE.subtotal * MARCO_CASE.taxRate)).toBe(MARCO_CASE.tax);
    expect(MARCO_CASE.subtotal + MARCO_CASE.tax).toBe(MARCO_CASE.total);
    expect(MARCO_CASE.total - MARCO_CASE.contractTotal).toBe(MARCO_CASE.variance);
    expect(MARCO_CASE.quarterWeeks - MARCO_CASE.neuralWeeks).toBe(MARCO_CASE.savedWeeks);
    expect(MARCO_SPRINTS.reduce((sum, s) => sum + s.spanCols, 0)).toBe(MARCO_CASE.neuralWeeks);
    expect(MARCO_LEGACY_GRID).toHaveLength(14);
    FOCO_MILESTONES.forEach((ms) => {
      expect(ms.angleDeg).toBeGreaterThanOrEqual(-135);
      expect(ms.angleDeg).toBeLessThanOrEqual(-10);
    });
  });
});

describe('Studio Hub', () => {
  it.each(['es', 'en'])('presents Foco and Marco side-by-side with direct links (%s)', (lang) => {
    renderWithLang(<StudioHub />, lang);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/studio/foco');
    expect(hrefs).toContain('/studio/marco');
  });
});

describe.each([
  ['Foco', FocoPage],
  ['Marco', MarcoPage],
])('Prototype: %s (Hero + Why NeuralBI)', (_name, PageComponent) => {
  it.each(['es', 'en'])('renders single h1, verbatim Hero and Why NeuralBI copy, and valid assets (%s)', (lang) => {
    const t = dictionaries[lang];
    const { container } = renderWithLang(<PageComponent />, lang);

    const h1s = screen.getAllByRole('heading', { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toContain(t.hero.h1Line1);
    expect(screen.getByRole('heading', { level: 2, name: t.manifesto.sectionTitle })).toBeInTheDocument();

    t.manifesto.cards.forEach(({ title }) => {
      expect(container.textContent).toContain(title);
    });

    const imgs = [...container.querySelectorAll('img')];
    expect(imgs.length).toBeGreaterThanOrEqual(1);
    imgs.forEach((img) => {
      const rel = decodeURI(img.getAttribute('src')).replace('/NeuralBI/', 'public/');
      expect(fs.existsSync(path.join(ROOT, rel)), rel).toBe(true);
    });
  });
});

describe('Interactive visual proofs in Foco & Marco', () => {
  it('Foco: pauses canvas motion, morphs optical instrument across 3 reasons, and approves work order OT-904', () => {
    renderWithLang(<FocoPage />, 'es');
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    expect(screen.getByRole('button', { name: 'Reanudar' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /En producción en semanas/i }));
    expect(screen.getByText('2–8')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Adopción desde el primer día/i }));
    fireEvent.click(screen.getByRole('button', { name: /Aprobar orden en planta/i }));
    expect(screen.getByRole('button', { name: /Sincronizada en Dataverse · 42 ms/i })).toBeInTheDocument();
  });

  it('Marco: pauses halftone field, switches all 3 evidence stages, and operates the split UI comparator', () => {
    renderWithLang(<MarcoPage />, 'es');
    fireEvent.click(screen.getByRole('button', { name: 'Pausar campo' }));
    expect(screen.getByRole('button', { name: 'Reanudar campo' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /En producción en semanas/i }));
    expect(screen.getByText(/7 semanas recuperadas/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Adopción desde el primer día/i }));
    const slider = screen.getByRole('slider', { name: /Comparador entre interfaz NeuralBI/i });
    fireEvent.change(slider, { target: { value: '75' } });
    expect(slider.value).toBe('75');
    fireEvent.click(screen.getByRole('button', { name: /Aprobar orden en 1 toque/i }));
    expect(screen.getByRole('button', { name: /Aprobada · Sync Dataverse 42 ms/i })).toBeInTheDocument();
  });
});
