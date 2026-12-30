import React from 'react';
import { Archive, ArrowRight, BellRing, CircleCheck, FilePenLine, GitCompareArrows, Mail, ScanText, UserCheck } from 'lucide-react';
import { Chip, Icon, Node, Panel, Pointer, Press, Product, Tick, useAfter, useCount, useHand, useStory, Window, Wires } from '../kit';
import k from '../kit.module.css';
import { Declaration, Invoice, Waybill } from './Papers';
import s from './Customs.module.css';

const BEATS = [{ id: 'arrives', ms: 1800 }, { id: 'reads', ms: 2300 }, { id: 'compares', ms: 2400 }, { id: 'asks', ms: 2600 }, { id: 'corrects', ms: 2000 }, { id: 'rest', ms: 2800 }];
/** A wire that comes down from `(x, y)`, goes across at `mid` and comes down again to `(to, end)`, with round corners. */
const bend = (x, y, mid, to, end) => { const r = to > x ? 0.8 : -0.8; return to === x ? `M${x} ${y}V${end}` : `M${x} ${y}V${mid - 0.8}Q${x} ${mid} ${x + r} ${mid}H${to - r}Q${to} ${mid} ${to} ${mid + 0.8}V${end}`; };
/** Where the steps are, in em of the flow: three that read, and the two ways that there are when it has compared. */
const [READS, MID, [YES, NO]] = [[6.3, 17.3, 28.3], 17.3, [9.05, 25.55]];
const [ROW, TALL] = [[1.3, 7.2, 13.1, 21, 26.6, 33.9], 3.7];
const box = (x, y, width) => ({ left: `${x - width / 2}em`, top: `${y}em`, width: `${width}em` });
const SHORT = [Mail, ScanText, GitCompareArrows, UserCheck, Archive];

/** Power Automate: three papers of the same order come in a message. It reads them, compares them, stops at the value that does not match, asks, corrects it and records it. */
export default function Customs({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const papers = useCount(3, { running: at === 'reads', done: is('compares'), every: 650 });
  const rows = useCount(3, { running: at === 'compares', done: is('asks'), every: 550 });
  const [found, fixed, ended] = [rows === 3, is('corrects'), is('rest')];
  const state = (from, to) => (is(to) ? 'done' : is(from) ? 'run' : 'wait');
  const paper = fixed ? 'fixed' : found ? 'found' : undefined;
  const says = ended ? 3 : fixed ? 2 : is('asks') ? 1 : 0;
  const done = [is('reads'), is('compares'), is('asks'), fixed, ended];
  return (
    <Product name="customs" canvas={canvas}>
      <Window path={w.path} aside={<span data-extra=""><Chip tone={ended ? 'told' : at === 'asks' ? 'ink' : undefined} icon={ended ? CircleCheck : undefined}>{w.states[ended ? 2 : at === 'asks' ? 1 : 0]}</Chip></span>} className={s.body}>
        <Panel area="flow" extra flat className={s.flow}>
          <div className={s.graph}>
            <Wires w={34.6} h={38.9} list={[
              ...READS.map((x, i) => [bend(MID, ROW[0] + TALL, 6.1, x, ROW[1]), papers > i || (at === 'reads' && papers === i)]),
              ...READS.map((x) => [bend(x, ROW[1] + TALL, 12, MID, ROW[2]), is('compares')]),
              [bend(MID, ROW[2] + TALL, 17.8, YES, 23.8), false], [bend(MID, ROW[2] + TALL, 17.8, NO, ROW[3]), is('asks')],
              [`M${NO} ${ROW[3] + TALL}V${ROW[4]}`, fixed], [`M${YES} 27.5V${ROW[5]}`, false],
              [`M${NO} ${ROW[4] + TALL}V${ROW[5]}`, ended], [bend(NO, ROW[4] + TALL, 32.1, YES, ROW[5]), ended],
            ]} />
            <Node icon={Mail} title={w.steps[0][0]} says={w.steps[0][1]} state={state('arrives', 'reads')} style={box(MID, ROW[0], 22)} />
            {w.reads.map(([name, no], i) => <div key={name} className={s.read} data-state={papers > i ? 'done' : at === 'reads' && papers === i ? 'run' : 'wait'} style={box(READS[i], ROW[1], 10.4)}><span><strong>{name}</strong><small>{no}</small></span>{at === 'reads' && papers === i ? <i className={k.spin} /> : <Tick done={papers > i} />}</div>)}
            <Node icon={GitCompareArrows} title={w.steps[1][0]} says={w.steps[1][1]} side={found ? w.gap : undefined} state={found ? 'done' : state('compares', 'asks')} style={box(MID, ROW[2], 22)} />
            <span className={s.fork} style={{ left: `${YES}em` }}><Chip>{w.forks[0]}</Chip></span>
            <span className={s.fork} style={{ left: `${NO}em` }}><Chip tone={found ? 'ink' : undefined}>{w.forks[1]}</Chip></span>
            <Node icon={CircleCheck} title={w.pass[0]} says={w.pass[1]} state={found ? 'skip' : 'wait'} style={box(YES, 23.8, 15.7)} />
            <Node icon={UserCheck} title={w.steps[2][0]} says={w.steps[2][fixed ? 2 : 1]} state={fixed ? 'done' : is('asks') ? 'ask' : 'wait'} style={box(NO, ROW[3], 15.7)} />
            <Node icon={FilePenLine} title={w.steps[3][0]} says={w.steps[3][1]} state={state('corrects', 'rest')} style={box(NO, ROW[4], 15.7)} />
            <Node icon={Archive} title={w.steps[4][0]} says={w.steps[4][1]} state={ended ? 'done' : 'wait'} style={box(YES, ROW[5], 15.7)} />
            <Node icon={BellRing} title={w.steps[5][0]} says={w.steps[5][1]} state={ended ? 'done' : 'wait'} style={box(NO, ROW[5], 15.7)} />
          </div>
        </Panel>
        <ol className={s.strip}>{w.short.map((name, i) => <li key={name}><Icon of={SHORT[i]} tone={done[i] ? 'told' : i === 3 && at === 'asks' ? 'ink' : 'quiet'} />{name}</li>)}</ol>
        <div data-area="papers" className={s.papers}>
          <Invoice w={w.papers[0]} on={papers > 0} />
          <Declaration w={w.papers[1]} on={papers > 1} state={paper} />
          <Waybill w={w.papers[2]} on={papers > 2} />
        </div>
        <Panel area="same" title={w.same} extra>
          <table className={`${k.table} ${s.table}`}>
            <thead><tr><th /><>{w.columns.map((one) => <th key={one}>{one}</th>)}</><th /></tr></thead>
            <tbody>
              {w.rows.map(([name, ...cells], i) => (
                <tr key={name} data-on={rows > i || undefined}>
                  <td>{name}</td>{cells.map((cell, j) => <td key={j}><span data-odd={i === 2 && j === 1 && found ? (fixed ? 'fixed' : 'found') : undefined}>{i === 2 && j === 1 && fixed ? cells[0] : cell}</span></td>)}
                  <td><Tick done={rows > i} wrong={i === 2 && found && !fixed} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <div data-area="ask" className={s.ask} data-on={says > 0 || undefined}><p>{w.ask[says]}</p><span className={s.change}>{w.papers[1].has[5]}<ArrowRight />{w.papers[1].has[6]}</span><Press to={target} press={press} done={fixed} says={w.press} /></div>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
