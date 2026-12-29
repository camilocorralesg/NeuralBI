import React from 'react';
import { LAND } from './map';
import s from './Land.module.css';

/** The map, as wide as `--wide` says: its place shows the part of it that it wants. `children` are drawn on it, and `over` is what is written, each thing with its `where`. */
export default function Land({ className = '', over, children }) {
  return (
    <div className={`${s.land} ${className}`}>
      <svg viewBox="0 0 570 285"><path d={LAND.others} className={s.far} /><path d={LAND.mexico + LAND.colombia} className={s.near} />{children}</svg>
      {over}
    </div>
  );
}
