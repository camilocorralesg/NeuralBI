'use client';

import { useEffect, useRef } from 'react';
import s from './Marco.module.css';

function isReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

/**
 * Caldera-inspired kinetic halftone dot-matrix canvas rendered strictly in NeuralBI's
 * obsidian, metallic olive-graphite, and Electric Volt crest palette.
 * Pure 2D Canvas: silky 60fps, identical across browsers/GPUs, pauses offscreen & hidden tabs.
 */
export default function MarcoHalftoneCanvas({ paused, ctaFocused, ariaLabel }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    paused,
    ctaFocused,
    pointerX: 0.62,
    pointerY: 0.36,
    smoothX: 0.62,
    smoothY: 0.36,
    focusBlend: 0,
    visible: true,
    time: 3.1,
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

      // Deep graphite-obsidian matte field inside the sculptural frame
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#070a08');
      bgGrad.addColorStop(0.55, '#0b100c');
      bgGrad.addColorStop(1, '#060807');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const step = width >= 760 ? 15 : 13;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const px = st.smoothX * width;
      const py = st.smoothY * height;
      const maxR = step * 0.43;

      for (let r = 0; r < rows; r += 1) {
        const y = r * step + step * 0.5;
        const ny = y / height;

        for (let c = 0; c < cols; c += 1) {
          const x = c * step + step * 0.5;
          const nx = x / width;

          // Sweeping diagonal architectural contour ribbons (Caldera-inspired kinetic topography)
          const diag = nx * 1.15 - ny * 0.85;
          const ridge1 = Math.sin(diag * 7.8 + Math.sin(ny * 4.2 + t * 0.35) * 0.85 - t * 0.52);
          const ridge2 = Math.cos((nx * 0.7 + ny * 1.1) * 5.2 + t * 0.32) * 0.55;
          const ridge3 = Math.sin(diag * 14.5 - t * 0.78) * 0.24;
          let field = (ridge1 + ridge2 + ridge3) / 1.79;

          // Subtle directional pointer wave (never creates a heavy central blob)
          const d = Math.hypot(x - px, y - py);
          const ripple = Math.exp(-(d * d) / (width * width * 0.032)) * 0.36;

          // Crisp alignment wave on CTA hover/focus
          const diagBand = Math.cos(diag * 10.5 - t * 1.2) * 0.35 * st.focusBlend;
          field = Math.max(0, Math.min(1, (field + 1) * 0.48 + ripple * 0.34 + diagBand * 0.3));

          // Dot size follows topographic elevation cleanly (crisp Swiss halftone precision)
          const radius = 0.85 + Math.pow(field, 2.05) * (maxR - 0.85);

          // Restrained luxury corporate ramp: obsidian -> graphite-emerald -> razor-sharp Volt crest ribbons (<7% viewport)
          let fill;
          if (field > 0.865) {
            fill = '#c6ff34';
          } else if (field > 0.74) {
            fill = '#84b029';
          } else if (field > 0.60) {
            fill = '#446129';
          } else if (field > 0.44) {
            fill = '#253525';
          } else if (field > 0.28) {
            fill = '#18211b';
          } else {
            fill = '#101512';
          }

          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle architectural coordinate hairline overlay inside the halftone canvas
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      const gx1 = Math.round(width * 0.333) + 0.5;
      const gx2 = Math.round(width * 0.666) + 0.5;
      const gy1 = Math.round(height * 0.5) + 0.5;
      ctx.beginPath();
      ctx.moveTo(gx1, 0);
      ctx.lineTo(gx1, height);
      ctx.moveTo(gx2, 0);
      ctx.lineTo(gx2, height);
      ctx.moveTo(0, gy1);
      ctx.lineTo(width, gy1);
      ctx.stroke();
    };

    const tick = (ts) => {
      const st = stateRef.current;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const k = 1 - Math.exp(-dt / 0.18);
      st.smoothX += (st.pointerX - st.smoothX) * k;
      st.smoothY += (st.pointerY - st.smoothY) * k;
      const targetFocus = st.ctaFocused ? 1 : 0;
      st.focusBlend += (targetFocus - st.focusBlend) * k;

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
      if (!finePointer) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stateRef.current.pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      stateRef.current.pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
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

  return <canvas ref={canvasRef} className={s.halftoneCanvas} role="img" aria-label={ariaLabel} />;
}
