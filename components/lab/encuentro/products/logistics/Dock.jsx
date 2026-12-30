import React from 'react';
import { Check, CloudCheck, CloudOff, CloudUpload, Ship, Wifi, WifiOff } from 'lucide-react';
import { Chip, Head, Panel, Phone, Pointer, Press, Product, Row, Rows, Tablet, Tick, Track, useAfter, useCount, useHand, useStory, Who } from '../kit';
import Land from './Land';
import { PLACES, WAYS, where } from './map';
import { Barcode } from './Papers';
import s from './Dock.module.css';

const BEATS = [{ id: 'reads', ms: 2700 }, { id: 'drops', ms: 3000 }, { id: 'sends', ms: 2000 }, { id: 'asks', ms: 2500 }, { id: 'leaves', ms: 2900 }];
const ALL = 24;
/** The row of the truck where each pallet goes: two in each of the twelve. */
const row = (n) => Math.ceil(n / 2);
/** Sacks on a pallet, five high, one row across the other. */
const SACKS = [0, 1, 2, 3, 4].flatMap((row) => (row % 2 ? [0, 1, 2, 3] : [0, 1, 2]).map((i) => (row % 2 ? [62 + [0, 25, 70, 115][i], 128 - row * 25, [23, 43, 43, 23][i]] : [62 + i * 46.7, 128 - row * 25, 44.7])));
const Stack = ({ x = 0, y = 0, quiet }) => (
  <g transform={`translate(${x} ${y})`} opacity={quiet ? 0.45 : 1}>
    <path d="M60 154h142v5H60zM60 167h142v4H60zM60 159h16v8H60zM123 159h16v8h-16zM186 159h16v8h-16z" className={s.wood} />
    {SACKS.map(([left, top, width], i) => <rect key={i} x={left} y={top + 1} width={width} height="23.5" rx="7" className={s.sack} />)}
  </g>
);

