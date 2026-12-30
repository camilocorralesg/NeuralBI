'use client';

import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BatteryFull, Check, Hand, Signal, Wifi, WifiOff, X } from 'lucide-react';
import k from './kit.module.css';
import { Told } from '../sectors/show/told';

const LOGO = '/NeuralBI/assets/Neuralbi%20logo%20solo.svg';
const on = (value) => (value ? '' : undefined);

/**
 * Walks a product through its beats (`[{ id, ms }]`) while it is `live`, and gives back the index of the beat it is in. CSS does the
 * movement; React only changes the beat. When it is over it says so (`onEnd`) and begins again. A product that is not live rests in its
 * last beat, that is the one where everything has been told.
 */
export function useStory(beats, { live, onEnd }) {
  const last = beats.length - 1;
  const [at, setAt] = useState(live ? 0 : last);
  const end = useRef(onEnd);
  end.current = onEnd;
  const tell = useContext(Told);
  useEffect(() => {
    if (!live) { setAt(last); return undefined; }
    let timer;
    const go = (i) => {
      setAt(i);
      if (!i) tell?.(beats.reduce((all, { ms }) => all + ms, 0));
      timer = setTimeout(() => { if (i === last) end.current?.(); go(i === last ? 0 : i + 1); }, beats[i].ms);
    };
    go(0);
    return () => clearTimeout(timer);
  }, [beats, last, live, tell]);
  return at;
}

/** Counts from 0 to `limit`, one every `every` milliseconds, while `running`; before it, 0; after it (`done`), all of them. */
export function useCount(limit, { running, done, every = 220 }) {
  const [count, setCount] = useState(done ? limit : 0);
  useEffect(() => {
    if (!running) return undefined;
    setCount(0);
    const timer = setInterval(() => setCount((was) => { if (was + 1 >= limit) clearInterval(timer); return Math.min(was + 1, limit); }), every);
    return () => clearInterval(timer);
  }, [running, limit, every]);
  return done ? limit : running ? count : 0;
}

/**
 * The pointer that presses `target` while `when`: it comes in, gets there, goes down and leaves. `root` is the canvas that both are in.
 * Gives back what `Pointer` and `Press` need.
 */
export function usePress(root, target, when) {
  const [state, setState] = useState({ seen: false, down: false, at: [60, 80] });
  useLayoutEffect(() => {
    if (!when) { setState((was) => ({ ...was, seen: false, down: false })); return undefined; }
    const place = (dx = 0, dy = 0) => {
      const [box, to] = [root.current?.getBoundingClientRect(), target.current?.getBoundingClientRect()];
      if (!box?.width || !to) return [60, 80];
      return [((to.left - box.left + to.width * 0.62) / box.width) * 100 + dx, ((to.top - box.top + to.height * 0.6) / box.height) * 100 + dy];
    };
    setState({ seen: false, down: false, at: place(7, 16) });
    const timers = [[60, () => setState({ seen: true, down: false, at: place() })], [900, () => setState((was) => ({ ...was, down: true }))], [1120, () => setState((was) => ({ ...was, down: false }))]].map(([ms, does]) => setTimeout(does, ms));
    return () => timers.forEach(clearTimeout);
  }, [root, target, when]);
  return state;
}

/** The place of a product. */
export const Product = ({ name, canvas, className = '', children }) => <div className={k.product} data-product={name}><div ref={canvas} className={`${k.canvas} ${className}`}>{children}</div></div>;

