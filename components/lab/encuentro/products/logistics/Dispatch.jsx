import React from 'react';
import { ArrowUp, Truck, X } from 'lucide-react';
import { Agent, Answer, Asks, Chip, Panel, Pointer, Press, Product, Sources, Thread, Tools, useAfter, useCount, useHand, useLands, useStory, Window } from '../kit';
import Land from './Land';
import { PLACES, WAYS, where } from './map';
import s from './Dispatch.module.css';

const BEATS = [{ id: 'closes', ms: 2000 }, { id: 'looks', ms: 2900 }, { id: 'answers', ms: 3000 }, { id: 'offers', ms: 800 }, { id: 'asks', ms: 2300 }, { id: 'moves', ms: 3000 }];
/** The week of each truck, in days from Monday: when its trip was, and when it is by the new route. The last two trucks keep their own. */
const TRIPS = [[[0.6, 1.55], [0.6, 1.8]], [[1.4, 2.35], [1.4, 2.6]], [[2.35, 3.3], [2.35, 3.55]]];
const LOCAL = [[[1.6, 2.5], [3.1, 4.2]], [[0.3, 1.2], [3.55, 4.75]]];
const NOW = 1.3;
const day = ([from, to]) => ({ left: `${from * 20}%`, width: `${(to - from) * 20}%` });

/** Copilot Studio: a port closes. The agent sees which shipments go through it, finds another way that still gets there on the same day, asks, and moves the route and the trucks of the week. */
export default function Dispatch({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const looked = useCount(w.looks.length, { running: at === 'looks', done: is('answers'), every: 540 });
  const words = useLands(w.answer, { running: at === 'answers', done: is('offers') });
  const [found, moved] = [is('answers'), is('moves')];
  const stage = is('offers') ? 2 : found ? 1 : 0;
  return (
    <Product name="dispatch" canvas={canvas}>
      <Window path={w.path} aside={<span data-extra=""><Chip>{w.at}</Chip></span>} className={s.body}>
        <Panel area="map">
          <figure className={s.frame}><Land
            className={s.land}
            over={(
              <>
                {w.places.map(([id, name]) => <span key={id} className={s.name} data-place={id} data-lit={(moved && (id === 'manzanillo' || id === 'buenaventura')) || undefined} style={where(PLACES[id])}>{name}</span>)}
                <span className={s.shut} style={where(PLACES.veracruz)}><i><X strokeWidth={3} /></i><em>{w.shut}</em></span>
                <span className={s.van} style={where(PLACES.sanLuis)}><Truck strokeWidth={2} /></span>
              </>
            )}
          >
            <path d={WAYS.gulf} className={s.old} data-shut={is('looks') || undefined} />
            <path d={WAYS.pacific} className={s.way} data-on={found || undefined} data-sure={moved || undefined} pathLength="1" />
            <path d={WAYS.done} className={s.done} />
            {['monterrey', 'cartagena', 'manzanillo', 'buenaventura', 'bogota'].map((id) => <circle key={id} cx={PLACES[id][0]} cy={PLACES[id][1]} r="4" className={s.stop} data-on={(found && (id === 'manzanillo' || id === 'buenaventura')) || undefined} />)}
          </Land></figure>
          <ul className={s.key}><li>{w.key[0]}</li><li data-new="" data-on={found || undefined}>{w.key[1]}</li></ul>
          <div className={s.time} data-tone={moved ? 'told' : found ? undefined : 'ink'}><small>{w.arrives}</small><strong>{w.times[moved ? 2 : found ? 1 : 0][0]}</strong><small>{w.times[moved ? 2 : found ? 1 : 0][1]}</small></div>
        </Panel>
        <Thread className={s.talk}>
          <div className={s.feed} data-stage={stage}>
            <div className={s.past} data-extra=""><Asks who={w.past[0]}>{w.past[1]}</Asks></div>
            <div className={s.past} data-extra="" data-last=""><Agent name={w.agent}><p className={s.told}>{w.past[2]}</p></Agent></div>
            <Asks who={w.notice[0]}>{w.notice[1]}</Asks>
            <Agent name={w.agent}>
              <div className={s.looks}><Tools list={w.looks} count={beat ? looked : -1} /></div>
              {stage > 0 && <div className={s.said}><Answer text={w.answer} count={words} /><span data-extra=""><Sources list={w.sources} /></span></div>}
            </Agent>
            {stage > 1 && <div className={s.ask}><p>{w.ask[moved ? 1 : 0]}</p><Press to={target} press={press} done={moved} says={w.press} /></div>}
          </div>
          <div className={s.write} data-extra="">{w.write}<span><ArrowUp strokeWidth={2.4} /></span></div>
        </Thread>
        <Panel area="plan" title={w.plan} side={w.week} extra className={s.plan}>
          <div className={s.grid}>
            <div className={s.days}>{w.days.map((one, i) => <span key={one} data-today={i === 1 || undefined}>{one}</span>)}</div>
            <ul>
              {w.trucks.map(([truck, load, old, then], i) => (
                <li key={truck}>
                  <span><strong>{truck}</strong><small>{load}</small></span>
                  <div>
                    {i < TRIPS.length ? (
                      <><b className={s.was} style={day(TRIPS[i][0])} data-hit={(looked > 0 && !moved) || undefined} data-gone={moved || undefined}>{old}</b><b className={s.trip} style={day(TRIPS[i][1])} data-on={moved || undefined}>{then}</b></>
                    ) : LOCAL[i - TRIPS.length].map((one, j) => <b key={one[0]} style={day(one)}>{[old, then][j]}</b>)}
                  </div>
                </li>
              ))}
            </ul>
            <span className={s.lines}>{w.days.map((one) => <i key={one} />)}</span>
            <i className={s.now} style={{ '--at': NOW / 5 }} />
          </div>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
