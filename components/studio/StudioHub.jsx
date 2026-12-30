'use client';

import Link from 'next/link';
import { useLanguage } from '../../context/LanguageContext';
import { BRAND_ASSETS } from './shared/assets';
import s from './StudioHub.module.css';

const HUB_COPY = {
  es: {
    title: 'Hero y Por qué NeuralBI: dos direcciones',
    subtitle: 'Dos prototipos SaaS corporativos independientes en /studio, diseñados desde cero sin afectar /lab ni la portada publicada. Cada uno parte de referencias distintas y desarrolla solo el Hero y la segunda sección con foco en detalle visual e interacción.',
    isolationNote: 'Espacio aislado en /studio · No indexado',
    openBtn: 'Abrir prototipo',
    refHeading: 'Referencias adaptadas',
    diffHeading: 'Concepto visual',
    tryHeading: 'Qué probar en Hero y Sección 2',
    ctaHeading: 'Botón principal',
    prototypes: [
      {
        id: 'foco',
        name: 'Foco',
        href: '/studio/foco',
        tagline: 'Trama arquitectónica iluminada hacia el cursor y un instrumento óptico que reúne sus sistemas.',
        references: [
          { name: 'Rogo', url: 'https://antiwebslop.com/referencias/rogo-5b17d2' },
          { name: 'Cantor8', url: 'https://antiwebslop.com/referencias/sitio/cantor8-io/hero' },
          { name: 'Anime.js', url: 'https://antiwebslop.com/referencias/sitio/animejs-com/hero' },
        ],
        structure: 'Campo de rombos obsidiana con haz de luz direccional que sigue al puntero y un dial calibrado de 120 marcas y 72 filamentos convergentes; al bajar, el mismo instrumento óptico se reconfigura para demostrar cada una de las tres razones.',
        tryIt: 'Mueva el puntero por el hero, acérquelo a «Agendar Llamada» para ver converger los filamentos y luego alterne las 3 razones en Por qué NeuralBI (perímetro DLP, cronógrafo de 13 semanas y orden OT-904 clicable).',
        ctaStyle: 'Píldora mate (#f2f4ef) con punto de foco que enciende a Volt (#c6ff34) al interactuar.',
      },
      {
        id: 'marco',
        name: 'Marco',
        href: '/studio/marco',
        tagline: 'Encuadre escultórico con muescas limpias sobre un campo halftone cinético en vivo.',
        references: [
          { name: 'Caldera', url: 'https://antiwebslop.com/referencias/sitio/caldera-xyz/hero' },
          { name: 'Hone', url: 'https://antiwebslop.com/referencias/hone-web-7d2f' },
          { name: 'Subframe', url: 'https://antiwebslop.com/referencias/subframe-2a6c58' },
        ],
        structure: 'Dos muescas cóncavas precisas recortan un lienzo topográfico de puntos en movimiento para que el titular y la acción vivan sobre negro puro; sigue un escenario de tres pruebas reales (convergencia en tenant, regla de 13 semanas y comparador deslizable).',
        tryIt: 'Recorra el campo de puntos con el puntero y en Por qué NeuralBI pruebe las tres pruebas: seleccione fuentes en la convergencia, inspeccione los sprints y arrastre la línea vertical del comparador ERP vs. Power Apps.',
        ctaStyle: 'Placa recta arquitectónica (4 px) en Volt (#c6ff34) con texto negro.',
      },
    ],
  },
  en: {
    title: 'Hero & Why NeuralBI: two directions',
    subtitle: 'Two independent corporate SaaS prototypes under /studio, built from scratch without touching /lab or the published site. Focused solely on the Hero and Section 2 with bespoke interactive craft.',
    isolationNote: 'Isolated workspace under /studio · Noindex',
    openBtn: 'Open prototype',
    refHeading: 'Adapted references',
    diffHeading: 'Visual concept',
    tryHeading: 'What to test in Hero & Section 2',
    ctaHeading: 'Primary action',
    prototypes: [
      {
        id: 'foco',
        name: 'Focus',
        href: '/studio/foco',
        tagline: 'Architectural studio-lit lattice paired with a calibrated optical instrument converging enterprise systems.',
        references: [
          { name: 'Rogo', url: 'https://antiwebslop.com/referencias/rogo-5b17d2' },
          { name: 'Cantor8', url: 'https://antiwebslop.com/referencias/sitio/cantor8-io/hero' },
          { name: 'Anime.js', url: 'https://antiwebslop.com/referencias/sitio/animejs-com/hero' },
        ],
        structure: 'Obsidian diamond-facet light field tracking the pointer alongside a 120-tick calibrated circular bezel with 72 curved filaments; below, the same lens reconfigures to prove all three reasons.',
        tryIt: 'Glide across the hero, hover Book a Call to tighten filament alignment, then switch all 3 reasons in Why NeuralBI (DLP boundary, 13-week chronograph, and clickable work order OT-904).',
        ctaStyle: 'Matte off-white pill (#f2f4ef) with focus dot shifting to Volt (#c6ff34).',
      },
      {
        id: 'marco',
        name: 'Frame',
        href: '/studio/marco',
        tagline: 'Sculptural concave L-notched architectural frame carving a live kinetic halftone canvas.',
        references: [
          { name: 'Caldera', url: 'https://antiwebslop.com/referencias/sitio/caldera-xyz/hero' },
          { name: 'Hone', url: 'https://antiwebslop.com/referencias/hone-web-7d2f' },
          { name: 'Subframe', url: 'https://antiwebslop.com/referencias/subframe-2a6c58' },
        ],
        structure: 'Two crisp concave cutouts cradle the headline and CTA on pure black against a living halftone dot topography, leading into a three-proof stage (tenant convergence, 13-week ruler, draggable UI comparator).',
        tryIt: 'Move the cursor over the halftone field, then test all three proofs in Why NeuralBI: inspect source convergence, click sprint blocks, and drag the Before/After ERP comparator.',
        ctaStyle: 'Sharp architectural plate (4px) in Volt (#c6ff34) with obsidian ink.',
      },
    ],
  },
};

