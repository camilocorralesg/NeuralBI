import React from 'react';
import { ArrowRight, Check, FolderOpen, IdCard, Landmark, ListChecks, NotebookPen, OctagonPause, Send } from 'lucide-react';
import { Chip, Icon, Node, Panel, Pointer, Press, Product, Tick, useAfter, useCount, useHand, useStory, Window, Wires } from '../kit';
import kit from '../kit.module.css';
import s from './Checks.module.css';

const BEATS = [{ id: 'arrives', ms: 1900 }, { id: 'checks', ms: 2500 }, { id: 'adds', ms: 2200 }, { id: 'holds', ms: 2300 }, { id: 'asks', ms: 2300 }, { id: 'taken', ms: 2800 }];
/** The flow, in em: 75.4 wide and 16 tall, in five columns, and the middle of its three rows. */
const [W, H] = [75.4, 16];
const [X, ROWS] = [[0, 13, 15.3, 32.1, 34.4, 45.9, 48.2, 60, 62.3, 75.4], [2, 8, 14]];
const LIMIT = 60;
const place = (column, row) => ({ left: `${X[column * 2]}em`, top: `${ROWS[row] - 2}em`, width: `${X[column * 2 + 1] - X[column * 2]}em` });
const bend = (row) => (row === 1 ? `M${X[1]} 8H${X[2]}` : `M${X[1]} 8C${X[1] + 1.6} 8 ${X[2] - 1.6} ${ROWS[row]} ${X[2]} ${ROWS[row]}`);
const ICONS = [IdCard, ListChecks, Landmark];

/** Power Automate: what is checked in each payment. Three checks at once and one risk; what goes over the limit is held, and a person takes the case. */
export default function Checks({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [checking, added, held, taken] = [is('checks'), is('adds'), is('holds'), is('taken')];
  const checked = useCount(3, { running: beat === 1, done: beat > 1, every: 640 });
  const risk = added ? w.total : w.checks.slice(0, checked).reduce((sum, [, , adds]) => sum + Number(adds), 0);
  const state = (i) => (i >= checked ? (checking ? 'run' : 'wait') : i === 2 ? 'stop' : 'done');
  const wires = [
    ...[0, 1, 2].map((row) => [bend(row), checking]),
    ...[0, 1, 2].map((row) => [`M${X[3]} ${ROWS[row]}H${X[4]}`, checked > row]),
    [`M${X[5]} 2H${X[6]}`, false], [`M${X[7]} 2H${X[8]}`, false], [`M${X[5]} 14H${X[6]}`, held], [`M${X[7]} 14H${X[8]}`, held], [`M68.85 12V4`, taken],
  ];
  return (
    <Product name="checks" canvas={canvas}>
      <Window path={w.path} aside={<Chip>{w.fresh}</Chip>} className={s.body}>
        <Panel area="flow" title={w.flow} side={w.today[held ? 1 : 0]} className={s.flow}>
          <div className={s.graph} style={{ '--w': `${W}em`, '--h': `${H}em` }}>
            <Wires w={W} h={H} list={wires} />
            <div className={s.slip} style={{ width: `${X[1]}em` }}>
              <header><Icon of={Send} tone="told" /><div><strong>{w.slip[0]}</strong><small>{w.slip[1]}</small></div></header>
              <b>{w.amount}</b>
              <dl>{w.slips.map(([what, value]) => <div key={what}><dt>{what}</dt><dd>{value}</dd></div>)}</dl>
            </div>
            <div className={s.three} style={{ left: `${X[2]}em`, width: `${X[3] - X[2]}em` }}>{w.checks.map(([title, says, adds], i) => <Node key={title} icon={ICONS[i]} title={title} says={says} state={state(i)} side={i < checked ? <b>{adds}</b> : null} style={{ ...place(1, i), left: 0 }} />)}</div>
            <div className={s.risk} data-extra="" data-on={checking || undefined} data-over={added || undefined} style={{ left: `${X[4]}em`, width: `${X[5] - X[4]}em` }}>
              <div><strong>{w.risk[0]}</strong><small>{w.risk[1]}</small><b>{risk}</b><small>{w.risk[2]}</small></div>
              <span className={s.meter}><i style={{ clipPath: `inset(0 0 ${100 - risk}% 0 round .5em)` }} /><em style={{ top: `${LIMIT}%` }}>{w.cut}</em></span>
            </div>
            <Node icon={ArrowRight} title={w.ends[0][0]} says={w.ends[0][1]} state={held ? 'skip' : 'wait'} style={place(3, 0)} extra />
            <Node icon={OctagonPause} title={w.ends[1][0]} says={w.ends[1][1]} state={held ? 'stop' : 'wait'} style={place(3, 2)} />
            <Node icon={FolderOpen} title={w.ends[2][0]} says={w.ends[2][1]} state={taken ? 'done' : held ? 'run' : 'wait'} style={place(4, 2)} extra />
            <Node icon={NotebookPen} title={w.ends[3][0]} says={w.ends[3][1]} state={taken ? 'done' : 'wait'} style={place(4, 0)} extra />
          </div>
        </Panel>
        <Panel area="passing" title={w.passing} extra>
          <ul className={s.passing}>
              {w.payments.map(([who, what], i) => <li key={who} data-on={(taken ? i < 4 : i > 0) || undefined} style={{ transform: `translateY(${Math.min(i - (taken ? 0 : 1), 3) * 100}%)` }}><div><strong>{who}</strong><small>{what}</small></div><Chip tone={i === 1 && held ? 'ink' : 'card'}>{w.states[i === 1 ? (held ? 1 : 2) : 0]}</Chip></li>)}
          </ul>
        </Panel>
        <Panel area="compare" title={w.compare} extra>
          <span className={s.odd} data-on={checked > 2 || undefined} />
          <table className={`${kit.table} ${s.compare}`}>
            <thead><tr><th />{w.sides.map((side) => <th key={side}>{side}</th>)}</tr></thead>
            <tbody>{w.rows.map(([what, usual, today]) => <tr key={what}><td>{what}</td><td>{usual}</td><td>{today}</td></tr>)}</tbody>
          </table>
        </Panel>
        <div data-area="case" className={s.case} data-on={held || undefined}>
          <strong>{w.case[held ? 1 : 0]}</strong>
          <p>{w.ask[taken ? 2 : held ? 1 : 0]}</p>
          <dl>{w.facts[held ? 1 : 0].map(([what, value]) => <div key={what}><dt>{what}</dt><dd>{value}</dd></div>)}</dl>
          <Press to={target} press={press} done={taken} says={w.press} />
        </div>
        <Panel area="record" title={w.record} extra>
          <ol className={s.record}>
            {w.lines.map(([who, what], i) => {
              const written = i < 3 || (i === 3 ? held : taken);
              return <li key={who} data-on={written || undefined} data-new={i === 4 || undefined}><div><strong>{who}</strong><small>{what}</small></div>{i === 3 ? <Tick wrong /> : <span className={s.fine}><Check /></span>}</li>;
            })}
          </ol>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
