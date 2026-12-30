import React from 'react';
import { FileText, Lock, MailCheck, OctagonPause, ScrollText, Smartphone, UserRoundSearch } from 'lucide-react';
import { Agent, Answer, Asks, Chip, Comes, Drawing, Icon, Label, Panel, Plot, Pointer, Press, Product, Sources, Thread, Tools, useAfter, useCount, useHand, useLands, useStory, Window } from '../kit';
import s from './Fraud.module.css';

const BEATS = [{ id: 'asked', ms: 1500 }, { id: 'looks', ms: 3000 }, { id: 'answers', ms: 2900 }, { id: 'asks', ms: 2400 }, { id: 'frozen', ms: 3400 }];
/** The transfers of the last nine days, `[day, thousands]`: the fourteen that go to the new account, just under 10, and the ones of everybody else. */
const HIGH = 10.4;
const TOLD = [[1.1, 9.4], [1.6, 9.5], [2.2, 9.0], [2.7, 9.4], [3.2, 9.2], [3.8, 9.5], [4.3, 9.3], [4.9, 9.0], [5.4, 9.2], [6.0, 9.0], [6.6, 9.5], [7.3, 9.2], [7.9, 9.5], [8.5, 9.3]];
const REST = [[0.2, 2.1], [0.6, 4.4], [0.9, 1.2], [1.3, 3.1], [1.8, 5.6], [2.1, 0.9], [2.5, 2.7], [2.9, 4.1], [3.4, 1.6], [3.6, 6.3], [4.1, 3.3], [4.6, 2.0], [5.0, 5.1], [5.2, 1.1], [5.7, 3.7], [6.2, 2.4], [6.4, 6.0], [6.9, 1.5], [7.1, 4.0], [7.6, 2.9], [8.0, 5.3], [8.2, 1.0], [8.7, 3.4], [8.9, 2.2]];
const LEFT = 8.4;
const at = ([day, much]) => ({ left: `${LEFT + (day / 9) * (100 - LEFT)}%`, top: `${100 - (much / HIGH) * 100}%` });
const y = (much) => 100 - (much / HIGH) * 100;
/** The accounts that were opened from one same phone, and where each row of the network is, in hundredths. */
const SAME = [1, 3, 4];
const row = (i) => ((i + 0.5) / 7) * 100;
const HUB = 42;
const way = (i) => `M0 ${row(i)}C46 ${row(i)} 54 ${HUB} 100 ${HUB}`;

/** Copilot Studio: somebody asks about an account. The agent looks for who sends money to it, shows the pattern, and asks a person before it freezes anything. */
export default function Fraud({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [looks, answers, asks, frozen] = [is('looks'), is('answers'), is('asks'), is('frozen')];
  const tools = useCount(w.tools.length, { running: beat === 1, done: beat > 1, every: 660 });
  const lands = useLands(w.answer, { running: beat === 2, done: beat > 2 });
  const [marked, linked] = [tools > 2 || undefined, tools > 1 || undefined];
  return (
    <Product name="fraud" canvas={canvas}>
      <Window path={w.path} aside={<Chip>{w.fresh}</Chip>} className={s.body}>
        <div data-area="talk" className={s.talk}>
          <Thread className={s.thread}>
            <Asks who={w.who}>{w.asks}</Asks>
            <div data-extra="" className={s.agent}>
              <Agent name={w.agent}>
                <Tools list={w.tools} count={looks ? tools : -1} />
                <div className={s.says} data-on={answers || undefined}><Answer text={w.answer} count={answers ? lands : 0} /><span><i /><i /><i /></span></div>
                <div className={s.sources} data-on={asks || undefined}><Sources list={w.sources} /></div>
              </Agent>
            </div>
          </Thread>
          <div className={s.ask} data-on={asks || undefined}><p>{w.ask[frozen ? 2 : asks ? 1 : 0]}</p><Press to={target} press={press} done={frozen} says={w.press} /></div>
        </div>
        <Panel area="chart" title={w.chart} extra>
          <ul className={s.key}>{w.key.map((one, i) => <li key={one} data-i={i}>{one}</li>)}</ul>
          <Plot className={s.plot}>
            <Drawing>
              <path d={`M${LEFT} ${y(5)}H100`} className={s.grid} />
              <path d={`M${LEFT} 100H100`} className={s.grid} />
              <path d={`M${LEFT} ${y(10)}H100`} className={s.limit} />
            </Drawing>
            <Label x={LEFT - 1.2} y={y(10)} from="end" ink>{w.scale[0]}</Label>
            <Label x={LEFT - 1.2} y={y(5)} from="end">{w.scale[1]}</Label>
            <Label x={LEFT - 1.2} y={97} from="end">0</Label>
            <Label x={100} y={-5.5} from="end" ink>{w.limit}</Label>
            {REST.map((one) => <i key={one.join()} className={s.dot} style={at(one)} />)}
            {TOLD.map((one, i) => <i key={one.join()} className={s.dot} data-told={marked} style={{ ...at(one), transitionDelay: `${i * 35}ms` }} />)}
          </Plot>
          <div className={s.days}>{w.days.map((day, i) => <Label key={i} x={LEFT + (i / 9) * (100 - LEFT)} y={50} from={i === 9 ? 'end' : 'middle'} ink={i === 9}>{day}</Label>)}</div>
        </Panel>
        <Panel area="net" title={w.net} side={linked && w.sum}>
          <div className={s.net}>
            <ul className={s.accounts} data-on={linked}>
              {w.accounts.map(([account, times, much], i) => <li key={account}><span className={s.same}>{SAME.includes(i) && <Smartphone />}</span><strong>{account}</strong><small>{times}</small><b>{much}</b></li>)}
              <li data-held=""><span className={s.same}><OctagonPause /></span><strong>{w.held[0]}</strong><small>{w.held[1]}</small><b>{w.held[2]}</b></li>
            </ul>
            <div className={s.ways}>
              <Drawing>{w.accounts.map(([account], i) => <path key={account} d={way(i)} />)}<path d={way(6)} className={s.stopped} /></Drawing>
              <Comes shown={linked}>{w.accounts.map(([account], i) => <path key={account} d={way(i)} className={s.sends} />)}</Comes>
            </div>
            <div className={s.hub} style={{ top: `${HUB}%` }} data-frozen={frozen || undefined}>
              <Icon of={frozen ? Lock : UserRoundSearch} tone={frozen ? 'ink' : 'told'} />
              <strong>{w.to[0]}</strong><small>{w.to[frozen ? 2 : 1]}</small>
            </div>
            <p className={s.shared} data-extra=""><Smartphone />{w.shared}</p>
          </div>
        </Panel>
        <Panel area="ready" extra className={s.ready}>
          {w.ready.map(([what, state, then], i) => <div key={what} data-on={asks || undefined}><Icon of={[FileText, ScrollText, MailCheck][i]} /><p><strong>{what}</strong><small>{frozen && then ? then : asks ? state : w.making}</small></p></div>)}
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
