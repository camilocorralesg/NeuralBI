import React, { useId } from 'react';
import { ArrowUpFromLine, CircleDashed, PackageCheck, Ruler, Scale } from 'lucide-react';
import { Chip, Head, Panel, Phone, Pointer, Press, Product, Row, Rows, Tablet, Tick, useAfter, useCount, useHand, useStory } from '../kit';
import { Preform, Pump, Sample } from './Drawings';
import s from './Inspect.module.css';

const BEATS = [{ id: 'look', ms: 1900 }, { id: 'measures', ms: 2100 }, { id: 'finds', ms: 2400 }, { id: 'asks', ms: 2400 }, { id: 'sends', ms: 2700 }, { id: 'rest', ms: 2500 }];
const ICONS = [Ruler, ArrowUpFromLine, Scale, CircleDashed];
/** The mould has 32 places, and the plastic gets to its corners last. */
const PLACES = Array.from({ length: 32 }, (_, i) => [10 + (i % 8) * 16 + (i % 8 > 3 ? 8 : 0), 7 + Math.floor(i / 8) * 13]);

/** What the camera sees: the piece, how much it measures and, under the glass, its thread. All of it is in tenths of em of its box. */
function Camera({ w, measured, found }) {
  const glass = useId();
  return (
    <div className={s.view} data-found={found || undefined}>
      <svg viewBox="0 0 290 272" preserveAspectRatio="xMinYMin slice">
        <path className={s.corners} d="M4 24V8a4 4 0 0 1 4-4H24M266 4H282a4 4 0 0 1 4 4V24M286 248V264a4 4 0 0 1-4 4H266M24 268H8a4 4 0 0 1-4-4V248" />
        <g transform="translate(108 36)"><Preform short /></g>
        <path className={s.size} data-on={measured > 0 || undefined} d="M81 20H135M81 16V24M135 16V24" /><path className={s.size} data-long="" data-on={measured > 1 || undefined} d="M57 36V257M53 36H61M53 257H61" />
        <clipPath id={glass}><circle cx="221" cy="97" r="62" /></clipPath>
        <circle className={s.lens} cx="221" cy="97" r="62" /><g clipPath={`url(#${glass})`}><g transform="translate(170 57) scale(2.9)"><Preform short /></g></g>
        <path className={s.reach} d="M142 52L163 75" /><circle className={s.reach} cx="126" cy="46" r="17" /><circle className={s.reach} cx="221" cy="97" r="62" />
      </svg>
      <span className={s.measure} data-on={measured > 0 || undefined}>{w.checks[0][2]}</span>
      <span className={s.measure} data-on={measured > 1 || undefined} data-long="">{w.checks[1][2]}</span>
      <div className={s.finding}><Chip tone={found ? 'ink' : 'card'}>{w.finding[found ? 1 : 0]}</Chip><small>{found ? w.finding[2] : ''}</small></div>
    </div>
  );
}

/** Power Apps: a tablet looks at a preform, measures it and finds that its thread is short; the batch is set aside, and the technician gets the photo in the order. */
export default function Inspect({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const measured = useCount(3, { running: at === 'measures', done: is('finds'), every: 520 });
  const [found, sent] = [is('finds'), is('sends')];
  return (
    <Product name="inspect" canvas={canvas} className={s.canvas}>
      <Tablet className={s.tablet}>
        <Head title={w.title} says={w.says}><Chip tone={sent ? 'told' : found ? 'ink' : undefined}>{w.states[sent ? 2 : found ? 1 : 0]}</Chip></Head>
        <div className={s.app}>
          <Panel area="camera" className={s.camera}><Camera w={w} measured={measured} found={found} /><i className={s.beam} data-on={(live && at === 'look') || undefined} /></Panel>
          <Panel area="checks" title={w.list} side={w.sample} className={s.checks}>
            <Rows>
              {w.checks.map(([name, range, value], i) => {
                const [known, wrong] = [i < 3 ? measured > i : found, i === 3];
                return (
                  <Row key={name} icon={ICONS[i]} tone={known && wrong ? 'ink' : undefined} title={name} says={range}>
                    <span className={s.value}><b>{known ? value : ''}</b><Tick done={known && !wrong} wrong={known && wrong} /></span>
                  </Row>
                );
              })}
            </Rows>
          </Panel>
          <Panel area="mould" title={w.mould} extra className={s.mould}>
            <svg viewBox="0 0 140 53"><path d="M10 26.5H130M10 7V46M26 7V46M42 7V46M58 7V46M82 7V46M98 7V46M114 7V46M130 7V46" />{PLACES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.6" data-own={(i === 31 && found) || undefined} />)}<rect x="66" y="22.5" width="8" height="8" rx="2" /></svg>
            <p><strong>{w.place[0]}</strong><small>{w.place[1]}</small></p>
          </Panel>
          <Panel area="samples" title={w.samples} side={w.batch} extra>
            <ol className={s.samples}>
              {[1, 2, 3, 4, 5].map((one) => (
                <li key={one} data-now={one === 3 || undefined}><svg viewBox="0 0 26 58" className={s.small} data-own={(one === 3 && found) || undefined}><Sample short={one === 3} /></svg><Tick done={one < 3} wrong={one === 3 && found} /></li>
              ))}
            </ol>
          </Panel>
          <div data-area="ask" className={s.ask} data-on={found || undefined}><p key={sent ? 2 : found ? 1 : 0}>{w.ask[sent ? 2 : found ? 1 : 0]}</p><Press to={target} press={press} done={sent} says={w.press} /></div>
        </div>
      </Tablet>
      <Phone className={s.phone}>
        <Head title={w.mine} says={w.who} />
        <div className={s.order}>
          <Panel title={w.order} className={s.job}>
            <span className={s.when}><Chip tone="ink">{w.when}</Chip></span>
            <svg viewBox="0 0 160 76"><Pump /></svg>
            <p><strong>{w.job[0]}</strong><small>{w.job[1]}</small></p>
          </Panel>
          <Rows className={s.parts}>{w.parts.map(([part, where]) => <Row key={part} icon={PackageCheck} tone="quiet" title={part} says={where}><Tick done /></Row>)}</Rows>
          <div className={s.photo} data-on={sent || undefined}>
            <svg viewBox="-38 -8 76 76">{sent && <Preform short />}</svg>
            <p><strong>{w.photo[sent ? 1 : 0]}</strong><small>{w.photo[sent ? 2 : 3]}</small></p>
          </div>
        </div>
      </Phone>
      <Pointer press={press} touch />
    </Product>
  );
}
