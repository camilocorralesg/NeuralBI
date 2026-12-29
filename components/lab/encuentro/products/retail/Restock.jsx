import React from 'react';
import { CalendarClock, Calculator, Clock3, CloudRain, CloudSun, PackageMinus } from 'lucide-react';
import { Chip, Node, Panel, Pointer, Press, Product, useAfter, useHand, useStory, Window, Wires } from '../kit';
import { Garment } from './Garment';
import s from './Restock.module.css';

const BEATS = [{ id: 'look', ms: 1700 }, { id: 'rains', ms: 1900 }, { id: 'lacks', ms: 2100 }, { id: 'asks', ms: 2200 }, { id: 'sends', ms: 2400 }, { id: 'answers', ms: 3200 }];
/** What there is of each thing, its minimum on a dry week and with rain, and what is ordered of it. The first four are what is sold when it rains. */
const TOP = 56;
const GOODS = [['raincoat', 11, 8, 20, 36], ['raincoat', 19, 6, 14], ['umbrella', 14, 10, 24, 40], ['boots', 9, 5, 12, 18], ['sweater', 22, 10, 10], ['jeans', 17, 8, 8], ['sneakers', 9, 6, 6], ['shirt', 31, 12, 12], ['cap', 14, 6, 6], ['socks', 26, 10, 10]];
const RAIN = [40, 70, 90, 80, 60, 45, 30];
const LIST = ['raincoat', 'boots', 'umbrella'];
const ICONS = [CalendarClock, CloudRain, PackageMinus, Calculator];
/** Where the steps are, in em of the flow, that is 75.4 by 21.3, and the wires between them. */
const STEPS = [0, 5.8, 11.6, 17.4];
const DOWN = STEPS.slice(1).map((y) => `M8.1 ${(y - 1.9).toFixed(1)}V${y}`);
const TO_ASK = 'M16.2 19.35H17A.6.6 0 0 0 17.6 18.75V11.25A.6.6 0 0 1 18.2 10.65H19';
const TO_ORDERS = ['M35 10.65H36A.6.6 0 0 0 36.6 10.05V5.7A.6.6 0 0 1 37.2 5.1H38.2', 'M35 10.65H36A.6.6 0 0 1 36.6 11.25V15.6A.6.6 0 0 0 37.2 16.2H38.2'];
const TO_NOTES = ['M54.8 2.1H57.73', 'M54.8 13.2H57.73'];

/** Power Automate: rain is coming, the minimums go up and three things fall short. Somebody says yes, two orders go out and both suppliers answer. */
export default function Restock({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [rains, lacks, sends, answers] = [is('rains'), is('lacks'), is('sends'), is('answers')];
  const states = ['done', rains ? 'done' : 'run', lacks ? 'done' : rains ? 'run' : 'wait', lacks ? 'done' : 'wait'];
  return (
    <Product name="restock" canvas={canvas}>
      <Window path={w.path} aside={<span data-extra=""><Chip>{w.fresh}</Chip></span>} className={s.body}>
        <Panel area="stock" title={w.stock} className={s.stock}>
          <div className={s.keys}><span data-key="least">{w.least}</span><span data-key="coming" data-extra="">{w.coming}</span></div>
          <ol>
            {GOODS.map(([id, has, dry, wet, more], i) => {
              const under = lacks && !answers && has < wet;
              return (
                <li key={i} data-under={under || undefined} data-extra={i > 3 ? '' : undefined}>
                  <b>{answers && more ? has + more : has}</b>
                  <span className={s.bar}>
                    <i style={{ height: `${(has / TOP) * 100}%` }} />
                    {more && <i data-more="" style={{ bottom: `${(has / TOP) * 100}%`, height: `${(more / TOP) * 100}%`, transform: `scaleY(${answers ? 1 : 0})` }} />}
                    <em style={{ transform: `translateY(${-((rains ? wet : dry) / TOP) * 100}%)` }} />
                  </span>
                  <Garment of={id} lit={answers && Boolean(more)} />
                  <small>{w.goods[i]}</small>
                </li>
              );
            })}
          </ol>
        </Panel>
        <Panel area="rain" title={w.rain} side={w.chance} extra className={s.rain}>
          <ol data-on={rains || undefined}>{RAIN.map((part, i) => <li key={i} data-wet={part >= 60 || undefined}>{part >= 40 ? <CloudRain /> : <CloudSun />}<span><i style={{ height: `${part}%` }}><b>{part}</b></i></span><small>{w.days[i]}</small></li>)}</ol>
          <p data-on={rains || undefined}><strong>{w.lifts[0]}</strong>{w.lifts[1]}</p>
        </Panel>
        <Panel area="flow">
          <div className={s.flow}>
            <Wires w={75.4} h={21.3} list={[...DOWN.map((d, i) => [d, i ? (i > 1 ? lacks : rains) : true]), [TO_ASK, lacks], ...TO_ORDERS.map((d) => [d, sends]), ...TO_NOTES.map((d) => [d, sends])]} />
            {w.steps.map(([title, found, looks], i) => <Node key={title} icon={ICONS[i]} title={title} says={states[i] === 'done' ? found : looks} state={states[i]} style={{ position: 'absolute', top: `${STEPS[i]}em`, left: 0, width: '16.2em', height: '3.9em' }} extra />)}
            <div className={s.ask} data-on={lacks || undefined}>
              <p>{w.ask[sends ? 2 : lacks ? 1 : 0]}</p>
              <ul data-extra="">
                {w.list.map(([name, many], i) => <li key={name}><Garment of={LIST[i]} lit={lacks} /><span>{name}</span><b>{lacks ? many : 0}</b></li>)}
                <li><span>{w.units[0]}</span><b>{lacks ? w.units[1] : 0}</b></li>
              </ul>
              <span className={s.press} data-on={lacks || undefined}><Press to={target} press={press} done={sends} says={w.press} /></span>
            </div>
            <div className={s.orders}>
              {w.orders.map((order, i) => (
                <React.Fragment key={order.number}>
                  <article className={s.order} data-on={lacks || undefined} data-extra="">
                    <header><strong>{w.order} {order.number}</strong><Chip tone={sends ? 'told' : undefined}>{sends ? w.sent : w.draft}</Chip></header>
                    <small>{order.to}</small>
                    <ul>{order.lines.map(([many, name, sum]) => <li key={name}><span>{lacks ? many : 0}</span><span>{name}</span><span>{lacks ? sum : 0}</span></li>)}</ul>
                    <footer><span>{w.total}</span><strong>{lacks ? order.total : 0}</strong></footer>
                  </article>
                  <div className={s.notes} data-extra={i ? '' : undefined}>
                    <p data-on={sends || undefined}>{order.says}<small>{sends ? w.sent : w.draft}</small></p>
                    <p data-back="" data-on={answers || undefined}>{answers ? order.back : <span><Clock3 />{w.waits}</span>}{answers && <small>{w.sure}</small>}</p>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
