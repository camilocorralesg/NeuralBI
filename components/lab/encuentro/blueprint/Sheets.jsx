import React from 'react';
import { Check, Database, FileSpreadsheet, Minus, Server, ShieldCheck, Users } from 'lucide-react';
import { PRODUCTS } from '../../base/products';
import { whole } from '../../base/whole';
import s from './Sheets.module.css';

const at = (i) => ({ '--i': i });

/** The systems of today and how they get to the reports: one of the ways is by hand. */
function Today({ systems, middle, reports, head, rows }) {
  const [from, by, to] = [[46, 122, 198], [84, 198], [46, 122, 198]];
  const wires = [[from[0], by[0]], [from[1], by[0]], [from[2], by[1]]];
  const out = [[by[0], to[0]], [by[0], to[1]], [by[1], to[2]]];
  const bend = (x1, y1, x2, y2) => `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
  return (
    <>
      <div className={s.map}>
        <svg viewBox="0 0 400 244" aria-hidden="true">
          {wires.map(([a, z], i) => <path key={i} className={s.wire} data-hand={i === 2 || undefined} style={at(i)} pathLength={i === 2 ? undefined : 1} d={bend(112, a, 150, z)} />)}
          {out.map(([a, z], i) => <path key={i} className={s.wire} data-hand={i === 2 || undefined} style={at(i + 3)} pathLength={i === 2 ? undefined : 1} d={bend(250, a, 290, z)} />)}
        </svg>
        {systems.map((name, i) => { const Icon = [Server, Users, FileSpreadsheet][i]; return <span key={name} className={s.node} style={{ left: 0, width: '28%', top: `${(from[i] / 244) * 100}%` }}><Icon />{name}</span>; })}
        {middle.map((name, i) => <span key={name} className={s.node} data-hand={i === 1 || undefined} style={{ left: '37.5%', width: '25%', top: `${(by[i] / 244) * 100}%` }}>{name}</span>)}
        {reports.map((name, i) => <span key={name} className={s.node} data-report="" style={{ left: '72.5%', width: '27.5%', top: `${(to[i] / 244) * 100}%` }}><i /><i /><i />{name}</span>)}
      </div>
      <table className={s.table}>
        <thead><tr>{head.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([name, when], i) => <tr key={name} data-bad={i === 2 || undefined}><td>{name}</td><td>{when}</td></tr>)}</tbody>
      </table>
    </>
  );
}
/** What slows it down, the worst first. */
function Slows({ head, levels, rows }) {
  return (
    <>
      <div className={s.heads}><span>{head[0]}</span><span>{head[1]}</span></div>
      <ol className={s.slows} role="list">
        {rows.map(([what, effect, level], i) => (
          <li key={what} style={at(i)}><div><strong>{whole(what)}</strong><span>{whole(effect)}</span></div><em data-level={level}>{levels[level]}<b>{[0, 1, 2].map((k) => <i key={k} data-on={k <= 2 - level || undefined} />)}</b></em></li>
        ))}
      </ol>
    </>
  );
}
/** What to build, from the systems up to what people use. */
function Build({ systems, fabric, model, makes, guard }) {
  return (
    <div className={s.build}>
      <ul className={s.makes} role="list">{makes.map((name, i) => <li key={name} style={at(6 + i)}><img src={PRODUCTS[i].logo} alt="" width="24" height="24" />{name}</li>)}</ul>
      <span className={s.rise} style={at(5)}><i /><i /><i /><i /></span>
      <div className={s.layer} data-model="" style={at(4)}><strong>{model[0]}</strong><span>{model[1]}</span></div>
      <span className={s.rise} style={at(3)}><i /></span>
      <div className={s.layer} style={at(2)}><img src="/NeuralBI/assets/integrations/fabric.svg" alt="" width="26" height="26" /><strong>{fabric[0]}</strong><span>{fabric[1]}</span></div>
      <span className={s.rise} style={at(1)}><i /><i /><i /></span>
      <div className={s.base} style={at(0)}><Server /><Users /><FileSpreadsheet /><Database /><span>{systems}</span></div>
      <p className={s.guard}><ShieldCheck />{guard}</p>
    </div>
  );
}
/** The scope and when each part arrives: eight weeks, the longest that a project takes. */
function Plan({ weeks, rows, marks, inside, outside }) {
  return (
    <>
      <div className={s.plan}>
        <div className={s.weeks}><span>{weeks}</span>{[1, 2, 3, 4, 5, 6, 7, 8].map((week) => <i key={week}>{week}</i>)}</div>
        {rows.map(([name, from, to], i) => <div key={name} className={s.row} style={at(i)}><span>{name}</span><b><i style={{ left: `${from * 12.5}%`, width: `${(to - from) * 12.5}%` }} /></b></div>)}
        <div className={s.marks}><span />{marks.map((name, i) => <em key={name} style={{ ...at(i), left: `${[12.5, 50, 100][i]}%` }} data-last={i === 2 || undefined}>{name}</em>)}</div>
      </div>
      <div className={s.scope}>
        {[inside, outside].map(([name, list], k) => <div key={name}><strong>{name}</strong><ul role="list">{list.map((one) => <li key={one}>{k ? <Minus /> : <Check />}{whole(one)}</li>)}</ul></div>)}
      </div>
    </>
  );
}

const DRAWN = [[Today, 'today'], [Slows, 'slows'], [Build, 'build'], [Plan, 'plan']];
/** One sheet of the document. */
export default function Sheet({ page, words }) {
  const [Drawn, key] = DRAWN[page];
  return (
    <div className={s.sheet} data-sheet={key}>
      <div className={s.head}><span>{words.paper}</span><span>{words.of(page + 1)}</span></div>
      <h3>{whole(words.pages[page].name)}</h3>
      <Drawn {...words[key]} />
      <p className={s.foot}>{words.sample}</p>
    </div>
  );
}
