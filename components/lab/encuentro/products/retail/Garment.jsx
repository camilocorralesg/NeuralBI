import React from 'react';
import s from './Garment.module.css';

/** What the shops sell, seen from the front on a table of 48 by 48: `[the cloth, its seams]`. */
const CUTS = {
  raincoat: ['M17 13.5 10.5 17 5 34.5l5.6 1.8L14.4 27v15.5h19.2V27l3.8 9.3 5.6-1.8L37.5 17 31 13.5C32 4 16 4 17 13.5Z', 'M17 13.5c2 3.6 12 3.6 14 0M24 16.4v26M17.6 33.5h3.4M27 33.5h3.4'],
  umbrella: ['M5 24.5C5 12.5 13.5 6.5 24 6.5s19 6 19 18c-3-3.2-6.5-3.2-9.5 0-3-3.2-6.5-3.2-9.5 0-3-3.2-6.5-3.2-9.5 0-3-3.2-6.5-3.2-9.5 0Z', 'M24 3.5v3M24 24.5v14.3a3.9 3.9 0 0 1-7.8 0'],
  boots: ['M13.5 6h12v21.5c0 3 2 4 6 5 6 1.5 8.5 3 8.5 7V42H13.5Z', 'M13.5 11.5h12M13.5 37.5h26.2'],
  sweater: ['M17.5 9 10 12.5 4.5 32l5.7 1.8L14 25v16.5h20V25l3.8 8.8 5.7-1.8L38 12.5 30.5 9c-2 3.4-11 3.4-13 0Z', 'M14 37.2h20'],
  jeans: ['M14 5.5h20L37 42.5H27L24 20l-3 22.5H11Z', 'M13.5 10.5h21M24 10.5V20'],
  sneakers: ['M5 35.5V20c3 1.8 7 .6 9.2-3.5L26 26c4 2.4 17 1.6 17 7.2v2.3Z', 'M5 31.5h38M18.5 20l3-3M22.5 23.2l3-3'],
  shirt: ['M17 8.5 5 14.5 9 24l5-2v19.5h20V22l5 2 4-9.5-12-6c-2 4.4-12 4.4-14 0Z', ''],
  cap: ['M8 29.5C8 18 14.5 11.5 23.5 11.5S38 18 38 27.5c3.5 1.3 6 3.2 6 5.5-4 2-6.5 1.6-9.5.6-8-2.7-17-1.6-26.5-.6Z', 'M8 29.5c9-2.5 20-3.8 30-2'],
  socks: ['M16 5.5h12V25c0 3.5-3.5 6.5-7.5 10.5-4.5 4.5-11 6-12.3 0C7.3 31 16 28 16 22.5Z', 'M16 11h12M8.8 31.5c3-.6 6 1.2 7 5.5'],
  sandals: ['M5 30c0-3.2 4-3.6 9-4.8 6-1.4 9-1.5 14-1.5 7 0 15 1 15 5v3.8H5Z', 'M12.5 25.6C13.5 16.5 22.5 14 27 23.7M29 23.7c1.5-6.5 7-6.5 9 .9'],
};
/** A garment as a small drawing. `lit`: it is the one that matters now. */
export function Garment({ of, lit, className = '' }) {
  const [cloth, seams] = CUTS[of];
  return <svg viewBox="0 0 48 48" className={`${s.garment} ${className}`} data-lit={lit ? '' : undefined}><path d={cloth} />{seams && <path d={seams} data-seam="" />}</svg>;
}

/** The raincoat of the case, whole and with its label on. */
export function Raincoat({ className = '' }) {
  return (
    <svg viewBox="0 0 124 122" className={`${s.coat} ${className}`}>
      <path d="M31 35C24 41 20 58 14 83l13 4 10-31Z" /><path d="M89 35c7 6 11 23 17 48l-13 4-10-31Z" />
      <path d="M46 28 31 35l6 21-4 57c13 4 41 4 54 0l-4-57 6-21-15-7c-5 7-23 7-28 0Z" />
      <path d="M45 28C42 12 51 4 60 4s18 8 15 24c-5 7-25 7-30 0Z" />
      <path d="M51.5 25.5C50 16 54 11 60 11s10 5 8.5 14.5c-3 3.5-14 3.5-17 0Z" data-deep="" />
      <path d="M57 33v82.7M64 33v82.7M34.5 47c7 3.5 15 5 22.5 5M85.5 47c-7 3.5-14 5-21.5 5M16 76.5l13 4M104 76.5l-13 4M33.8 105c14 4 38.4 4 52.4 0" data-seam="" />
      <path d="M39 76h13.5v5H39ZM68.5 76H82v5H68.5Z" /><path d="M40.5 81v13h10.5V81M70 81v13h10.5V81" data-seam="" />
      {[44, 58, 72, 86, 100].map((y) => <circle key={y} cx="60.5" cy={y} r="1.5" />)}
      <path d="M99 85.5c1 4 5 4 7 7" data-seam="" /><path d="m104 91.5 6-1.5 7 5.5 3 14-10.5 2.5-5-13.5Z" data-card="" /><path d="m108.5 103 7-1.7M109.5 106.5l7-1.7" data-seam="" />
    </svg>
  );
}
