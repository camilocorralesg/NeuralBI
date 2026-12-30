'use client';

import { useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import { BRAND_ASSETS } from '../shared/assets';
import StudioBar from '../shared/StudioBar';
import MarcoHalftoneCanvas from './MarcoHalftoneCanvas';
import MarcoWhyStage from './MarcoWhyStage';
import { MARCO_COPY } from './marcoData';
import s from './Marco.module.css';

/**
 * Prototype 2: «Marco» (Hero + Why NeuralBI)
 * References adapted: Caldera (sculptural L-notched architectural frame over a kinetic
 * variable-dot halftone field), Hone (stepped horizontal transition seam & disciplined grid),
 * Subframe (convergent 3-sources-into-1 workspace + proportional sprint ruler + UI comparator).
 */
export default function MarcoPage() {
  const { language, setLanguage, t } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const copy = MARCO_COPY[lang];

  const [paused, setPaused] = useState(false);
  const [ctaFocused, setCtaFocused] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: '#why', label: t.manifesto.sectionTitle },
    { href: '/NeuralBI/#arsenal', label: t.nav.arsenal },
    { href: '/NeuralBI/#protocol', label: t.nav.protocol },
    { href: '/NeuralBI/#results', label: t.nav.results },
  ];

  return (
    <div className={s.page}>
      <a href="#marco-main" className={s.skipLink}>
        {copy.skip}
      </a>

      <header className={s.header}>
        <div className={s.headerInner}>
          <a href="#top" className={s.brandLink} aria-label="NeuralBI">
            <img src={BRAND_ASSETS.logoFull} alt="NeuralBI" width="116" height="24" />
          </a>

          <nav className={s.nav} aria-label="Principal">
            {navItems.map((item) => (
              <a key={item.label} href={item.href} className={s.navLink}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className={s.headerActions}>
            <button
              type="button"
              className={s.langBtn}
              aria-label={t.nav.selectLanguage}
              onClick={() => setLanguage(lang === 'es' ? 'en' : 'es')}
            >
              {lang === 'es' ? 'EN' : 'ES'}
            </button>
            <a
              href="/NeuralBI/#contact"
              className={s.headerBtn}
              onMouseEnter={() => setCtaFocused(true)}
              onMouseLeave={() => setCtaFocused(false)}
              onFocus={() => setCtaFocused(true)}
              onBlur={() => setCtaFocused(false)}
            >
              {t.nav.bookCall}
            </a>
            <button
              type="button"
              className={s.menuBtn}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? '×' : '≡'}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className={s.mobileMenu}>
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={s.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main id="marco-main">
        {/* SECTION 1: SCULPTURAL L-NOTCHED HERO (Caldera architecture adapted to NeuralBI obsidian) */}
        <section id="top" className={s.heroSection}>
          <div className={s.heroFrame}>
            {/* Living kinetic halftone topography filling the sculpted window */}
            <div className={s.canvasClip}>
              <MarcoHalftoneCanvas
                paused={paused}
                ctaFocused={ctaFocused}
                ariaLabel={copy.canvasAria}
              />

              {/* Restrained technical readouts anchored in the open corners of the halftone field */}
              <div className={s.fieldTopRight}>
                <span className={s.fieldTag}>{copy.telemetryTop}</span>
                <button
                  type="button"
                  className={s.fieldPauseBtn}
                  aria-pressed={paused}
                  onClick={() => setPaused((p) => !p)}
                >
                  {paused ? copy.resume : copy.pause}
                </button>
              </div>

              <div className={s.fieldBottomLeft}>
                <span className={s.fieldVoltDot} aria-hidden="true" />
                <div className={s.fieldBottomText}>
                  <span className={s.fieldMainLine}>{copy.telemetryBottom}</span>
                  <span className={s.fieldSubLine}>{copy.telemetrySample}</span>
                </div>
              </div>
            </div>

            {/* TOP-LEFT OBSIDIAN CUTOUT: Pure black cradle for monumental H1 */}
            <div className={s.notchTopLeft}>
              <h1 className={s.heroTitle}>
                {t.hero.h1Line1} {t.hero.h1Line2}
              </h1>
              {/* Smooth concave architectural corner fillets */}
              <svg className={s.filletTopRight} viewBox="0 0 28 28" aria-hidden="true">
                <path d="M 0 0 L 28 0 A 28 28 0 0 0 0 28 Z" fill="#000000" />
              </svg>
              <svg className={s.filletBottomLeft} viewBox="0 0 28 28" aria-hidden="true">
                <path d="M 0 0 L 28 0 A 28 28 0 0 0 0 28 Z" fill="#000000" />
              </svg>
            </div>

            {/* BOTTOM-RIGHT OBSIDIAN CUTOUT: Value prop + primary Volt CTA */}
            <div className={s.notchBottomRight}>
              <svg className={s.filletTopLeftInv} viewBox="0 0 28 28" aria-hidden="true">
                <path d="M 28 28 L 0 28 A 28 28 0 0 0 28 0 Z" fill="#000000" />
              </svg>
              <svg className={s.filletBottomLeftInv} viewBox="0 0 28 28" aria-hidden="true">
                <path d="M 28 28 L 0 28 A 28 28 0 0 0 28 0 Z" fill="#000000" />
              </svg>

              <p className={s.heroSub}>{t.hero.sub}</p>
              <div className={s.heroActions}>
                <a
                  href="/NeuralBI/#contact"
                  className={s.voltBtn}
                  onMouseEnter={() => setCtaFocused(true)}
                  onMouseLeave={() => setCtaFocused(false)}
                  onFocus={() => setCtaFocused(true)}
                  onBlur={() => setCtaFocused(false)}
                >
                  {t.hero.cta}
                </a>
                <a href="#why" className={s.quietLink}>
                  {t.manifesto.sectionTitle}
                </a>
              </div>
              <p className={s.heroFact}>{t.hero.fact}</p>
            </div>
          </div>
        </section>

        {/* SECTION 2: WHY NEURALBI */}
        <MarcoWhyStage lang={lang} manifesto={t.manifesto} />
      </main>

      <StudioBar current="marco" />
    </div>
  );
}
