'use client';

import { useEffect, useRef } from 'react';
import { FOCO_SOURCES } from './focoData';
import s from './Foco.module.css';

const PRODUCT_ARCS = [
  { color: '#f2c811', start: -1.45, span: 1.22 }, // Power BI
  { color: '#e7a2cd', start: 0.12, span: 1.22 },  // Power Apps
  { color: '#9bc5ec', start: 1.69, span: 1.22 },  // Power Automate
  { color: '#a2d8c1', start: 3.26, span: 1.22 },  // Copilot Studio
];

const FILAMENT_COUNT = 72;

function isReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * Full-bleed high-DPI 2D Canvas combining:
 * 1) Rogo-inspired architectural obsidian diamond-facet surface lit by a slow pointer-tracking beam.
 * 2) Cantor8 + Anime.js calibrated circular optical aperture with 120 precision ticks,
 *    4 Microsoft product identity arcs, and 72 curved filaments converging onto the Volt core.
 *
 * Pure 2D canvas: crisp on every GPU/CPU/browser, pauses offscreen & in hidden tabs,
 * and paints an exact finished still frame when paused or under reduced motion.
 */
export default function FocoHeroCanvas({ paused, ctaFocused, coreLabel, coreSub, ariaLabel }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    paused,
    ctaFocused,
    pointerX: 0.68,
    pointerY: 0.48,
    smoothX: 0.68,
    smoothY: 0.48,
    focusBlend: 0,
    visible: true,
    time: 2.4,
  });

  stateRef.current.paused = paused;
  stateRef.current.ctaFocused = ctaFocused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTs = 0;
    const reduced = isReducedMotion();
    const finePointer = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t) => {
      if (!width || !height) return;
      const st = stateRef.current;

      // True obsidian ground
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const wide = width >= 960;
      const cx = wide ? width * 0.69 : width * 0.5;
      const cy = wide ? height * 0.52 : height * 0.66;
      const radius = wide
        ? Math.min(width * 0.255, height * 0.375, 295)
        : Math.min(width * 0.36, height * 0.21, 152);

      // ------------------------------------------------------------------
      // 1) Rogo-inspired architectural diamond-facet lattice + directional studio light
      // ------------------------------------------------------------------
      const srcX = -width * 0.08;
      const srcY = -height * 0.12;
      const aimX = st.smoothX * width;
      const aimY = st.smoothY * height;
      const beamAngle = Math.atan2(aimY - srcY, aimX - srcX);
      const beamReach = Math.hypot(width, height) * 0.92;

      const pitch = wide ? 26 : 22;
      const half = pitch * 0.39;
      const cols = Math.ceil(width / pitch) + 1;
      const rows = Math.ceil(height / pitch) + 1;

      for (let r = 0; r < rows; r += 1) {
        const y = r * pitch + (pitch * 0.5);
        // Bottom fade to pure black (The Black Seam Rule)
        const seamFade = y > height * 0.78 ? Math.max(0, 1 - (y - height * 0.78) / (height * 0.22)) : 1;
        if (seamFade <= 0.01) continue;

        for (let c = 0; c < cols; c += 1) {
          const x = c * pitch + (r % 2 === 0 ? 0 : pitch * 0.5);
          const dx = x - srcX;
          const dy = y - srcY;
          const dist = Math.hypot(dx, dy);
          if (dist > beamReach) continue;

          let dAngle = Math.atan2(dy, dx) - beamAngle;
          while (dAngle > Math.PI) dAngle -= Math.PI * 2;
          while (dAngle < -Math.PI) dAngle += Math.PI * 2;

          const angular = Math.exp(-(dAngle * dAngle) / 0.14);
          const radial = Math.max(0, 1 - dist / beamReach);
          // Secondary quiet bloom behind the optical instrument
          const dialDist = Math.hypot(x - cx, y - cy);
          const dialGlow = Math.exp(-(dialDist * dialDist) / (radius * radius * 1.45)) * 0.32;

          // Keep text clearing dark on the left so words always exceed 12:1 contrast
          const textQuiet = wide && x < width * 0.44 ? 0.56 : 1;
          const intensity = Math.min(1, (angular * radial * 1.05 + dialGlow * 1.15) * seamFade * textQuiet);
          if (intensity < 0.03) continue;

          const rr = Math.round(14 + intensity * 30);
          const gg = Math.round(32 + intensity * 84);
          const bb = Math.round(23 + intensity * 48);
          const alpha = 0.1 + intensity * 0.52;

          ctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x, y - half);
          ctx.lineTo(x + half, y);
          ctx.lineTo(x, y + half);
          ctx.lineTo(x - half, y);
          ctx.closePath();
          ctx.fill();
        }
      }

      // ------------------------------------------------------------------
      // 2) Optical Bezel & Calibrated Rings (Anime.js + Cantor8 craft)
      // ------------------------------------------------------------------
      // Dark optical well so the filaments pop with crisp contrast
      const wellGrad = ctx.createRadialGradient(cx, cy, radius * 0.06, cx, cy, radius * 1.18);
      wellGrad.addColorStop(0, 'rgba(6, 10, 8, 0.94)');
      wellGrad.addColorStop(0.75, 'rgba(4, 6, 5, 0.88)');
      wellGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = wellGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Subtle architectural crosshairs extending slightly beyond bezel
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.18, cy);
      ctx.lineTo(cx - radius * 1.03, cy);
      ctx.moveTo(cx + radius * 1.03, cy);
      ctx.lineTo(cx + radius * 1.18, cy);
      ctx.moveTo(cx, cy - radius * 1.18);
      ctx.lineTo(cx, cy - radius * 1.03);
      ctx.moveTo(cx, cy + radius * 1.03);
      ctx.lineTo(cx, cy + radius * 1.18);
      ctx.stroke();

      // Outer graphite hairline ring
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.01, 0, Math.PI * 2);
      ctx.stroke();

      // 4 Microsoft Product Identity Arcs rotating very slowly along outer rim
      const arcSpin = t * 0.025;
      PRODUCT_ARCS.forEach((arc) => {
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = 0.42 + st.focusBlend * 0.36;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.045, arc.start + arcSpin, arc.start + arc.span + arcSpin);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // 120 Precision Chronograph Ticks
      const tickSpin = -t * 0.012;
      for (let i = 0; i < 120; i += 1) {
        const a = (i / 120) * Math.PI * 2 + tickSpin;
        const major = i % 10 === 0;
        const rIn = radius * (major ? 0.915 : 0.945);
        const rOut = radius * 0.985;
        ctx.strokeStyle = major ? 'rgba(232, 238, 229, 0.55)' : 'rgba(156, 168, 160, 0.22)';
        ctx.lineWidth = major ? 1.25 : 0.85;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
        ctx.stroke();
      }

      // Inner reference rings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.85, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(198, 255, 52, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.32, 0, Math.PI * 2);
      ctx.stroke();

      // ------------------------------------------------------------------
      // 3) 72 Convergent Enterprise Filaments (Cantor8 geometric rigor)
      // ------------------------------------------------------------------
      const innerR = radius * 0.84;
      const coreR = radius * 0.055;
      // Focal point responds gently to pointer & locks to exact center on CTA hover/focus
      const offsetScale = (1 - st.focusBlend) * radius * 0.09;
      const fx = cx + (st.smoothX - 0.5) * offsetScale;
      const fy = cy + (st.smoothY - 0.5) * offsetScale;

      for (let i = 0; i < FILAMENT_COUNT; i += 1) {
        const baseA = (i / FILAMENT_COUNT) * Math.PI * 2;
        const sx = cx + Math.cos(baseA) * innerR;
        const sy = cy + Math.sin(baseA) * innerR;

        // Perimeter calibrated node dot
        const primary = i % 12 === 0;
        ctx.fillStyle = primary ? '#d9e3d5' : 'rgba(195, 206, 198, 0.42)';
        ctx.beginPath();
        ctx.arc(sx, sy, primary ? 2.1 : 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Sweeping tangent control point that tightens smoothly when CTA is focused
        const swirl = (0.44 - st.focusBlend * 0.22) * Math.sin(i * 0.52 + t * 0.45);
        const midR = radius * (0.48 + 0.08 * Math.cos(i * 0.35 - t * 0.3));
        const cpA = baseA + swirl;
        const cpx = cx + Math.cos(cpA) * midR;
        const cpy = cy + Math.sin(cpA) * midR;

        const wave = 0.5 + 0.5 * Math.sin(i * 0.35 - t * 1.1);
        const lineAlpha = primary
          ? 0.32 + wave * 0.22 + st.focusBlend * 0.24
          : 0.1 + wave * 0.11 + st.focusBlend * 0.1;

        ctx.strokeStyle = primary
          ? `rgba(198, 255, 52, ${lineAlpha.toFixed(3)})`
          : `rgba(218, 232, 224, ${lineAlpha.toFixed(3)})`;
        ctx.lineWidth = primary ? 1.3 : 0.8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, fx, fy);
        ctx.stroke();

        // Gliding data packet beads on the 6 primary enterprise lines
        if (primary) {
          const u = ((t * 0.24 + i / FILAMENT_COUNT) % 1);
          const inv = 1 - u;
          const bx = inv * inv * sx + 2 * inv * u * cpx + u * u * fx;
          const by = inv * inv * sy + 2 * inv * u * cpy + u * u * fy;
          ctx.fillStyle = '#c6ff34';
          ctx.beginPath();
          ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Luminous Volt Focal Core (restrained, razor-sharp, never a giant neon fog)
      const coreHalo = ctx.createRadialGradient(fx, fy, 1, fx, fy, radius * 0.19);
      coreHalo.addColorStop(0, 'rgba(198, 255, 52, 0.55)');
      coreHalo.addColorStop(0.35, 'rgba(198, 255, 52, 0.16)');
      coreHalo.addColorStop(1, 'rgba(198, 255, 52, 0)');
      ctx.fillStyle = coreHalo;
      ctx.beginPath();
      ctx.arc(fx, fy, radius * 0.19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#080b09';
      ctx.strokeStyle = '#c6ff34';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(fx, fy, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#c6ff34';
      ctx.beginPath();
      ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Perimeter source annotations on desktop (crisp monospace telemetry)
      if (wide && radius > 180) {
        ctx.font = '400 11px ui-monospace, SFMono-Regular, monospace';
        ctx.fillStyle = 'rgba(184, 194, 186, 0.72)';
        FOCO_SOURCES.forEach((src) => {
          const rad = (src.angle * Math.PI) / 180;
          const lx = cx + Math.cos(rad) * (radius * 1.13);
          const ly = cy + Math.sin(rad) * (radius * 1.13);
          ctx.textAlign = Math.cos(rad) >= 0 ? 'left' : 'right';
          ctx.textBaseline = 'middle';
          ctx.fillText(src.label, lx, ly);
        });
      }
    };

    const tick = (ts) => {
      const st = stateRef.current;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      // Rogo smooth exponential pointer damping (tau ≈ 217ms)
      const k = 1 - Math.exp(-dt / 0.217);
      st.smoothX += (st.pointerX - st.smoothX) * k;
      st.smoothY += (st.pointerY - st.smoothY) * k;
      const targetFocus = st.ctaFocused ? 1 : 0;
      st.focusBlend += (targetFocus - st.focusBlend) * (1 - Math.exp(-dt / 0.18));

      if (!st.paused && !reduced) {
        st.time += dt;
      }

      draw(st.time);

      if (st.visible && !document.hidden && (!st.paused || Math.abs(targetFocus - st.focusBlend) > 0.005) && !reduced) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTs = 0;
      }
    };

    const start = () => {
      if (!rafId && stateRef.current.visible && !document.hidden && !reduced) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        draw(stateRef.current.time);
      }
    };

    const onPointerMove = (e) => {
      if (!finePointer || !width || !height) return;
      stateRef.current.pointerX = Math.max(0, Math.min(1, e.clientX / width));
      stateRef.current.pointerY = Math.max(0, Math.min(1, e.clientY / height));
      if (!rafId && !reduced) start();
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        lastTs = 0;
      } else if (!document.hidden) {
        start();
      }
    };

    let io;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((records) => {
        const latest = records[records.length - 1];
        stateRef.current.visible = Boolean(latest?.isIntersecting);
        if (!stateRef.current.visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
          lastTs = 0;
        } else if (stateRef.current.visible) {
          start();
        }
      });
      io.observe(canvas);
    }

    const onResize = () => {
      resize();
      draw(stateRef.current.time);
    };

    resize();
    draw(stateRef.current.time);
    start();

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [paused, ctaFocused]);

  return (
    <div className={s.heroStage}>
      <canvas ref={canvasRef} className={s.heroCanvas} role="img" aria-label={ariaLabel} />
      <div className={s.coreReadout} aria-hidden="true">
        <span className={s.coreReadoutTitle}>{coreLabel}</span>
        <span className={s.coreReadoutSub}>{coreSub}</span>
      </div>
    </div>
  );
}
