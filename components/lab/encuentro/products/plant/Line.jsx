import React from 'react';
import { along, Chip, Comes, curve, Drawing, Figure, Label, Panel, Plot, Pointer, Press, Product, Tick, Track, useAfter, useHand, useStory, Window } from '../kit';
import { Machine } from './Machines';
import s from './Line.module.css';

const BEATS = [{ id: 'look', ms: 2200 }, { id: 'sees', ms: 2800 }, { id: 'asks', ms: 2500 }, { id: 'solves', ms: 2800 }, { id: 'rest', ms: 2700 }];
/** The vibration of the pump, in mm/s, from half an hour ago to half an hour from now: calm, going over its limit, what it would do and what it does once it is slowed down. */
const [LOW, HIGH, LIMIT] = [-0.55, 11, 7.1];
const [CALM, CLIMBS, BREAKS, RESTS] = [[2.4, 2.6, 2.3, 2.7, 2.5, 2.8], [2.8, 3.4, 5.1, 7.4], [7.4, 8.3, 9, 10.1, 10.7], [7.4, 6.6, 5, 4.4, 4.1, 4.3, 4.2]];
const [LEFT, AT, NOW] = [6, 37.3, 48.3];
const line = (values, from, to) => along(values, { from, to, low: LOW, high: HIGH });
const [calm, climbs, breaks, rests] = [line(CALM, LEFT, AT), line(CLIMBS, AT, NOW), line(BREAKS, NOW, 100), line(RESTS, NOW, 100)];
const y = (value) => 100 - ((value - LOW) / (HIGH - LOW)) * 100;
/** What the camera of heat sees: the motor on the left, the bearing and the pump. Its cells go from `level` 0 to 5, and the bearing is the hottest. */
const BODY = [
  '....................###...', '....................###...', '..#########........#####..', '..#########..####.########', '.#########################',
  '.#########################', '..#########..####.########', '..#########........######.', '...#######.........######.', '..###...###.......########',
];
const near = (col, row, [x, y], [wide, tall]) => Math.exp(-((col - x) ** 2 / wide + (row - y) ** 2 / tall));
const heat = (col, row, bearing) => {
  if (BODY[row][col] !== '#') return 0;
  const degrees = 45 + Math.max((bearing - 42) * near(col, row, [14.5, 4.5], [18, 7]), 13 * near(col, row, [6, 4.5], [22, 10]));
  return 1 + [50, 60, 70, 80].filter((limit) => degrees >= limit).length;
};
const CELLS = [66, 86, 78].map((bearing) => BODY.flatMap((row, r) => [...row].map((_, c) => heat(c, r, bearing))));
/** How strong the vibration is at each speed, up to 200 knocks a second: every fault has its own. */
const KNOCKS = [12, 16, 11, 18, 14, 15, 20, 24, 30, 22, 15, 18, 14, 17, 20, 27, 19, 14, 16, 13, 18, 26, 52, 96, 58, 27, 18, 14, 12, 15, 11, 9];
const CAUSES = [8.5, 15.5, 23.5];

