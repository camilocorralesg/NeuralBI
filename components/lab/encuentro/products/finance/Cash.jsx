import React from 'react';
import { ArrowDownToLine, CircleCheck, Landmark, TriangleAlert } from 'lucide-react';
import { along, Chip, Comes, curve, Drawing, Figure, Label, Panel, Plot, Pointer, Press, Product, Row, Rows, Track, useAfter, useHand, useStory, Window } from '../kit';
import s from './Cash.module.css';

const BEATS = [{ id: 'look', ms: 2200 }, { id: 'sees', ms: 2700 }, { id: 'asks', ms: 2500 }, { id: 'solves', ms: 2800 }, { id: 'rest', ms: 2600 }];
/** The pesos there are, from opening to close: nine readings until midday, that is now, and one every hour from then on, if nothing is done and if 15 are moved. */
const [HIGH, LIMIT] = [50, 20];
const WAS = [34, 35.5, 36, 34.5, 33, 33.5, 31, 29.5, 28];
const [WITHOUT, WITH] = [[28, 27, 26, 14, 13, 15, 16], [28, 42, 41, 29, 28, 30, 31]];
const [LEFT, NOW, RIGHT] = [5, 43, 100];
const y = (value) => 100 - (value / HIGH) * 100;
const before = along(WAS, { from: LEFT, to: NOW, high: HIGH });
const [falls, holds] = [WITHOUT, WITH].map((values) => along(values, { from: NOW, to: RIGHT, high: HIGH }));
const BARS = [[80, 84, 78, 86, 82, 88, 84], [62, 70, 58, 66, 72, 60, 34], [44, 60, 52, 70, 48, 66, 58], [90, 88, 92, 86, 90, 94, 92]];
/** Reserves by currency: how much there is, its target, and how much is left once the 15 have been moved. */
const HAS = [[78, 60, 63], [37, 35], [28, 35, 43], [13, 12], [8, 8]];

/** The exchanges of the day, in hundredths of their drawing. What is moved now is a band on top of the rest, and the rest makes room for it. */
const [GAP, UNIT, MOVED] = [7, 86 / 46, 15];
const [OUT, INTO] = [[11, 15, 5], [14, 7, 10]];
const PAIRS = [[0, 0, 6], [0, 1, 5], [1, 0, 8], [1, 2, 7], [2, 1, 2], [2, 2, 3]];
const stack = (list) => list.map((value, i) => [MOVED * UNIT + list.slice(0, i).reduce((sum, one) => sum + one * UNIT + GAP, 0), value * UNIT]);
const [SIDES, UP] = [[stack(OUT), stack(INTO)], (MOVED * UNIT) / 2];
const BANDS = PAIRS.map(([from, to, much], i) => {
  const sum = (side, one) => PAIRS.slice(0, i).reduce((all, pair) => all + (pair[side] === one ? pair[2] * UNIT : 0), 0);
  const [a, b, h] = [SIDES[0][from][0] + sum(0, from), SIDES[1][to][0] + sum(1, to), much * UNIT];
  return `M0 ${a}C50 ${a} 50 ${b} 100 ${b}V${b + h}C50 ${b + h} 50 ${a + h} 0 ${a + h}Z`;
});

