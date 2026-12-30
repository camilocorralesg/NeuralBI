'use client';

import { useState } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import { BRAND_ASSETS } from '../shared/assets';
import StudioBar from '../shared/StudioBar';
import FocoHeroCanvas from './FocoHeroCanvas';
import FocoWhyStage from './FocoWhyStage';
import { FOCO_COPY } from './focoData';
import s from './Foco.module.css';

/**
 * Prototype 1: «Foco» (Hero + Why NeuralBI)
 * References adapted: Rogo (architectural diamond lattice & studio light tracking the pointer),
 * Cantor8 (72 curved convergent data filaments), Anime.js (calibrated watchmaker bezel
 * morphing across the 3 reasons of Why NeuralBI).
 */
export default function FocoPage() {
  const { language, setLanguage, t } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const copy = FOCO_COPY[lang];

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
      <a href="#foco-main" className={s.skipLink}>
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
              className={s.headerCta}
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

      <main id="foco-main">
        {/* SECTION 1: HERO */}
        <section id="top" className={s.hero}>
          <FocoHeroCanvas
            paused={paused}
            ctaFocused={ctaFocused}
            coreLabel={copy.coreLabel}
            coreSub={copy.coreSub}
            ariaLabel={copy.canvasAria}
          />

          <div className={s.heroContent}>
            <div className={s.heroLeft}>
              <h1 className={s.heroTitle}>
                {t.hero.h1Line1} {t.hero.h1Line2}
              </h1>
              <p className={s.heroSub}>{t.hero.sub}</p>

              <div className={s.heroCtaWrap}>
                <a
                  href="/NeuralBI/#contact"
                  className={s.primaryPill}
                  onMouseEnter={() => setCtaFocused(true)}
                  onMouseLeave={() => setCtaFocused(false)}
                  onFocus={() => setCtaFocused(true)}
                  onBlur={() => setCtaFocused(false)}
                >
                  <span className={s.pillDot} aria-hidden="true" />
                  <span>{t.hero.cta}</span>
                </a>
              </div>

              <p className={s.heroFact}>{t.hero.fact}</p>
            </div>
          </div>

          <div className={s.heroBottomBar}>
            <a href="#why" className={s.scrollLink}>
              <span>{copy.scrollPrompt}</span>
              <span className={s.scrollLine} aria-hidden="true" />
            </a>

            <button
              type="button"
              className={s.pauseBtn}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? copy.resume : copy.pause}
            </button>
          </div>
        </section>

        {/* SECTION 2: WHY NEURALBI */}
        <FocoWhyStage lang={lang} manifesto={t.manifesto} />
      </main>

      <StudioBar current="foco" />
    </div>
  );
}
