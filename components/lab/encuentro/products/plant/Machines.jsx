import React from 'react';
import s from './Line.module.css';

/** A preform: the small tube of plastic that a bottle is blown from. It hangs from `x`, `y`, and is 8 by 20. */
const Piece = ({ x, y }) => <path transform={`translate(${x} ${y})`} d="M1.4 0h5.2v5h1.2v1.6H6.6L6.2 17a2.2 3 0 0 1-4.4 0L1.4 6.6H.2V5h1.2z" />;

const Dryer = () => (
  <g transform="translate(-27)">
    <path d="M30 6a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v24L57 43v5H43v-5L30 30z" /><path className={s.dark} d="M30 12h40v3H30zM32 32h3v22h-3zM65 32h3v22h-3z" />
    <path d="M76 25h15a2 2 0 0 1 2 2v27H74V27a2 2 0 0 1 2-2z" /><path className={s.dark} d="M78 30h11v6H78zM70 8h12v17h-3V11h-9z" /><path className={s.light} d="M37 18h4v10h-4z" />
  </g>
);
const Injection = () => (
  <>
    <path d="M4 40h92a2 2 0 0 1 2 2v12H2V42a2 2 0 0 1 2-2z" /><path d="M5 14h7v26H5zM20 14h6v26h-6zM38 14h6v26h-6zM74 18h20a2 2 0 0 1 2 2v20H72V20a2 2 0 0 1 2-2zM58 4h15l-4 13h-7z" />
    <path className={s.dark} d="M12 18h32v2H12zM12 34h32v2H12zM12 25h8v4h-8zM44 24h28v7H44zM26 21h5.2v12H26zM32.8 21H38v12h-5.2zM8 46h18v2.4H8zM8 50h12v1.6H8zM62 17h7v7h-7z" /><path className={s.light} d="M78 23h12v7H78z" />
  </>
);
const Cooler = () => (
  <g transform="translate(-7)">
    <path d="M10 10a3 3 0 0 1 3-3h74a3 3 0 0 1 3 3v40H10z" /><path className={s.dark} d="M14 50h8v4h-8zM78 50h8v4h-8zM10 43h80v2H10z" />
    {[31, 69].map((x) => <g key={x}><circle className={s.dark} cx={x} cy="25" r="14" /><path d={`M${x} 25c-7-3-8-9-3-11 4 0 5 5 3 11zM${x} 25c-1 7-7 9-10 5-1-4 4-6 10-5zM${x} 25c6-4 11-1 11 4-3 3-8 1-11-4z`} /></g>)}
  </g>
);
const Conveyor = () => (
  <>
    {[14, 34, 54, 74].map((x) => <Piece key={x} x={x} y={13} />)}
    <path d="M7 34h86a5 5 0 0 1 0 10H7a5 5 0 0 1 0-10z" /><g className={s.dark}>{[8, 25, 42, 58, 75, 92].map((x) => <circle key={x} cx={x} cy="39" r="2.8" />)}<path d="M16 44h4v10h-4zM80 44h4v10h-4z" /></g>
  </>
);
const Camera = () => (
  <g transform="translate(-15)">
    <path d="M18 5a3 3 0 0 1 3-3h58a3 3 0 0 1 3 3v49h-6V8H24v46h-6z" /><path className={s.dark} d="M41 8h18v9H41zM46 17h8v3h-8z" /><path className={s.light} d="M46 21h8l7 15H39z" />
    <Piece x={46} y={23} /><path className={s.dark} d="M24 43h52v3H24z" />
  </g>
);
/** The six machines of a line, seen from the front, 100 by 54, all of them standing on the same floor. What a machine is doing gives it its colour. */
const ORDER = [Dryer, Injection, Injection, Cooler, Conveyor, Camera];
export function Machine({ at }) {
  const One = ORDER[at];
  return <One />;
}
