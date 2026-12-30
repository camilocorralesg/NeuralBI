import React from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { Agent, Answer, Asks, Chip, Panel, Pointer, Press, Product, Sources, Thread, Tools, useAfter, useCount, useHand, useLands, useStory, Window } from '../kit';
import { Garment } from './Garment';
import s from './Buying.module.css';

const BEATS = [{ id: 'asks', ms: 1400 }, { id: 'looks', ms: 3500 }, { id: 'answers', ms: 2900 }, { id: 'signs', ms: 1900 }, { id: 'signed', ms: 1800 }, { id: 'rest', ms: 2400 }];
/** What is bought with the raincoat, and how thick its line is: 46 and 31 of each 100. Under it, two pairs that have nothing to do with the rain. */
const TIES = [['umbrella', 'M8.9 4.8C10.6 4.8 10 2.3 11.6 2.3', 0.92], ['boots', 'M8.9 4.8C10.6 4.8 10 7.3 11.6 7.3', 0.62]];
const PAIRS = [['shirt', 'sandals'], ['jeans', 'sneakers']];
/** The steps of each markdown: from which week to which, and how much is taken off. The raincoat sells at its full price. */
const CUTS = [[[1, 3, 20], [3, 5, 35], [5, 7, 50]], [[1, 4, 25], [4, 7, 40]], [[1, 7, 0]]];
const CLOTHES = ['shirt', 'sandals', 'raincoat'];

/** Copilot Studio: how to close the season. The agent sees what is bought together, tries the markdowns and writes the terms; a person signs them. */
export default function Buying({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const id = BEATS[beat].id;
  const { canvas, target, press } = useHand(id === 'signs');
  const found = useCount(4, { running: id === 'looks', done: is('answers'), every: 800 });
  const landed = useLands(w.answer, { running: id === 'answers', done: is('signs') });
  const [ties, cuts, terms, signed] = [found >= 2, found >= 3, found >= 4, is('signed')];
  return (
    <Product name="buying" canvas={canvas}>
      <Window path={w.path} aside={<span data-extra=""><Chip>{w.fresh}</Chip></span>} className={s.body}>
        <Thread className={s.thread}>
          <Asks who={w.who}>{w.asks}</Asks>
          <Agent name={w.name}>
            <div className={s.turn} data-says={is('answers') || undefined}>
              <Tools list={w.looks} count={found} />
              <div className={s.says}><Answer text={w.answer} count={landed} /><div data-extra=""><Sources list={w.sources} /></div></div>
            </div>
          </Agent>
          <p className={s.more} data-extra="">{w.more}<span><ArrowUp /></span></p>
        </Thread>
        <Panel area="ties" title={w.together} side={w.span} extra>
          <div className={s.ties} data-on={ties || undefined}>
            <svg viewBox="0 0 22 10">{TIES.map(([one, d, wide]) => <React.Fragment key={one}><path d={d} strokeWidth={wide} /><path d={d} strokeWidth={wide} pathLength="1" data-lit="" /></React.Fragment>)}</svg>
            <div className={s.hub}><Garment of="raincoat" lit={ties} /><strong>{w.names[0]}</strong></div>
            {TIES.map(([one], i) => <div key={one} className={s.tie} data-row={i}><Garment of={one} lit={ties} /><p><strong>{w.names[i + 1]}</strong><small>{w.of[i]}</small></p></div>)}
          </div>
          <ul className={s.pairs}>{PAIRS.map((pair, i) => <li key={i}>{pair.map((one) => <Garment key={one} of={one} />)}<small>{w.names[3 + i * 2]},<br />{w.names[4 + i * 2].toLowerCase()}</small></li>)}</ul>
        </Panel>
        <Panel area="cuts" title={w.cuts} extra>
          <div className={s.cuts} data-on={cuts || undefined}>
            <small>{w.left}</small>{w.weeks.map(([day, month]) => <small key={day}>{day}<br />{month}</small>)}
            {w.lines.map(([name, units], row) => (
              <React.Fragment key={name}>
                <p style={{ gridRow: row + 2 }}><Garment of={CLOTHES[row]} /><span><small>{name}</small>{units}</span></p>
                <i data-rail="" style={{ gridRow: row + 2 }} />
                {CUTS[row].map(([from, to, off]) => <i key={from} data-off={off} style={{ gridRow: row + 2, gridColumn: `${from + 1} / ${to + 1}`, '--off': `${cuts ? off : 0}%` }}><b>{off ? cuts && `−${off}${w.sign}` : w.full}</b></i>)}
              </React.Fragment>
            ))}
          </div>
          <dl className={s.ends}>{w.ends.map(([what, was, then]) => <div key={what}><dt>{what}</dt><dd>{cuts && then ? <><small>{was}</small><ArrowRight />{then}</> : was}</dd></div>)}</dl>
        </Panel>
        <Panel area="deal" title={w.deal} className={s.deal}>
          <span className={s.state}><Chip tone={signed ? 'told' : terms ? 'ink' : 'card'}>{w.state[signed ? 2 : terms ? 1 : 0]}</Chip></span>
          <article className={s.page}>
            <header data-extra=""><strong>{w.page[0]}</strong><p><span>{w.page[1]}</span><span>{w.page[2]}</span></p></header>
            <ol data-on={terms || undefined}>
              {w.terms.map(([title, [start, old, fresh, end]], i) => <li key={title} data-long={i === 3 || undefined} data-extra={i > 2 ? '' : undefined}><strong>{title}</strong><p>{start}{terms ? <><del>{old}</del> <ins>{fresh}</ins></> : old}{end}</p></li>)}
            </ol>
            <footer>
              <div data-on={signed || undefined}>
                <svg viewBox="0 0 120 40"><path pathLength="1" d="M6 27C14 8 21 3 23 8s-7 25-10 25 6-14 15-15-2 14 4 13 8-13 13-13-5 13 1 13 9-15 14-15-6 15 1 15 8-9 13-10 2 9 8 8 13-9 26-11" /></svg>
                <span className={s.press} data-on={(is('answers') && !signed) || undefined}><Press to={target} press={press} says={w.press} /></span>
                <small>{w.signs[0]}</small>
              </div>
              <div><span>{w.pending}</span><small>{w.signs[1]}</small></div>
            </footer>
          </article>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