export default function StudioHub() {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const copy = HUB_COPY[lang];

  return (
    <div className={s.hub}>
      <header className={s.header}>
        <div className={s.container}>
          <div className={s.headerRow}>
            <img src={BRAND_ASSETS.logoFull} alt="NeuralBI" width="118" height="24" />
            <div className={s.headerMeta}>
              <span className={s.note}>{copy.isolationNote}</span>
              <button
                type="button"
                className={s.langBtn}
                onClick={() => setLanguage(lang === 'es' ? 'en' : 'es')}
              >
                {lang === 'es' ? 'English' : 'Español'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <div className={s.container}>
          <div className={s.intro}>
            <h1 className={s.title}>{copy.title}</h1>
            <p className={s.subtitle}>{copy.subtitle}</p>
          </div>

          <div className={s.compareGrid}>
            {copy.prototypes.map((proto) => (
              <section key={proto.id} className={s.panel} aria-label={proto.name}>
                <div className={s.panelHead}>
                  <h2 className={s.protoName}>{proto.name}</h2>
                  <p className={s.protoTagline}>{proto.tagline}</p>
                </div>

                <dl className={s.specList}>
                  <div className={s.specRow}>
                    <dt>{copy.refHeading}</dt>
                    <dd className={s.refLinks}>
                      {proto.references.map((ref) => (
                        <a
                          key={ref.url}
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={s.refAnchor}
                        >
                          {ref.name}
                        </a>
                      ))}
                    </dd>
                  </div>
                  <div className={s.specRow}>
                    <dt>{copy.diffHeading}</dt>
                    <dd>{proto.structure}</dd>
                  </div>
                  <div className={s.specRow}>
                    <dt>{copy.tryHeading}</dt>
                    <dd>{proto.tryIt}</dd>
                  </div>
                  <div className={s.specRow}>
                    <dt>{copy.ctaHeading}</dt>
                    <dd>{proto.ctaStyle}</dd>
                  </div>
                </dl>

                <div className={s.panelFoot}>
                  <Link
                    href={proto.href}
                    className={proto.id === 'foco' ? s.ctaPill : s.ctaPlate}
                  >
                    {copy.openBtn}: {proto.name}
                  </Link>
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