/** Power Apps: the tablet at the dock reads the pallets of the order, keeps them when the signal drops and sends them when it is back; the driver's phone waits for all of them, and the truck leaves. */
export default function Dock({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const first = useCount(3, { running: at === 'reads', done: is('drops'), every: 750 });
  const alone = useCount(3, { running: at === 'drops', done: is('sends'), every: 800 });
  const goes = useCount(3, { running: at === 'sends', done: is('asks'), every: 450 });
  const [count, sent] = [18 + first + alone, 18 + first + goes];
  const [off, all, left] = [at === 'drops', sent === ALL, is('leaves')];
  const [Net, tone] = off ? [WifiOff, 'ink'] : at === 'sends' && !all ? [CloudUpload] : is('sends') ? [CloudCheck, 'told'] : [Wifi];
  return (
    <Product name="dock" canvas={canvas} className={s.place}>
      <Tablet>
        <Head title={w.title} says={w.dock}><Chip icon={Net} tone={tone}>{w.net[off ? 1 : at === 'sends' && !all ? 2 : is('sends') ? 3 : 0]}</Chip><span data-extra=""><Who>{w.people[0]}</Who></span></Head>
        <div className={s.work}>
          <Panel area="sight" className={s.sight}>
            <svg viewBox="0 0 262 220" preserveAspectRatio="xMidYMid slice" className={s.camera}>
              <path d="M-200 166h700v200h-700z" className={s.floor} />
              <Stack x={-172} y={-10} quiet /><Stack x={172} y={-10} quiet /><Stack y={16} />
            </svg>
            <div className={s.label} key={count} data-new={(live && beat < 2) || undefined}>
              <strong>{w.order}</strong><Barcode /><b>{w.pallet} {count} {w.of}</b><small>{w.goods}</small>
            </div>
            <span className={s.corners} data-reads={(live && beat < 2) || undefined}><i /><i /><i /><i /></span>
            <span className={s.said}><Chip icon={off ? CloudOff : Check} tone={off ? 'ink' : 'told'}>{w.pallet} {count} {w.said[off ? 1 : 0]}</Chip></span>
          </Panel>
          <Panel area="list" title={w.order} side={w.way} className={s.list}>
            <div className={s.count}><strong>{count}</strong><span>{w.total}</span>{count > sent ? <Chip tone="ink">{count - sent} {w.waits}</Chip> : <em>{count}{w.weight}</em>}</div>
            <Track part={count / ALL} />
            <Rows className={s.rows}>
              {[0, 1, 2, 3, 4].map((i) => { const n = count - i; const kept = n > sent; return <Row key={n} icon={kept ? CloudOff : CloudCheck} tone={kept ? 'ink' : i ? undefined : 'told'} title={`${w.pallet} ${n}`} says={kept ? w.states[1] : w.states[0]}><b>{w.row} {row(n)}</b></Row>; })}
            </Rows>
          </Panel>
          <Panel area="truck" title={w.truck} className={s.truck}>
            <span className={s.key}><i data-is="sent" />{w.states[0]}<i data-is="kept" />{w.states[1]}</span>
            <div className={s.lorry}>
              <ol>{Array.from({ length: ALL }, (_, i) => { const n = (11 - (i % 12)) * 2 + Math.floor(i / 12) + 1; return <li key={n} data-is={n <= sent ? 'sent' : n <= count ? 'kept' : undefined}>{n}</li>; })}</ol>
              <svg viewBox="0 0 62 76"><path d="M0 26h10v24H0z" className={s.joint} /><path d="M10 6q0-6 6-6h26q18 0 18 18v40q0 18-18 18H16q-6 0-6-6z" className={s.cab} /><path d="M39 9q9 0 10 10v38q-1 10-10 10 3-29 0-58z" className={s.glass} /><path d="M40-5h7v5h-7zM40 76h7v5h-7z" className={s.cab} /></svg>
            </div>
          </Panel>
        </div>
      </Tablet>
      <Phone className={s.phone}>
        <Head title={w.route} says={w.truck}><Who>{w.people[1]}</Who></Head>
        <div className={s.trip}>
          <div className={s.map} data-left={left || undefined}>
            <Land className={s.land} over={['monterrey', 'bogota'].map((one, i) => <span key={one} className={s.city} style={where(PLACES[one])} data-end={i}>{w.cities[i]}</span>)}>
              <path d={WAYS.done + WAYS.gulf} className={s.way} /><path d={WAYS.done + WAYS.gulf} className={s.goes} pathLength="1" />
              {['monterrey', 'veracruz', 'cartagena', 'bogota'].map((one) => <circle key={one} cx={PLACES[one][0]} cy={PLACES[one][1]} r="6" className={s.stop} />)}
            </Land>
            <span className={s.when}><small>{w.when[0]}</small><strong>{w.when[1]}</strong></span>
          </div>
          <Rows className={s.next}><Row icon={Ship} title={w.next[1]} says={w.next[0]}><b>{w.next[2]}</b></Row></Rows>
          <ul className={s.checks}>
            <li><Tick done={all} /><span><b>{sent}</b> {w.checks[0]}</span></li>
            <li><Tick done /><span>{w.checks[1]}</span></li>
            <li><Tick done /><span>{w.checks[2]}</span></li>
          </ul>
          <div className={s.sign} data-on={is('asks') || undefined}><small>{w.sign}</small><svg viewBox="0 0 150 34"><path pathLength="1" d="M4 24C14 6 20 2 22 8S12 32 16 30 32 12 35 13 30 25 35 24 44 13 47 14 44 25 50 23 58 8 63 5 60 27 68 24 78 14 82 15 80 24 88 22 104 14 146 17" /></svg></div>
          <span className={s.leave} data-on={is('asks') || undefined}><Press to={target} press={press} done={left} says={w.press} /></span>
        </div>
      </Phone>
      <Pointer press={press} touch />
    </Product>
  );
}
