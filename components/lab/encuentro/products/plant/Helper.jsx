import React, { useId } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { Agent, Answer, Chip, Panel, Pointer, Press, Product, Sources, Thread, Tick, Tools, useAfter, useCount, useHand, useLands, useStory, Window } from '../kit';
import s from './Helper.module.css';

const BEATS = [{ id: 'speaks', ms: 2000 }, { id: 'looks', ms: 2400 }, { id: 'answers', ms: 3400 }, { id: 'asks', ms: 2300 }, { id: 'solves', ms: 2000 }, { id: 'rest', ms: 2700 }];
const VOICE = [30, 62, 88, 54, 36, 72, 96, 60, 28, 44, 80, 58, 24, 18, 50, 84, 66, 40, 92, 70, 34, 22, 58, 78, 46, 90, 64, 30, 52, 86, 48, 26, 68, 42, 20, 32];
/** Where the name of each part goes on the drawing, in its units, and from where to where goes the line that takes it there. */
const NAMES = [[56, 12, 'M56 22V36'], [136, 150, 'M136 140V108'], [210, 150, 'M210 140V126'], [255, 12, 'M255 22V42'], [297, 150, 'M297 140V118'], [366, 150, 'M366 140V130']];

/** The pump cut in half and taken apart along its shaft: what is cut is hatched. 440 by 162, and its axis is at 84. */
function Drawing({ found }) {
  const cut = useId();
  const hatch = `url(#${cut})`;
  const both = (d) => <><path d={d} fill={hatch} /><path d={d} fill={hatch} transform="matrix(1 0 0 -1 0 168)" /></>;
  return (
    <svg viewBox="0 0 440 162" className={s.drawing} data-found={found || undefined}>
      <pattern id={cut} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path className={s.paper} d="M0 0H5V5H0z" /><path className={s.hatch} d="M0 0V5" /></pattern>
      <g className={s.lines}>
        <path d="M20 50H92a7 7 0 0 1 7 7V111a7 7 0 0 1-7 7H20a7 7 0 0 1-7-7V57a7 7 0 0 1 7-7zM40 36H72a2 2 0 0 1 2 2V50H38V38a2 2 0 0 1 2-2zM22 118H38V126H18V122zM74 118H90L94 122V126H74zM99 76H120V92H99zM7 66H13V102H7a3 3 0 0 1-3-3V69a3 3 0 0 1 3-3z" />
        <path className={s.thin} d="M24 61H88M24 69H88M24 77H88M24 91H88M24 99H88M24 107H88M104 81H116V87H104zM46 43H66" />
        <path d="M180 78H222V75H318V78H352V90H318V93H222V90H180zM184 81H198V87H184z" />
        {both('M128 60H141V76H128zM153 60H166V76H153z')}{both('M122 70H128V76H122zM166 70H172V76H166z')}<path className={s.rubber} d="M142.5 63H151.5V105H142.5z" />
        {both('M200 44H211V56H222V74H211V68H200z')}<path className={s.thin} d="M196 50H216M196 118H216" />
        {both('M294 50H300V60H304V74H290V68H294z')}
        {both('M330 54a14 14 0 0 1 14-14H354V48H347a8 8 0 0 0-8 8V70H330zM380 48V40H390a14 14 0 0 1 14 14V68H424V74H396V57a9 9 0 0 0-9-9z')}
        <path fill={hatch} d="M347 120H387a9 9 0 0 0 9-9V94H424V100H404V114a14 14 0 0 1-14 14H344a14 14 0 0 1-14-14V98H339V112a8 8 0 0 0 8 8z" />
        <path fill={hatch} d="M354 48V14H348V7H386V14H380V48H374V14H360V48z" /><path className={s.bore} d="M360 7H374V48H360z" />
        <path d="M424 60H432V108H424z" /><path d="M352 77H384V91H352zM356 77L360 56H376L382 62 372 77zM356 91L360 112H376L382 106 372 91z" />
      </g>
      <g className={s.bearing}>{[0, 1].map((side) => <g key={side} transform={side ? 'matrix(1 0 0 -1 0 168)' : undefined}><path d="M238 42H272V51H238zM238 65H272V74H238z" /><circle cx="255" cy="58" r="8.4" /></g>)}</g>
      <path className={s.axis} d="M0 84H440" />
      {NAMES.map(([, , line], i) => <path key={line} className={s.lead} data-own={(i === 3 && found) || undefined} d={line} />)}
    </svg>
  );
}