export const Mark = () => <span className={k.mark}><img src={LOGO} alt="" /></span>;
/** A window: `path` is where it is and its own name; `aside`, what its bar says on the right. */
export function Window({ path: [where, name], aside, className = '', style, children }) {
  return (
    <div className={k.window} style={style}>
      <header className={k.bar}><Mark /><span className={k.path}>{where && <span>{where}</span>}<strong>{name}</strong></span><span className={k.aside}>{aside}</span></header>
      <div className={`${k.body} ${className}`}>{children}</div>
    </div>
  );
}
/** A panel. `extra` says that a narrow place goes without it; `told`, that it is what matters now. */
export function Panel({ title, side, extra, told, flat, area, className = '', style, children }) {
  return (
    <section className={`${k.panel} ${className}`} data-extra={on(extra)} data-told={on(told)} data-flat={on(flat)} data-area={area} style={style}>
      {title && <header><strong>{title}</strong>{side && <span>{side}</span>}</header>}
      {children}
    </section>
  );
}
/** A figure: what it is, how much, and against what. `bars` are its last days, in hundredths, on its right; the last one is today's. */
export const Figure = ({ label, value, was, by, bars }) => (
  <div className={k.figure}>
    <span>{label}</span><strong>{value}</strong>{(by || was) && <em>{by && <b>{by}</b>}{was}</em>}
    {bars && <span className={k.spark}>{bars.map((bar, i) => <i key={i} style={{ height: `${bar}%` }} />)}</span>}
  </div>
);
export const Chip = ({ icon: Icon, tone, children }) => <span className={k.chip} data-tone={tone}>{Icon && <Icon strokeWidth={2.2} />}{children}</span>;
export const Icon = ({ of: Of, tone }) => <span className={k.icon} data-tone={tone}><Of /></span>;
export const Tick = ({ done, wrong, asks }) => <span className={k.tick} data-on={wrong || asks ? 'wrong' : on(done)}>{wrong ? <X /> : asks ? <Hand /> : <Check />}</span>;
export const Rows = ({ className = '', children }) => <ul className={`${k.rows} ${className}`}>{children}</ul>;
/** A row: its icon, what it is and what is said of it, and what is on its right. */
export const Row = ({ icon, tone, title, says, style, children }) => <li className={k.row} style={style}>{icon ? <Icon of={icon} tone={tone} /> : <span />}<div><strong>{title}</strong>{says && <small>{says}</small>}</div>{children ?? <span />}</li>;
export const Track = ({ part }) => <span className={k.track}><span style={{ transform: `scaleX(${part})` }} /></span>;
export const Who = ({ tone, children }) => <span className={k.who} data-tone={tone}>{children}</span>;

/** What is pressed: `says` before and after. `press` is what `usePress` gives back. */
export function Press({ to, press, done, says: [before, after] }) {
  return <span ref={to} className={k.press} data-down={on(press?.down)} data-done={on(done)}>{done && <Check />}{done ? after : before}</span>;
}
export function Pointer({ press, touch }) {
  const { seen, down, at: [x, y] } = press;
  return (
    <span className={k.pointer} data-seen={on(seen)} data-down={on(down)} data-touch={on(touch)} style={{ transform: `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%)` }}>
      {touch ? <span /> : <svg viewBox="0 0 20 22"><path d="M2 1.5 17.5 12l-7.1 1.3-3.7 6.7z" /></svg>}
    </span>
  );
}

/** A phone. Its bar has the signal on one side and the battery on the other, and says no time. */
export function Phone({ offline, className = '', style, children }) {
  const Net = offline ? WifiOff : Wifi;
  return <div className={`${k.phone} ${className}`} style={style} data-device=""><div className={k.status}><span><Signal strokeWidth={2.4} /><Net strokeWidth={2.4} /></span><i /><span><BatteryFull strokeWidth={2.2} /></span></div>{children}</div>;
}
export const Tablet = ({ className = '', style, children }) => <div className={`${k.tablet} ${className}`} style={style} data-device="">{children}</div>;
/** The head of an app: the symbol, where it is, and what goes on its right. */
export const Head = ({ title, says, children }) => <header className={k.head}><Mark /><div><strong>{title}</strong>{says && <small>{says}</small>}</div>{children}</header>;

