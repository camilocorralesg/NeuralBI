import React from 'react';
import { CalendarCheck, ClipboardList, PackageCheck, ShoppingCart, UserSearch, Vibrate, Wrench } from 'lucide-react';
import { Chip, Node, Panel, Pointer, Press, Product, Tick, useAfter, useCount, useHand, useStory, Window, Wires } from '../kit';
import s from './Upkeep.module.css';

const BEATS = [{ id: 'starts', ms: 1700 }, { id: 'lists', ms: 1600 }, { id: 'branches', ms: 3000 }, { id: 'asks', ms: 2400 }, { id: 'solves', ms: 2600 }, { id: 'rest', ms: 2700 }];
const ICONS = [Vibrate, ClipboardList, PackageCheck, ShoppingCart, UserSearch, CalendarCheck, Wrench];
/** Where each step is, in em of the graph: its left, its top and its width. The first two and the last one are in the middle; between them, two branches. */
const [WIDE, TALL] = [45.6, 31.4];
const PLACES = [[7.3, 1.2, 31], [10.3, 6.8, 25], [1.2, 14, 20.8], [1.2, 20.4, 20.8], [23.6, 14, 20.8], [23.6, 20.4, 20.8], [9.3, 26.5, 27]];
const WIRES = [
  'M22.8 4.9V6.8', 'M22.8 10.5V11.4a.8 .8 0 0 1-.8 .8H12.4a.8 .8 0 0 0-.8 .8V14', 'M11.6 17.7V20.4', 'M22.8 10.5V11.4a.8 .8 0 0 0 .8 .8H33.2a.8 .8 0 0 1 .8 .8V14', 'M34 17.7V20.4',
  'M11.6 24.1V24.5a.8 .8 0 0 0 .8 .8H22a.8 .8 0 0 1 .8 .8V26.5', 'M34 24.1V24.5a.8 .8 0 0 1-.8 .8H23.6a.8 .8 0 0 0-.8 .8V26.5',
];
/** What there is on each shelf: how many are free, and how many are on their way. */
const SHELVES = [[2, 4], [6, 0]];
/** When each one is busy, from the afternoon (14) to midnight (24), and the hour and a half that the line is stopped for the change. */
const [FROM, TO] = [14, 24];
const BUSY = [[[14.5, 17], [20.5, 23.5]], [[14, 16.5], [18, 20]], [[15, 18]]];
const across = ([from, to]) => ({ left: `${((from - FROM) / (TO - FROM)) * 100}%`, width: `${((to - from) / (TO - FROM)) * 100}%` });
const CHANGE = across([22, 23.5]);
/** The middle of what each word of the day is over: the afternoon until 18, the night until the line stops, and the stop. */
const PARTS = [20, 60, 87.5];

/** A bearing from the front, and a set of seals. */
const Bearing = () => <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.6" /><circle cx="12" cy="12" r="4.4" />{Array.from({ length: 8 }, (_, i) => <circle key={i} data-ball="" cx={12 + 7.5 * Math.cos((i * Math.PI) / 4)} cy={12 + 7.5 * Math.sin((i * Math.PI) / 4)} r="1.7" />)}</svg>;
const Seals = () => <svg viewBox="0 0 24 24"><circle cx="9.4" cy="9.4" r="8" /><circle cx="9.4" cy="9.4" r="5" /><circle cx="17" cy="17" r="5.6" /><circle cx="17" cy="17" r="3" /></svg>;

/** Power Automate: a sensor passes its limit. One branch reserves the part and orders more, the other finds who can change it, and once somebody approves the order is ready. */
export default function Upkeep({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const did = useCount(4, { running: at === 'branches', done: is('asks'), every: 650 });
  const [forks, waits, solved] = [is('branches'), is('asks'), is('solves')];
  const [reserved, found, ordered] = [did > 0, did > 1, did > 2];
  const step = (starts, ends) => (ends ? 'done' : starts ? 'run' : 'wait');
  const states = [step(true, is('lists')), step(is('lists'), forks), step(forks, reserved), step(reserved, ordered), step(forks, found), solved ? 'done' : waits ? 'ask' : step(found, false), step(false, solved)];
  const lit = [is('lists'), forks, reserved, forks, found, solved, solved];
  return (
    <Product name="upkeep" canvas={canvas}>
      <Window path={w.path} aside={<Chip tone={solved ? 'told' : undefined}>{w.runs[solved ? 1 : 0]}</Chip>} className={s.body}>
        <Panel area="graph" className={s.graph}>
          <Wires w={WIDE} h={TALL} list={WIRES.map((wire, i) => [wire, lit[i]])} />
          {w.steps.map(([title, says, side, then], i) => (
            <Node
              key={title} icon={ICONS[i]} title={title} says={solved && then ? then : says} state={states[i]} extra={i === 3 || i === 5}
              style={{ '--x': PLACES[i][0], '--y': PLACES[i][1], '--w': PLACES[i][2] }}
              side={i ? (states[i] === 'done' || states[i] === 'ask') && side : <><svg className={s.spark} viewBox="0 0 80 24"><path d="M0 8H80" /><path d="M0 19C10 17 14 21 24 19S40 20 48 17S64 9 78 4" /></svg>{side}</>}
            />
          ))}
          {w.branches.map((branch, i) => <span key={branch} className={s.branch} style={{ left: `${i ? 34 : 11.6}em` }}><Chip tone={forks ? 'told' : 'card'}>{branch}</Chip></span>)}
          {w.why.map((why, i) => <span key={why} className={s.why} data-on={(i ? found : reserved) || undefined} style={{ left: `${i ? 34.9 : 12.5}em` }}><small>{why}</small></span>)}
        </Panel>
        <div data-area="ask" className={s.ask} data-on={waits || undefined}><p key={solved ? 2 : waits ? 1 : 0}>{w.ask[solved ? 2 : waits ? 1 : 0]}</p><Press to={target} press={press} done={solved} says={w.press} /></div>
        <Panel area="shelf" title={w.shelf} extra>
          <ul className={s.rack}>
            {SHELVES.map(([free, coming], i) => {
              const low = !i && reserved;
              return (
                <li key={w.goods[i]}>
                  <div><strong>{w.goods[i]}</strong><small>{w.shelves[i]}</small><small data-low={(low && !ordered) || undefined} data-told={(low && ordered) || undefined}>{w.left[i][reserved ? (ordered ? 2 : 1) : 0]}</small></div>
                  <ol>
                    {Array.from({ length: 6 }, (_, box) => {
                      const kind = box >= free ? (coming && ordered ? 'comes' : 'none') : reserved && box === free - 1 ? 'kept' : 'free';
                      return <li key={box} data-kind={kind}>{i ? <Seals /> : <Bearing />}<b>{kind === 'kept' ? w.tag : ''}</b></li>;
                    })}
                  </ol>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel area="team" title={w.team} side={w.stops} extra>
          <div className={s.parts}>{w.parts.map((part, i) => <span key={part} data-own={i === 2 || undefined} style={{ left: `${PARTS[i]}%` }}>{part}</span>)}</div>
          <ul className={s.team} data-found={found || undefined}>
            {w.people.map(([name, says], i) => (
              <li key={name} data-own={i === 1 || undefined}>
                <div><strong>{name}</strong>{found && <Tick done={i === 1} wrong={i !== 1} />}<small>{says}</small></div>
                <span className={s.day}>
                  <i className={s.stop} style={CHANGE} />
                  {BUSY[i].map((hours) => <i key={hours[0]} style={across(hours)} />)}
                  {i === 1 && <b data-on={waits || undefined} data-done={solved || undefined} style={CHANGE}>{w.tag}</b>}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
