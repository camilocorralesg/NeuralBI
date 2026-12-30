import React from 'react';
import { ArrowRight, CloudRain } from 'lucide-react';
import { Chip, Figure, Label, Panel, Plot, Pointer, Press, Product, Track, useAfter, useHand, useStory, Window } from '../kit';
import { Garment } from './Garment';
import s from './Sales.module.css';

const BEATS = [{ id: 'look', ms: 2000 }, { id: 'joins', ms: 2800 }, { id: 'sees', ms: 2300 }, { id: 'asks', ms: 2200 }, { id: 'solves', ms: 2200 }, { id: 'rest', ms: 2400 }];
/** What is sold in each of the twelve hours of the day, in millions: online, that adds up to 24.8, and in store, that opens two hours later, to 48.8. It rains from the ninth. */
const ONLINE = [0.9, 1.2, 1.5, 1.8, 2.2, 2.1, 1.7, 1.9, 2.4, 3.1, 3.4, 2.6];
const STORE = [0, 0, 2.4, 3.8, 5.6, 5.1, 3.9, 4.2, 5.4, 7.2, 6.8, 4.4];
const [TOP, RAIN] = [9.6, 8];
/** What a customer has bought by the end of each month since the first one, in thousands: all of them, and those who buy in both places. */
const WORTH = [[112, 158, 198, 233, 264, 296], [148, 232, 310, 386, 456, 524]];
const GROUP = [1, 0.96, 1.05, 1.02, 0.98, 1.03];
const BARS = [[52, 58, 49, 61, 66, 72, 92], [60, 64, 55, 62, 70, 74, 90], [48, 55, 60, 66, 74, 82, 90]];
const GOODS = [['raincoat', 24, 11, 3], ['umbrella', 19, 14, 14], ['boots', 11, 9, 9], ['sweater', 8, 22, 22], ['sneakers', 6, 9, 9]];
/** The raincoats there are in the two stores before and after the 8 change place. */
const MOVES = [[19, 11], [3, 11]];

/** Power BI: the day in the web and in the stores, who buys in both and what they are worth; and what the web offers that a store no longer has. */
export default function Sales({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [joined, sees, solved] = [is('joins'), is('sees'), is('solves')];
  const both = joined ? 1 : 0;
  return (
    <Product name="sales" canvas={canvas}>
      <Window path={w.path} aside={<span data-extra=""><Chip>{w.fresh}</Chip></span>} className={s.body}>
        {w.figures.map(([label, value, was, by, then, now], i) => (
          <Panel key={label} area={`f${i}`} extra={i === 1 || i === 2} told={i === 3 && solved}><Figure label={label} value={solved && then ? then : value} was={solved && now ? now : was} by={by} bars={BARS[i]} /></Panel>
        ))}
        <Panel area="chart" title={w.chart} extra>
          <div className={s.sides}>{w.sides.map(([side, sum], i) => <span key={side} data-side={i}>{side}<b>{sum}</b></span>)}<span>{w.unit}</span></div>
          <Plot className={s.plot}>
            {[8, 4, 0].map((value) => <React.Fragment key={value}><i className={s.line} style={{ top: `${100 - (value / TOP) * 100}%` }} /><Label x={2} y={Math.min(97.6, 100 - (value / TOP) * 100)} from="end">{value}</Label></React.Fragment>)}
            <div className={s.rain} style={{ left: `${4 + RAIN * 8}%` }}><span><CloudRain />{w.rain}</span></div>
            <div className={s.hours}>
              {ONLINE.map((value, i) => <span key={i}><i style={{ height: `${(value / TOP) * 100}%` }} /><i style={{ height: `${(STORE[i] / TOP) * 100}%` }} /></span>)}
            </div>
          </Plot>
          <div className={s.names}>{w.parts.map((part) => <span key={part}>{part}</span>)}</div>
        </Panel>
        <Panel area="circles" title={w.circles} extra>
          <div className={s.crowd}>
            <div className={s.circles} data-joined={joined || undefined}>
              <svg viewBox="0 0 148.2 107">
                <circle cx="42.5" cy="53.5" r="42.5" /><circle cx="94.7" cy="53.5" r="53.5" data-side="1" />
                <path d="M58.5 14.1A42.5 42.5 0 0 1 58.5 92.9A53.5 53.5 0 0 1 58.5 14.1Z" />
              </svg>
              {w.only.map((value, i) => <b key={value} data-part={i}>{value}</b>)}
            </div>
            <ul>{w.groups.map(([name, value], i) => <li key={name} data-side={i} data-on={i < 2 || joined || undefined}><span>{name}</span><strong>{value}</strong></li>)}</ul>
          </div>
        </Panel>
        <Panel area="worth" title={w.worth} side={w.per} extra>
          <div className={s.worth} data-both={joined || undefined}>
            <small>{w.came}</small>{WORTH[0].map((_, i) => <small key={i}>{w.month} {i + 1}</small>)}
            {w.months.map((month, row) => (
              <React.Fragment key={month}>
                <span>{month}</span>
                {WORTH[both].slice(0, 6 - row).map((value, col) => <i key={col} style={{ '--deep': `${Math.round(8 + (value * GROUP[row] - 100) / 5)}%`, transitionDelay: `${(row + col) * 40}ms` }}>{Math.round(value * GROUP[row])}</i>)}
              </React.Fragment>
            ))}
            <p><Chip tone={joined ? 'told' : 'card'}>{w.who[both]}</Chip><strong>{w.sum[both][0]}</strong><small>{w.sum[both][1]}</small></p>
          </div>
        </Panel>
        <Panel area="shelf" title={w.shelf}>
          <ul className={s.goods}>
            <li>{w.heads.map((head, i) => <small key={i}>{head}</small>)}</li>
            {GOODS.map(([id, sold, web, shop], i) => (
              <li key={id} data-extra={i === 4 ? '' : undefined} data-lit={(i === 0 && sees) || undefined}>
                <span><Garment of={id} lit={i === 0 && sees} />{w.goods[i]}</span><b>{sold}</b><b>{i === 0 && solved ? shop : web}</b><b data-low={(i === 0 && sees && !solved) || undefined}>{shop}</b>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel area="ask" title={w.stock} told={sees} className={s.ask}>
          <div className={s.moves}>
            {w.places.map((place, i) => <div key={place}><span>{place}</span><b>{MOVES[i][0]}{solved && <><ArrowRight />{MOVES[i][1]}</>}</b><Track part={MOVES[i][solved ? 1 : 0] / 20} /></div>)}
          </div>
          <p>{w.ask[solved ? 2 : sees ? 1 : 0]}</p>
          <span className={s.does} data-on={sees || undefined}><Chip>{w.calm}</Chip><Press to={target} press={press} done={solved} says={w.press} /></span>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