/** A step of a flow. `state`: wait, run, done, ask (it waits for somebody), stop (something is wrong) or skip. */
export function Node({ icon, title, says, state = 'done', side, area, style, extra }) {
  const tone = state === 'done' ? 'told' : state === 'stop' || state === 'ask' ? 'ink' : 'quiet';
  return (
    <div className={k.node} data-state={state} data-node="" data-extra={on(extra)} data-area={area} style={style}>
      <Icon of={icon} tone={tone} /><div><strong>{title}</strong>{says && <small>{says}</small>}</div>
      <span className={k.state}>{side}{state === 'run' ? <span className={k.spin} /> : <Tick done={state === 'done'} wrong={state === 'stop'} asks={state === 'ask'} />}</span>
    </div>
  );
}
/** The wires of a flow: `[d, on]`, in em of the page, from the corner of the box they are in, that is `w` by `h` em. What has run is in colour. */
export function Wires({ w, h, list }) {
  return (
    <svg className={k.wires} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em`, height: `${h}em` }}>
      {list.map(([d]) => <path key={d} d={d} />)}
      {list.map(([d, lit]) => <path key={`${d}+`} d={d} pathLength="1" data-on={lit ? '1' : '0'} />)}
    </svg>
  );
}

export const Thread = ({ className = '', children }) => <div className={`${k.thread} ${className}`}>{children}</div>;
export const Asks = ({ who, children }) => <div className={k.asks}><small>{who}</small><p>{children}</p></div>;
export const Agent = ({ name, children }) => <div className={k.agent}><header><Mark />{name}</header>{children}</div>;
/** What the agent looks up, one after another: `[what, found]`, and how many of them have been done. */
export const Tools = ({ list, count }) => <ul className={k.tools}>{list.map(([what, found], i) => <li key={what} data-state={i < count ? 'done' : i === count ? 'run' : 'wait'}>{i < count ? <Tick done /> : <span className={k.spin} />}<span>{what}</span><em>{i < count ? found : ''}</em></li>)}</ul>;
/** An answer that lands word by word: `count` of them have. */
export const Answer = ({ text, count }) => <p className={k.answer}>{text.split(' ').map((word, i) => <span key={i} className={k.word} data-on={on(i < count)}>{word} </span>)}</p>;
export const Sources = ({ list }) => <ul className={k.sources}>{list.map((one) => <li key={one}><Chip>{one}</Chip></li>)}</ul>;

/** The place of a chart: its drawing goes from 0 to 100 on both sides and is as big as the panel lets it be; its letters are `Label`. */
export const Plot = ({ className = '', style, children }) => <div className={`${k.plot} ${className}`} style={style}>{children}</div>;
export const Drawing = ({ children }) => <svg viewBox="0 0 100 100" preserveAspectRatio="none">{children}</svg>;
/** Part of a drawing that comes in from its left: from `from` to 100, as far as `shown` says (0 or 1). Its lines keep their width, so they cannot be drawn with dashes. */
export const Comes = ({ shown, from = 0, children }) => <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={k.comes} style={{ '--cut': `${shown ? -4 : 100 - from}%` }}>{children}</svg>;
/** A word on a chart, at hundredths of it. `from`: which side of the word is there (start, middle, end). */
export const Label = ({ x, y, from = 'start', ink, children }) => <span className={k.label} style={{ left: `${x}%`, top: `${y}%`, transform: `translate(${{ start: 0, middle: -50, end: -100 }[from]}%, -50%)`, ...(ink ? { color: 'var(--ink)', fontWeight: 600 } : {}) }}>{children}</span>;

const n = (v) => Math.round(v * 100) / 100;
/** A smooth line through `[x, y]` points. */
export function curve(points) {
  return points.map(([x, y], i) => {
    if (!i) return `M${n(x)} ${n(y)}`;
    const [[ax, ay], [px, py], [zx, zy]] = [points[i - 2] ?? points[0], points[i - 1], points[i + 1] ?? points[i]];
    return `C${n(px + (x - ax) / 6)} ${n(py + (y - ay) / 6)} ${n(x - (zx - px) / 6)} ${n(y - (zy - py) / 6)} ${n(x)} ${n(y)}`;
  }).join('');
}
/** Values as points of a plot: `from` and `to` are the hundredths they go between, and `low` and `high` what its floor and its ceiling are. */
export const along = (values, { from = 0, to = 100, low = 0, high = 1 }) => values.map((value, i) => [from + ((to - from) * i) / (values.length - 1), 100 - ((value - low) / (high - low)) * 100]);

/** A ref to the canvas and to what is pressed in it, and the state of the pointer. */
export function useHand(when) {
  const [canvas, target] = [useRef(null), useRef(null)];
  const press = usePress(canvas, target, when);
  return { canvas, target, press };
}
/** Which words of a list have landed, for `Answer`: all of them when the product rests. */
export const useLands = (text, { running, done }) => useCount(text.split(' ').length, { running, done, every: 55 });
export const useAfter = (beat, beats) => useCallback((id) => beat >= beats.findIndex((one) => one.id === id), [beat, beats]);
