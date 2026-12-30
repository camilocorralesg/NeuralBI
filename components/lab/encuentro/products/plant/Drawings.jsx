import React from 'react';
import s from './Drawings.module.css';

const THREADS = [9.5, 19, 28.5];
/** The thread of a neck: a ridge that goes up from left to right. The one that is `short` stops before it gets there. */
const ridge = (y, end = 29) => { const at = (x) => y + 3 - (x / 29) * 3; return `M-29 ${at(-29)}C-16 ${at(-29) + 1.6} ${end - 14} ${at(end) + 1} ${end} ${at(end)}`; };

/**
 * A preform, the tube that a bottle is blown from: its lip, its thread, its ring and its body, seen against the light, with the hole it has
 * inside. It hangs from 0, 0, and is 72 wide and 222 tall. `short`: its first thread does not get to the end.
 */
export function Preform({ short }) {
  return (
    <g className={s.preform}>
      <path className={s.skin} d="M-27 0H27V55H26.5L26 68C25 110 23.6 160 23 195A23 23 0 0 1 3 217.6V221H-3V217.6A23 23 0 0 1-23 195C-23.6 160-25 110-26 68L-26.5 55H-27z" />
      <path className={s.hole} d="M-21 1.5H21V58C21 68 16.4 72 16 82L14 195A14 13 0 0 1-14 195L-16 82C-16.4 72-21 68-21 58z" />
      <path className={s.shine} d="M-11 62C-11 70-10 74-10 84L-8.8 190H-4.8L-4.6 84C-4.6 74-5 70-5 62zM9.4 86L8.6 176H10.4L11.6 86z" />
      {THREADS.map((y, i) => <g key={y}><path className={s.ridge} d={ridge(y, short && !i ? 3 : 29)} /><path className={s.top} d={ridge(y, short && !i ? 2.4 : 29)} /></g>)}
      {short && <path className={s.missing} d="M9 9.6C15 9 22 8.2 30 7.4" />}
      <rect className={s.ring} x="-28.4" y="-1" width="56.8" height="6" rx="2.2" /><rect className={s.ring} x="-32" y="40" width="64" height="4.6" rx="2.2" /><rect className={s.ring} x="-36" y="50" width="72" height="6" rx="2.6" />
    </g>
  );
}

/** The same preform from afar, 26 by 58 and all of one colour. */
export const Sample = ({ short }) => <path d={`M5 0H21V2.4H5zM4 4.2L${short ? 13 : 22} 3V5.2L4 6.6zM4 8L22 6.8V9L4 10.4zM3.4 11.8H22.6V13.4H3.4zM2 14.8H24V17H2zM5.4 18.4H20.6L20 49.4A7 7 0 0 1 6 49.4z`} />;

/** The pump of the machine from its side, 160 by 76: the motor, the coupling, the bearing that wears out and the pump. */
export function Pump() {
  return (
    <g className={s.pump}>
      <path d="M16 24H66a6 6 0 0 1 6 6V56a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6zM125 20H139a8 8 0 0 1 8 8V56a8 8 0 0 1-8 8H125a8 8 0 0 1-8-8V28a8 8 0 0 1 8-8zM125 6H139V21H125zM147 34H153V50H147z" />
      <path className={s.dark} d="M4 70H156V76H4zM16 62H28V70H16zM54 62H66V70H54zM101 58H113V70H101zM126 64H140V70H126zM30 14H50a2 2 0 0 1 2 2V24H28V16a2 2 0 0 1 2-2zM121 2H143V7H121zM152 30H156V54H152zM18 31H64V33H18zM18 37H64V39H18zM18 43H64V45H18zM18 49H64V51H18zM18 55H64V57H18z" />
      <circle className={s.dark} cx="132" cy="42" r="13" /><circle cx="132" cy="42" r="5" />
      <path className={s.ink} d="M72 40.5H98V45.5H72zM78 32H84V54H78zM86 32H92V54H86z" />
      <rect className={s.part} x="97" y="28" width="20" height="30" rx="3" /><g className={s.ink}><circle cx="107" cy="34.5" r="3.4" /><circle cx="107" cy="51.5" r="3.4" /><path d="M97 41.4H117V44.6H97z" /></g>
    </g>
  );
}
