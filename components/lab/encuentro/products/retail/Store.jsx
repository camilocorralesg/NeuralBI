import React, { useRef } from 'react';
import { BoxGone, UserGone } from '../../icons';
import { Chip, Head, Icon, Phone, Pointer, Press, Product, Tick, Track, useAfter, useCount, usePress, useStory, Who } from '../kit';
import { Garment, Raincoat } from './Garment';
import s from './Store.module.css';

const BEATS = [{ id: 'scan', ms: 2400 }, { id: 'claims', ms: 1900 }, { id: 'covers', ms: 2200 }, { id: 'checks', ms: 1900 }, { id: 'pays', ms: 1900 }, { id: 'rest', ms: 2900 }];
/** Which phone is in the hand in each beat: a narrow place has room for one. */
const TURN = [0, 0, 1, 1, 2, 2];
/** The widths of the bars and of the gaps of a label. */
const CODE = [2, 1, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 1, 1, 3, 1, 2, 1, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 2];
const LINES = CODE.map((wide, i) => [CODE.slice(0, i).reduce((sum, one) => sum + one, 0), wide]).filter((_, i) => i % 2 === 0);
/** The customers that are expected in each of the ten hours of a wet Saturday, from opening to close, and who is where: from, to. The till 2 stays alone for the last three. */
const CROWD = [22, 34, 48, 55, 46, 50, 64, 88, 96, 78];
const POSTS = [[0, 10], [0, 7], [0, 10]];

/** Receiving: 12 boxes, one after another, and the one that is missing. Six of boots, with 3 pairs each, and six of raincoats, with 6. */
function Takes({ w, count, short, done, target, press }) {
  const [boots, coats] = [Math.min(count, 6) * 3, Math.max(count - 6, 0) * 6];
  const kind = count > 6 ? 0 : 1;
  return (
    <>
      <Head title={w.title} says={w.says}><Who>{w.me}</Who></Head>
      <div className={s.app}>
        <div className={s.scan}>
          <div className={s.box}>
            <span><strong>{w.box} {count}</strong><small>{w.of}</small></span>
            <svg viewBox="0 0 66 20" preserveAspectRatio="none">{LINES.map(([x, wide]) => <rect key={x} x={x} width={wide} height="20" />)}</svg>
            <span><small>{w.piece[kind]}</small><small>{w.inside[kind]}</small></span>
          </div>
          <i data-corner="0" /><i data-corner="1" /><i data-corner="2" /><i data-corner="3" />{count < 11 && <b />}
        </div>
        <div className={s.tally}><span><strong>{count}</strong> {w.of} {w.boxes}</span><Track part={count / 12} /></div>
        <ol className={s.boxes}>{Array.from({ length: 12 }, (_, i) => <li key={i} data-state={i < count ? 'here' : short ? 'lost' : undefined}>{i + 1}</li>)}</ol>
        <ul className={s.lines} data-extra="">
          {[[coats, 'raincoat'], [boots, 'boots']].map(([sum, id], i) => <li key={id}><Garment of={id} /><span>{w.goods[i][0]}</span><b>{sum} <small>{w.goods[i][1]}</small></b></li>)}
        </ul>
        <div className={s.ask} data-tone={done ? 'told' : short ? 'ink' : undefined}>
          <Icon of={BoxGone} tone={done ? 'told' : short ? 'ink' : undefined} />
          <div><strong>{(done ? w.asked : short ? w.lost : w.waits)[0]}</strong><small>{(done ? w.asked : short ? w.lost : w.waits)[1]}</small></div>
        </div>
        <span className={s.press} data-on={short || undefined}><Press to={target} press={press} done={done} says={w.press} /></span>
        <p className={s.web} data-on={done || undefined} data-extra="">{w.web}</p>
      </div>
    </>
  );
}