/** Power BI: the machines of a line. The pump of one goes over its limit, the report says why, and once somebody accepts it slows down and calms. */
export default function Line({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [sees, solved] = [is('sees'), is('solves')];
  const at = solved ? 2 : sees ? 1 : 0;
  const total = w.total[solved ? 1 : 0];
  return (
    <Product name="line" canvas={canvas}>
      <Window path={w.path} aside={<Chip>{w.fresh}</Chip>} className={s.body}>
        <Panel area="line" title={w.line} side={w.side} extra className={s.strip}>
          <ol className={s.line}>
            {w.machines.map(([name, degrees, shakes], i) => {
              const own = i === 2;
              return (
                <li key={name} data-at={own ? at : undefined}>
                  <svg viewBox="0 0 100 54"><Machine at={i} /></svg>
                  <div><strong>{name}</strong><span>{own ? w.pump[at][0] : degrees}, {own ? w.pump[at][1] : shakes} {w.unit}</span></div>
                  {own && <Chip tone={['card', 'ink', 'told'][at]}>{w.states[at]}</Chip>}
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel area="figure" className={s.only}><Figure label={w.oee} value={total} was={w.short} /></Panel>
        <Panel area="degrees" className={s.only} told={solved}><Figure label={w.part} value={w.pump[at][0]} was={w.states[at]} /></Panel>
        <Panel area="oee" title={w.oee} side={w.short} extra>
          <p className={s.total}>{total}</p>
          <ul className={s.parts}>{w.parts.map(([name, was, now], i) => <li key={name} data-lit={(i === 1 && solved) || undefined}><span>{name}</span><b>{solved ? now : was}</b><Track part={(solved ? now : was) / 100} /></li>)}</ul>
          <small className={s.times}>{w.times[solved ? 1 : 0]}</small>
        </Panel>
        <Panel area="heat" title={w.heat} side={w.machines[2][0]} extra className={s.panelHeat}>
          <div className={s.heat}>
            {CELLS[at].map((level, i) => <i key={i} data-level={level} />)}
            <span className={s.spot}><Chip tone={['card', 'ink', 'told'][at]}>{w.part}, {w.pump[at][0]}</Chip></span>
          </div>
          <div className={s.scale}><span>{[1, 2, 3, 4, 5].map((level) => <i key={level} data-level={level} />)}</span>{w.scale.map((one) => <small key={one}>{one}</small>)}</div>
        </Panel>
        <Panel area="chart" title={w.chart} side={w.unit} className={s.chart}>
          <Plot className={s.plot} style={{ '--sees': sees ? 1 : 0, '--solved': solved ? 1 : 0 }}>
            <Drawing>
              {[0, 5, 10].map((value) => <path key={value} d={`M${LEFT} ${y(value)}H100`} className={s.grid} />)}
              <path d={`M${LEFT} ${y(LIMIT)}H100`} className={s.limit} />
              <path d={curve(calm)} className={s.was} />
            </Drawing>
            <Comes shown={sees} from={AT - 1}><path d={curve(climbs)} className={s.was} /></Comes>
            <Comes shown={sees} from={NOW - 1}><path d={`${curve(breaks)}V${y(LIMIT)}H${NOW}Z`} className={s.over} /><path d={curve(breaks)} className={s.breaks} /></Comes>
            <Comes shown={solved} from={NOW - 1}><path d={`${curve(rests)}V${y(0)}H${NOW}Z`} className={s.rise} /><path d={curve(rests)} className={s.rests} /></Comes>
            {[0, 5, 10].map((value) => <Label key={value} x={LEFT - 1.8} y={y(value)} from="end">{value}</Label>)}
            <Label x={LEFT + 1} y={y(LIMIT) + 9}>{w.limit}</Label>
            {[calm.at(-1), climbs.at(-1)].map(([left, top], i) => <span key={left} className={s.now} data-on={(i ? sees : !sees) || undefined} style={{ left: `${left}%` }}><i style={{ top: `${top}%` }} /><b>{solved ? w.states[2] : w.now}</b></span>)}
            <span className={s.flag} data-on={(sees && !solved) || undefined} data-ink="" style={{ left: `${NOW}%`, top: `${y(7.4)}%` }}>{w.out}</span>
            <span className={s.flag} data-on={solved || undefined} style={{ left: '86%', top: `${y(4.2)}%` }}>{w.fine}</span>
          </Plot>
          <div className={s.span}>{w.span.map((end) => <span key={end}>{end}</span>)}</div>
        </Panel>
        <Panel area="cause" title={w.cause} side={w.beats} extra>
          <div className={s.knocks} style={{ '--sees': sees ? 1 : 0 }}>
            {KNOCKS.map((tall, i) => <i key={i} data-own={(i > 21 && i < 25) || undefined} style={{ height: `${tall}%` }} />)}
            {w.causes.map(([name, knocks], i) => <span key={name} data-own={(i === 2 && sees) || undefined} style={{ left: `${(CAUSES[i] / KNOCKS.length) * 100}%` }}>{name}<b>{knocks}</b></span>)}
          </div>
        </Panel>
        <div data-area="ask" className={s.ask} data-on={sees || undefined}><p key={at}>{w.ask[at]}</p><Press to={target} press={press} done={solved} says={w.press} /></div>
        <Panel area="does" title={w.does} extra>
          <ul className={s.does}>{w.done.map(([what, state], i) => <li key={what} data-on={solved || undefined} style={{ '--i': i }}><Tick done={solved} /><span>{what}</span><small>{solved ? state : ''}</small></li>)}</ul>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
