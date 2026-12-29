import React from 'react';
import { Fingerprint, TriangleAlert } from 'lucide-react';
import { Chip, Head, Icon, Panel, Phone, Pointer, Press, Product, Tick, useAfter, useCount, useHand, useStory, Who, Window } from '../kit';
import kit from '../kit.module.css';
import s from './Credit.module.css';

const BEATS = [{ id: 'reads', ms: 2300 }, { id: 'rates', ms: 2400 }, { id: 'votes', ms: 2300 }, { id: 'asks', ms: 2300 }, { id: 'approved', ms: 2300 }, { id: 'rest', ms: 2200 }];
/** Where BB+ is on the scale of seven, in hundredths; and, in each beat, how many lines the record has and what time it is. */
const GRADE = 59.5;
const WRITTEN = [2, 3, 5, 5, 6, 6];

/** Power Apps: the desk where a credit is assessed, with its accounts, its rating and its committee; and the phone where the last vote is given. */
export default function Credit({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const { canvas, target, press } = useHand(BEATS[beat].id === 'asks');
  const [rated, voted, approved] = [is('rates'), is('votes'), is('approved')];
  const rows = useCount(w.rows.length, { running: beat === 0, done: beat > 0, every: 320 });
  const checks = useCount(w.checks.length, { running: beat === 1, done: beat > 1, every: 480 });
  const stage = approved ? 4 : voted ? 3 : rated ? 2 : 1;
  const votes = approved ? 3 : voted ? 2 : 0;
  return (
    <Product name="credit" canvas={canvas} className={s.canvas}>
      <div data-extra="" className={s.desk}>
        <Window path={w.path} aside={<Chip tone={approved ? 'told' : undefined}>{w.states[approved ? 2 : voted ? 1 : 0]}</Chip>} className={s.body}>
          <Panel area="line" className={s.line}>
            <div className={s.much}><span>{w.line[0]}</span><strong>{w.line[1]}</strong><em>{w.line[2]}</em></div>
            <ol className={s.stages}>{w.stages.map(([name, when], i) => <li key={name} data-at={i < stage ? 'done' : i === stage ? 'now' : undefined}><i /><strong>{name}</strong><small>{when}</small></li>)}</ol>
          </Panel>
          <Panel area="books" title={w.books} side={w.unit}>
            <table className={`${kit.table} ${s.books}`}>
              <thead><tr><th />{w.years.map((year) => <th key={year}>{year}</th>)}</tr></thead>
              <tbody>{w.rows.map(([name, ...values], i) => <tr key={name} data-in={i < rows || undefined}><td>{name}</td>{values.map((value, at) => <td key={at}>{value}</td>)}</tr>)}</tbody>
            </table>
          </Panel>
          <Panel area="rating" title={w.rating}>
            <div className={s.scale}>
              <span className={s.grade} data-on={rated || undefined} style={{ left: `${GRADE}%` }}>{w.grade}</span>
              <ol>{w.scale.map((one, i) => <li key={one} style={{ '--i': i }}>{one}</li>)}</ol>
              <p><span>{w.ends[0]}</span><span>{w.ends[1]}</span></p>
            </div>
            <ul className={s.checks}>
              {w.checks.map(([name, value, against], i) => <li key={name} data-on={i < checks || undefined}><Tick done={i < checks} wrong={i === 2 && i < checks} /><span>{name}</span><b>{value}</b><small>{against}</small></li>)}
            </ul>
          </Panel>
          <Panel area="votes" title={w.committee} side={w.count[approved ? 2 : voted ? 1 : 0]}>
            <ul className={s.votes}>
              {w.votes.map(([letter, name, role, vote], i) => <li key={name}><Who tone={i === 2 && approved ? 'told' : undefined}>{letter}</Who><div><strong>{name}</strong><small>{role}</small></div><Chip tone={i >= votes ? 'card' : i === 2 ? 'told' : undefined}>{i < votes ? vote : w.waits}</Chip></li>)}
            </ul>
          </Panel>
          <Panel area="record" title={w.record}>
            <ol className={s.record}>{w.lines.map(([who, what], i) => <li key={who} data-on={i < WRITTEN[beat] || undefined} data-new={(i === 5 && approved) || undefined}><small>{who}</small><span>{what}</span></li>)}</ol>
          </Panel>
        </Window>
      </div>
      <Phone className={s.phone}>
        <Head title={w.app[0]} says={w.app[1]}><Who>{w.votes[2][0]}</Who></Head>
        <div className={s.screen} data-ready={voted || undefined}>
          <div className={s.asked}><span>{w.who}</span><strong>{w.amount}</strong><span>{w.term}</span></div>
          <ul className={s.small}>{w.small.map(([name, value], i) => <li key={name}><span>{name}</span><strong>{i || rated ? value : '…'}</strong></li>)}</ul>
          <div className={s.odd} data-on={rated || undefined}><Icon of={TriangleAlert} tone="ink" /><div><strong>{w.odd[0]}</strong><small>{w.odd[1]}</small></div></div>
          <ul className={s.said}>{w.said.map(([name, vote]) => <li key={name}><Tick done={voted} /><strong>{name}</strong><small>{voted ? vote : w.waits}</small></li>)}</ul>
          <div className={s.lock}><Fingerprint /><span>{w.lock[approved ? 2 : voted ? 1 : 0]}</span></div>
          <Press to={target} press={press} done={approved} says={w.press} />
        </div>
      </Phone>
      <Pointer press={press} touch />
    </Product>
  );
}