/** Power BI: the cash of the day in each currency. It sees that a payment leaves pesos short, says where there is more, and once somebody accepts, the line comes up. */
export default function Cash({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [sees, solved] = [is('sees'), is('solves')];
  const lit = solved || undefined;
  /** The names at both sides of the exchanges: the first of each side, that takes part in the move, or the rest, that make room for it. */
  const ends = (rest) => [w.out, w.into].map((list, side) => list.map(([name, value, then], i) => {
    if (Boolean(i) !== Boolean(rest)) return null;
    const [top, high] = SIDES[side][i];
    return (
      <span key={`${side}${name}`} className={s.end} data-side={side} style={{ top: `${i ? top : 0}%`, height: `${i ? high : high + UP * 2}%` }}>
        <i style={i || solved ? undefined : { transform: `scaleY(${high / (high + UP * 2)})` }} /><em>{name}<b>{solved && then ? then : value}</b></em>
      </span>
    );
  }));
  return (
    <Product name="cash" canvas={canvas}>
      <Window path={w.path} aside={<><Chip>{w.unit}</Chip><span data-extra=""><Chip>{w.fresh}</Chip></span></>} className={s.body}>
        {w.figures.map(([label, value, was, then, now], i) => (
          <Panel key={label} area={`f${i}`} extra={i > 1} told={i === 1 && solved}><Figure label={label} value={solved && then ? then : value} was={solved && now ? now : was} bars={i === 1 && solved ? [...BARS[1].slice(0, 6), 74] : BARS[i]} /></Panel>
        ))}
        <Panel area="chart" title={w.chart}>
          <Plot className={s.plot} style={{ '--sees': sees ? 1 : 0, '--solved': solved ? 1 : 0 }}>
            <Drawing>
              {[20, 40].map((value) => <path key={value} d={`M${LEFT} ${y(value)}H100`} className={value === LIMIT ? s.limit : s.grid} />)}
              <path d={`${curve(before)}L${NOW} 100L${LEFT} 100Z`} className={s.area} />
              <path d={curve(before)} className={s.was} />
              <path d={`M${NOW} 0V100`} className={s.now} />
              <path d={`M${falls[3][0]} 0V100`} className={s.pays} />
            </Drawing>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.under} style={{ '--limit': `${y(LIMIT)}%` }}><path d={`${curve(falls)}L100 0L${NOW} 0Z`} /></svg>
            <Comes shown={sees} from={NOW}><path d={curve(falls)} className={s.falls} /></Comes>
            <Comes shown={solved} from={NOW}>
              <path d={`${curve(holds)}L100 100L${NOW} 100Z`} className={s.rise} />
              <path d={curve(holds)} className={s.holds} />
            </Comes>
            {[20, 40].map((value) => <Label key={value} x={LEFT - 1.4} y={y(value)} from="end">{value}</Label>)}
            <Label x={LEFT + 1} y={y(LIMIT) + 6}>{w.limit}</Label>
            <Label x={NOW} y={-4} from="middle" ink>{w.now}</Label>
            <Label x={falls[3][0]} y={-4} from="middle">{w.pays}</Label>
            <span className={s.dot} style={{ left: `${NOW}%`, top: `${y(28)}%` }} />
            <span className={s.flag} data-on={(sees && !solved) || undefined} data-ink="" style={{ left: `${falls[4][0]}%`, top: `${falls[4][1]}%` }}>{w.low}</span>
            <span className={s.flag} data-on={lit} style={{ left: `${holds[4][0]}%`, top: `${holds[4][1]}%` }}>{w.high}</span>
          </Plot>
          <div className={s.parts}>{w.parts.map((part, i) => <Label key={part} x={[LEFT, NOW, RIGHT][i]} y={50} from={['start', 'middle', 'end'][i]}>{part}</Label>)}</div>
        </Panel>
        <Panel area="flows" title={w.flows} extra>
          <div className={s.flows} data-on={lit} style={{ '--up': `${-UP}%` }}>
            <div className={s.ribbons}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={s.rest}>{BANDS.map((band, i) => <path key={band} d={band} data-i={i} />)}</svg>
              <span className={s.moved} style={{ height: `${UP * 2}%` }}>{w.moves}</span>
            </div>
            <div className={s.shift}>{ends(1)}</div>
            {ends(0)}
          </div>
        </Panel>
        <div data-area="ask" className={s.ask} data-on={sees || undefined}><p>{w.ask[solved ? 2 : sees ? 1 : 0]}</p><Press to={target} press={press} done={solved} says={w.press} /></div>
        <Panel area="reserves" title={w.reserves} side={w.goal} extra>
          <ul className={s.reserves}>
            {w.currencies.map((name, i) => {
              const [has, goal, then = has] = HAS[i];
              return <li key={name} data-lit={i === 2 && solved ? '' : undefined}><span>{name}</span><div><Track part={(solved ? then : has) / 80} /><i style={{ left: `${(goal / 80) * 100}%` }} /></div><b>{solved ? then : has}</b></li>;
            })}
          </ul>
        </Panel>
        <Panel area="risk" title={w.risk} extra>
          <div className={s.risk}>
            <div className={s.gauge}>
              <svg viewBox="0 0 100 50"><path d="M8 50A42 42 0 0 1 92 50" /><path d="M8 50A42 42 0 0 1 92 50" style={{ transform: `rotate(${((solved ? 0.61 : 0.4) - 1) * 180}deg)` }} /></svg>
              <strong>{w.used[solved ? 1 : 0]}</strong><span>{w.used[2]}</span>
            </div>
            <ul>{w.facts.map(([fact, value, then]) => <li key={fact}><span>{fact}</span><b>{solved && then ? then : value}</b></li>)}</ul>
          </div>
        </Panel>
        <Panel area="alerts" title={w.alerts} extra>
          <Rows className={s.alerts}>
            {w.news.map(([title, says, done], i) => (
              <Row key={title} icon={i === 2 ? ArrowDownToLine : i ? Landmark : solved ? CircleCheck : TriangleAlert} tone={i ? undefined : solved ? 'told' : sees ? 'ink' : undefined} title={title} says={says} style={i ? undefined : { opacity: sees ? 1 : 0.35 }}>
                {i === 0 && solved ? <Chip tone="told">{done}</Chip> : <small>{w.states[i]}</small>}
              </Row>
            ))}
          </Rows>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
