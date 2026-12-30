import localFont from 'next/font/local';

/*
 * «Instrumento», the two faces of the site (DESIGN.md, Typography), the same files NeuralNet serves. Both are
 * Google Fonts' own latin files (SIL OFL, licences beside them) with their axes cut to what the site sets: Archivo from
 * 400 to 700 and from 100% to 118% wide, Martian Mono from 400 to 700. A weight or a width outside those ranges needs
 * the files cut again.
 *
 * app/layout.jsx puts them on every page. Until the files arrive the words stand in a face of the visitor's own, sized
 * to take the same room (the «Respaldo» faces in app/globals.css), so nothing moves when they change. next/font's own fallback knows one
 * width only, and the headlines are set 18% wider.
 */

// One grotesque for headlines, text and controls, with its width axis.
export const archivo = localFont({
  src: './fonts/archivo-latin.woff2',
  variable: '--font-archivo',
  weight: '400 700',
  declarations: [{ prop: 'font-stretch', value: '100% 118%' }],
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Archivo Respaldo'],
});

// The mono sets figures and small labels: it is not preloaded, so the faces of the first screen's words arrive first.
export const martianMono = localFont({
  src: './fonts/martian-mono-latin.woff2',
  variable: '--font-martian',
  weight: '400 700',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  fallback: ['Martian Respaldo'],
});
