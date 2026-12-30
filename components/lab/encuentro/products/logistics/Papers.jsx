import React from 'react';
import s from './Papers.module.css';

/** The barcode of a paper or of a label: how wide each bar is and the space after it. `more` is what a paper goes without in a narrow place. */
const CODE = '2112312113122113211231121321121131122311213112211321123112131221';
const [BARS, WIDE] = [...CODE].reduce(([d, x], width, i) => [i % 2 ? d : `${d}M${x} 0h${width}v20h-${width}z`, x + Number(width)], ['', 0]);
export const Barcode = ({ more }) => <svg data-more={more ? '' : undefined} viewBox={`0 0 ${WIDE} 20`} preserveAspectRatio="none" className={s.code}><path d={BARS} /></svg>;
const Head = ({ name, no }) => <header><strong>{name}</strong><small>{no}</small></header>;
/** What is read in a paper: it is marked as with a pen once it has been. */
const Read = ({ children, on }) => <mark data-on={on || undefined}>{children}</mark>;
const Sign = ({ says, d }) => <div className={s.sign} data-more=""><svg viewBox="0 0 90 30"><path d={d} /></svg><small>{says}</small></div>;

/** What is sold: who to whom, how much of it and at what price. */
export function Invoice({ w, on }) {
  const [sells, buys, product, one, weight, total, sign] = w.says;
  return (
    <article className={s.paper} data-quiet={!on || undefined}>
      <Head {...w} />
      <dl data-more=""><div><dt>{sells}</dt><dd>{w.has[0]}</dd></div><div><dt>{buys}</dt><dd>{w.has[1]}</dd></div></dl>
      <table><thead><tr>{product.map((one_) => <th key={one_}>{one_}</th>)}</tr></thead><tbody><tr>{one.map((cell, i) => <td key={cell}>{i === 1 ? <Read on={on}>{cell}</Read> : cell}</td>)}</tr></tbody></table>
      <dl className={s.across}><div><dt>{weight}</dt><dd><Read on={on}>{w.has[2]}</Read></dd></div></dl>
      <p className={s.total}><small>{total}</small><strong><Read on={on}>{w.has[3]}</Read></strong></p>
      <Sign says={sign} d="M3 21C9 4 15 2 15 10S8 28 14 26 24 8 27 11 24 23 30 21 38 10 41 12 39 23 46 20 60 13 86 15" />
    </article>
  );
}
/** What is told to the customs, in the boxes of its form. `state`: what is wrong with its value (found) or that it has been put right (fixed). */
export function Declaration({ w, on, state }) {
  return (
    <article className={s.paper} data-quiet={!on || undefined} data-state={state}>
      <Head {...w} />
      <Barcode more />
      <dl className={s.boxes}>
        {w.says.map((name, i) => <div key={name} data-box={i}><dt>{name}</dt><dd>{i < 3 ? w.has[i] : i < 5 ? <Read on={on}>{w.has[i]}</Read> : <><Read on={on}><s>{w.has[5]}</s></Read><b>{w.has[6]}</b></>}</dd></div>)}
      </dl>
      <p className={s.word}><span data-on={state === 'found' || undefined} data-ink="">{w.notes[0]}</span><span data-on={state === 'fixed' || undefined}>{w.notes[1]}</span></p>
    </article>
  );
}
/** What goes in the truck: from where to where, and who takes it. */
export function Waybill({ w, on }) {
  return (
    <article className={s.paper} data-quiet={!on || undefined}>
      <Head {...w} />
      <div className={s.trip}><svg viewBox="0 0 100 12"><path d="M6 6H94" /><circle cx="6" cy="6" r="4" /><circle cx="94" cy="6" r="4" /></svg><span>{w.ends[0]}</span><span>{w.ends[1]}</span></div>
      <dl className={s.across}>{w.says.map((name, i) => <div key={name}><dt>{name}</dt><dd>{i ? <Read on={on}>{w.has[i]}</Read> : w.has[i]}</dd></div>)}</dl>
      <Sign says={w.sign} d="M4 14C12 2 18 6 13 16S6 27 14 24 27 6 31 9 25 25 33 22 45 6 49 9 46 22 53 19 64 8 68 12 66 21 86 12" />
    </article>
  );
}