/** The shift that has to be covered: how many customers are expected, who is where, who can come and what she answers. */
function Shift({ w, done, target, press }) {
  return (
    <>
      <Head title={w.title} says={w.says}><Who>{w.me}</Who></Head>
      <div className={s.app}>
        <div className={s.ask} data-tone={done ? undefined : 'ink'}><Icon of={UserGone} tone={done ? undefined : 'ink'} /><div><strong>{w.out[0]}</strong><small>{w.out[1]}</small></div></div>
        <div className={s.day}>
          <small>{w.people}</small>
          <div className={s.crowd}>{CROWD.map((part, i) => <i key={i} style={{ height: `${part}%` }} data-lit={i > 6 || undefined} />)}</div>
          <div className={s.posts}>
            {POSTS.map(([from, to], i) => (
              <div key={i} data-extra={i === 1 ? undefined : ''}>
                <small>{w.posts[i]}</small>
                <span style={{ gridColumn: `${from + 2} / ${to + 2}` }}>{w.names[i]}</span>
                {i === 1 && <span style={{ gridColumn: '9 / 12' }} data-gap={done ? 'done' : ''}>{w.cover[done ? 1 : 0]}</span>}
              </div>
            ))}
          </div>
          <div className={s.parts}>{w.parts.map((part) => <small key={part}>{part}</small>)}</div>
        </div>
        <ul className={s.team}>
          <li data-extra=""><strong>{w.can}</strong></li>
          {w.team.map(([letters, name, says, state], i) => <li key={name} data-lit={i ? undefined : ''} data-extra={i ? '' : undefined}><Who tone={i ? undefined : 'told'}>{letters}</Who><div><strong>{name}</strong><small>{says}</small></div><Chip tone={i ? undefined : 'card'}>{state}</Chip></li>)}
        </ul>
        <div className={s.chat}><p data-on={done || undefined}>{w.chat[0]}</p><p data-back="" data-on={done || undefined}>{w.chat[done ? 1 : 2]}</p></div>
        <span className={s.press} data-on=""><Press to={target} press={press} done={done} says={w.press} /></span>
      </div>
    </>
  );
}

/** A return: the garment, what is checked, what is paid back and where it goes. */
function Back({ w, count, done, target, press }) {
  return (
    <>
      <Head title={w.title} says={w.says}><Who>{w.me}</Who></Head>
      <div className={s.app}>
        <div className={s.coat}><Raincoat /></div>
        <div className={s.item}><div><strong>{w.item[0]}</strong><small>{w.item[1]}</small></div><strong>{w.price}</strong></div>
        <ul className={s.checks}>{w.checks.map(([what, found], i) => <li key={what} data-on={i < count || undefined}><Tick done={i < count} /><span>{what}</span><small>{found}</small></li>)}</ul>
        <div className={s.bill} data-extra="">{w.bill.map(([what, sum]) => <p key={what}><span>{what}</span><b>{sum}</b></p>)}</div>
        <span className={s.press} data-on=""><Press to={target} press={press} done={done} says={w.press} /></span>
        <p className={s.web} data-on={done || undefined}>{w.where[0]}<br />{w.where[1]}</p>
      </div>
    </>
  );
}

/** Power Apps: a Saturday of the store on the manager's phone. The boxes come in, a shift is covered and a raincoat comes back. */
export default function Store({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const id = BEATS[beat].id;
  const canvas = useRef(null);
  const targets = [useRef(null), useRef(null), useRef(null)];
  const presses = [usePress(canvas, targets[0], id === 'claims'), usePress(canvas, targets[1], id === 'covers'), usePress(canvas, targets[2], id === 'pays')];
  const boxes = 5 + useCount(6, { running: id === 'scan', done: is('claims'), every: 320 });
  const checks = useCount(3, { running: id === 'checks', done: is('pays'), every: 480 });
  const mine = (i) => ({ target: targets[i], press: presses[i] });
  return (
    <Product name="store" canvas={canvas} className={s.phones}>
      <div className={s.place} data-turn={TURN[beat]}>
        <Phone><Takes w={{ ...w.takes, me: w.me }} count={boxes} short={is('claims')} done={is('covers')} {...mine(0)} /></Phone>
        <Phone><Shift w={{ ...w.shift, me: w.me }} done={is('checks')} {...mine(1)} /></Phone>
        <Phone><Back w={{ ...w.back, me: w.me }} count={checks} done={is('rest')} {...mine(2)} /></Phone>
      </div>
      {presses.map((press, i) => <Pointer key={i} press={press} touch />)}
    </Product>
  );
}
