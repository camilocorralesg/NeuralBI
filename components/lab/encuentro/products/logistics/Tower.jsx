import React from 'react';
import { PackageCheck, PackageX, Truck } from 'lucide-react';
import { along, Chip, Comes, curve, Drawing, Figure, Label, Panel, Plot, Pointer, Press, Product, Row, Rows, Track, useAfter, useHand, useStory, Window } from '../kit';
import s from './Tower.module.css';

const BEATS = [{ id: 'look', ms: 2200 }, { id: 'sees', ms: 2600 }, { id: 'asks', ms: 2500 }, { id: 'solves', ms: 2600 }, { id: 'rest', ms: 2600 }];
/** The resin there is in Bogotá, every three days: what there was, what there will be, and what there would be if nothing were done. */
const HIGH = 80;
const WAS = [74, 70, 63, 58, 52, 50, 46];
const [WITHOUT, WITH] = [[46, 38, 30, 22, 13, 6], [46, 38, 30, 46, 37, 30]];
const TODAY = 54;
const [LEFT, RIGHT] = [5, 100];
const before = along(WAS, { from: LEFT, to: TODAY, high: HIGH });
const [falls, holds] = [WITHOUT, WITH].map((values) => along(values, { from: TODAY, to: RIGHT, high: HIGH }));
const y = (value) => 100 - (value / HIGH) * 100;
const BARS = [[70, 74, 72, 80, 84, 82, 88], [88, 92, 84, 96, 90, 94, 90], [82, 86, 80, 90, 88, 94, 96], [20, 20, 20, 48, 20, 48, 48]];
const [ENTERS, LEAVES] = [[62, 48, 70, 55, 66, 30, 12], [50, 58, 46, 60, 52, 34, 8]];

/** Power BI: the stock of three countries. It sees what is going to run out, says where there is more, and once somebody accepts, the line comes up. */
export default function Tower({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [sees, solved] = [is('sees'), is('solves')];
  return (
    <Product name="tower" canvas={canvas}>
      <Window path={w.path} aside={<Chip>{w.fresh}</Chip>} className={s.body}>
        {w.figures.map(([label, value, was, then, now], i) => (
          <Panel key={label} area={`f${i}`} extra={i === 0 || i === 2} told={i === 1 && solved}><Figure label={label} value={solved && then ? then : value} was={solved && now ? now : was} bars={BARS[i]} /></Panel>
        ))}
        <Panel area="chart" title={w.chart} side={w.unit} className={s.chart}>
          <Plot className={s.plot} style={{ '--sees': sees ? 1 : 0, '--solved': solved ? 1 : 0 }}>
            <Drawing>
              {[20, 40, 60].map((value) => <path key={value} d={`M${LEFT} ${y(value)}H100`} className={value === 20 ? s.safe : s.grid} />)}
              <path d={`${curve(before)}L${TODAY} 100L${LEFT} 100Z`} className={s.area} />
              <path d={`M${falls[3][0]} ${y(20)}L${falls[4].join(' ')}L${falls[5].join(' ')}V${y(20)}Z`} className={s.under} />
              <path d={curve(before)} className={s.was} />
              <path d={`M${TODAY} 0V100`} className={s.now} />
            </Drawing>
            <Comes shown={sees} from={TODAY}><path d={curve(falls)} className={s.falls} /></Comes>
            <Comes shown={solved} from={TODAY}>
              <path d={`${curve(holds)}L100 100L${TODAY} 100Z`} className={s.rise} />
              <path d={curve(holds)} className={s.holds} />
            </Comes>
            {[20, 40, 60].map((value) => <Label key={value} x={LEFT - 1.4} y={y(value)} from="end">{value}</Label>)}
            <Label x={LEFT + 1} y={y(20) + 6.5}>{w.safe}</Label>
            <Label x={TODAY} y={-4} from="middle" ink>{w.today}</Label>
            <span className={s.dot} style={{ left: `${TODAY}%`, top: `${y(46)}%` }} />
            <span className={s.flag} data-on={(sees && !solved) || undefined} data-ink="" style={{ left: `${falls[4][0]}%`, top: `${falls[4][1]}%` }}>{w.low}</span>
            <span className={s.flag} data-on={solved || undefined} style={{ left: `${holds[3][0]}%`, top: `${holds[3][1]}%` }}>{w.high}</span>
          </Plot>
          <div className={s.days}>{w.days.map((day, i) => <span key={i} data-today={i === 6 || undefined}>{day}</span>)}</div>
        </Panel>
        <Panel area="alerts" title={w.alerts} extra>
          <Rows>
            {w.news.map(([title, says, done], i) => (
              <Row key={title} icon={i ? Truck : solved ? PackageCheck : PackageX} tone={i ? undefined : solved ? 'told' : sees ? 'ink' : undefined} title={title} says={says} style={i ? undefined : { opacity: sees ? 1 : 0.35 }}>
                {i === 0 && solved ? <Chip tone="told">{done}</Chip> : <small>{w.found[i]}</small>}
              </Row>
            ))}
          </Rows>
        </Panel>
        <div data-area="ask" className={s.ask} data-on={sees || undefined}><p>{w.ask[solved ? 1 : 0]}</p><Press to={target} press={press} done={solved} says={w.press} /></div>
        <Panel area="stock" title={w.stock} side={w.unit} extra>
          <ul className={s.places}>
            {w.places.map(([place, value], i) => <li key={place}><span>{place}{i === 2 && <em data-on={solved || undefined}>{w.way}</em>}</span><b>{value}</b><Track part={value / 600} /></li>)}
          </ul>
        </Panel>
        <Panel area="routes" title={w.routes} extra>
          <ul className={s.lanes}>
            {w.lanes.map(([lane, days, state, then], i) => <li key={lane} data-lit={i === 1 && sees ? '' : undefined}><span>{lane}</span><b>{days}</b><Chip tone={i === 1 && solved ? 'told' : 'card'}>{i === 1 && solved ? then : state}</Chip></li>)}
          </ul>
        </Panel>
        <Panel area="flow" title={w.flow} extra>
          <div className={s.sides}>{w.sides.map((side, i) => <span key={side} data-side={i}>{side}</span>)}</div>
          <div className={s.bars}>{w.week.map((day, i) => <span key={i}><i style={{ height: `${ENTERS[i] * 1.35}%` }} /><i style={{ height: `${LEAVES[i] * 1.35}%` }} /><small>{day}</small></span>)}</div>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