/** Copilot Studio: a technician asks out loud. The agent looks in the manual, the drawing and what was done before, answers, and does not go on until the lock is on. */
export default function Helper({ live, words: w, onEnd }) {
  const beat = useStory(BEATS, { live, onEnd });
  const is = useAfter(beat, BEATS);
  const at = BEATS[beat].id;
  const { canvas, target, press } = useHand(at === 'asks');
  const looked = useCount(3, { running: at === 'looks', done: is('answers'), every: 720 });
  const lands = useLands(w.answer, { running: at === 'answers', done: is('asks') });
  const [answers, waits, solved] = [is('answers'), is('asks'), is('solves')];
  const done = solved ? 1 : 0;
  return (
    <Product name="helper" canvas={canvas}>
      <Window path={w.path} aside={<Chip icon={Mic}><span className={s.wide}>{w.hands}</span></Chip>} className={s.body}>
        <div data-area="talk" className={s.talk} data-answers={answers || undefined}>
          <Thread className={s.thread}>
            <div className={s.asks}>
              <small>{w.who}</small>
              <span className={s.voice} data-on={(live && at === 'speaks') || undefined}>{VOICE.map((tall, i) => <i key={i} style={{ height: `${tall}%`, '--i': i % 7 }} />)}</span>
              <p>{w.question}</p>
            </div>
            <Agent name={w.name}>
              <Tools list={w.looks} count={is('looks') ? looked : -1} />
              <div className={s.answer} data-on={answers || undefined}>
                <Answer text={w.answer} count={lands} /><Sources list={w.sources} />
                <p className={s.aloud} data-on={waits || undefined}><Volume2 /><span>{VOICE.slice(4, 22).map((tall, i) => <i key={i} style={{ height: `${tall}%` }} />)}</span>{w.aloud}</p>
              </div>
            </Agent>
          </Thread>
          <div className={s.ask} data-on={waits || undefined}><p key={solved ? 2 : waits ? 1 : 0}>{!waits && <Mic />}{w.ask[solved ? 2 : waits ? 1 : 0]}</p>{waits && <Press to={target} press={press} done={solved} says={w.press} />}</div>
        </div>
        <Panel area="drawing" title={w.drawing[0]} side={w.drawing[1]} className={s.sheet}>
          <div className={s.plan}>
            <Drawing found={looked > 1} />
            {w.names.map((name, i) => <span key={name} className={s.name} data-low={NAMES[i][1] > 84 || undefined} data-back={i === 3 || undefined} data-own={(i === 3 && looked > 1) || undefined} style={{ left: `${NAMES[i][0] / 4.4}%`, top: `${NAMES[i][1] / 1.62}%` }}><b>{i + 1}</b><em>{name}</em></span>)}
          </div>
        </Panel>
        <Panel area="steps" title={w.manual[0]} side={w.manual[1]} extra className={s.quiet} style={{ '--on': looked > 0 ? 1 : 0.5 }}>
          <ol className={s.steps}>{w.steps.map((step, i) => <li key={step} data-now={(waits && i === done) || undefined}>{i < done ? <Tick done /> : <b>{i + 1}</b>}<span>{step}</span></li>)}</ol>
        </Panel>
        <Panel area="past" title={w.past} extra className={s.quiet} style={{ '--on': looked > 2 ? 1 : 0.5 }}>
          <ol className={s.past}>{w.jobs.map(([when, what, note], i) => <li key={when} data-own={(!i && looked > 2) || undefined}><small>{when}</small><strong>{what}</strong><span>{note}</span></li>)}</ol>
        </Panel>
      </Window>
      <Pointer press={press} />
    </Product>
  );
}
