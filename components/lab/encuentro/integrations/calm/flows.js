import { back, both, bubble, busy, button, chip, clamp, comes, cursor, goes, lerp, level, link, part, rises, soft, tick, travels } from '../../paper/parts';
import { circle, drawn, fillPath, frame, group, icon, rect, ring, round, strokePath, word } from '../../paper/sheet';
import { fit, lines, typed, wide } from '../../paper/type';
import { AGENT } from './turn';

/**
 * What each system is asked: an agent that works in its own way, and none goes along the same steps as another. All of them end in what
 * they propose, on the right, that somebody approves: only then does it go back to the system. `c` are its words, and the last two the ones
 * of who approves.
 */
const SIZE = 13;
const LEAST = 12.3;
const { asked, works: [FROM, TO], proposes, comes: COMES, approved } = AGENT;
/** How far the agent is in its work, and the second in which it is `v` of the way through. */
const at = (v) => FROM + (TO - FROM) * v;
/** Where all of them say what they propose, and how much of it is open: until then the agent has all the room for its work. */
const place = (w, h, share = 0.315) => [w * (1 - share), 0, w * share, h];
const opens = (t) => both((t - proposes + 0.35) / 0.55);
const roomOf = (w, box, t) => lerp(w, box[0] - 8, opens(t));
/** What some steps lead to is there from the beginning: a place where it is being thought, that opens. */
const nest = ([x, y, w, h], t) => { const v = opens(t); return [lerp(x + w / 2 - 34, x, v), lerp(y + h / 2 - 21, y, v), lerp(68, w, v), lerp(42, h, v)]; };
function proposal([x, y, w, h], t, c, list, leads = false) {
  const now = leads ? nest([x, y, w, h], t) : [x + w * (1 - opens(t)), y, w * opens(t), h];
  const v = part(t, proposes, proposes + 0.4, (q) => q);
  const [bx, by] = [x + 8, y + h - 40];
  const [px, py] = travels(t, [[0, x + w * 0.2, y + h + 26], [approved - 0.1, x + w * 0.56, by + 21]], 1.1);
  return [
    leads ? rises(rect(...now, 14, 'screen'), (t - 0.08) / 0.32) : rect(...now, 14, 'screen'),
    leads && v <= 0 && busy(x + w / 2, y + h / 2, t, part(t, asked, asked + 0.4) * (1 - opens(t))),
    v > 0 && rises([list(v), button(bx, by, w - 16, 32, c.slice(-2), { size: SIZE, done: part(t, approved, approved + 0.3, (q) => q), press: Math.sin(clamp((t - approved + 0.08) / 0.3) * Math.PI) })], v, 10),
    t > COMES - 0.6 && cursor(px, py, (t - approved) / 0.5, part(t, COMES - 0.5, COMES - 0.1) * (1 - part(t, approved + 1.1, approved + 1.6))),
  ];
}
const said = (text, x, y, room, tone = 'ink') => lines(text, SIZE, room).map((one, i) => word(one, x, y + i * 17, fit(one, SIZE, room, LEAST), tone));

/** SAP: something is about to run out, three suppliers are asked at once, and the best one is kept. */
function compares({ w, h, t, c }) {
  const box = place(w, h);
  const sw = Math.max(w * 0.2, 76);
  const [mx, mw] = [Math.max(w * 0.29, 100), w * 0.33];
  const step = (h + 8) / 3;
  const tall = step - 8;
  const mid = h / 2;
  const kept = part(t, at(0.86), at(1));
  const reach = [0.55, 0.92, 0.7];
  return [
    [0, 1, 2].map((i) => {
      const one = link([sw, mid], [mx, i * step + tall / 2]);
      const two = link([mx + mw, i * step + tall / 2], [nest(box, t)[0], mid]);
      const wins = i === 1;
      const sent = part(t, asked + 0.35 + i * 0.1, asked + 0.95 + i * 0.1, (v) => v);
      return [goes(one, { seen: part(t, 0.1, 0.4), v: both(sent), runs: sent }), goes(two, { seen: part(t, 0.1, 0.4), v: wins ? kept : 0, runs: wins ? part(t, at(0.94), proposes, (v) => v) : -1 })];
    }),
    rises([rect(0, mid - 43, sw, 86, 14, 'screen'), t > asked && frame(0, mid - 43, sw, 86, 14, 'told', 2, 1 - part(t, asked + 1.2, asked + 1.6)), icon('box', sw / 2, mid - 20, 24, 'ink'), said(c[0], sw / 2, mid + 12, sw - 8).map((one) => ({ ...one, 'text-anchor': 'middle' }))], t / 0.32),
    [0, 1, 2].map((i) => {
      const y = i * step;
      const v = part(t, at(0.05 + i * 0.05), at(0.72 + i * 0.05), both);
      const wins = i === 1;
      return rises(group([
        rect(mx, y, mw, tall, 12, 'screen'), wins && kept > 0 && frame(mx, y, mw, tall, 12, 'told', 2.4, kept),
        mw > 116 && icon('truck', mx + 18, y + tall * 0.36, 17, 'ink'), word(c[1 + i], mx + (mw > 116 ? 34 : 11), y + tall * 0.36 + 4.7, fit(c[1 + i], SIZE, mw - (mw > 116 ? 42 : 16), LEAST), 'ink'),
        level(mx + 12, y + tall * 0.7, mw - 24, 7, reach[i] * v, wins || kept <= 0 ? 'told' : 'g3', 'g1'),
        wins && kept > 0 && tick(mx + mw - 7, y + 6, 8.5, kept),
      ], { alpha: wins ? 1 : 1 - 0.5 * kept }), (t - 0.04 * i) / 0.32);
    }),
    proposal(box, t, c, () => [[0, 1, 2].map((i) => { const s = Math.min((box[2] - 32) / 3, 38); return comes([rect(box[0] + 10 + i * (s + 6), 10, s, s, 9, 'told'), icon('box', box[0] + 10 + i * (s + 6) + s / 2, 10 + s / 2, s * 0.56, 'ink')], box[0] + 10 + i * (s + 6) + s / 2, 10 + s / 2, (t - proposes - i * 0.12) / 0.35, 0.5); }), said(c[4], box[0] + 13, Math.min((box[2] - 32) / 3, 38) + 32, box[2] - 22)], true),
  ];
}

/** Oracle: the entries go round and are looked at one by one; the one that does not add up is taken out. */
function reviews({ w, h, t, c }) {
  const box = place(w, h);
  const room = roomOf(w, box, t);
  const [cx, cy, rx, ry] = [room / 2, h / 2 + 3, Math.min(room / 2 - 30, w * 0.36), h / 2 - 30];
  const around = (v) => { const a = v * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; };
  const N = 9;
  const pace = 0.105;
  const odd = 6;                                       // the one that is taken out, when it gets to the glass
  const turn = (t + 0.4) * pace;
  const found = (() => { const phase = odd / N; let when = ((1 - phase) % 1) / pace - 0.4; while (when < at(0.7)) when += 1 / pace; return when > at(1) ? at(0.85) : when; })();
  const off = found + 0.4;
  const paper = (x, y, k, tone, alpha = 1) => group([rect(x - 13, y - 16, 26, 32, 5, tone), rect(x - 7, y - 8, 14, 2.4, 1.2, tone === 'ink' ? 'onInk' : 'ink'), rect(x - 7, y - 2, 14, 2.4, 1.2, tone === 'ink' ? 'onInk' : 'ink'), rect(x - 7, y + 4, 9, 2.4, 1.2, tone === 'ink' ? 'onInk' : 'ink')], { ox: x, oy: y, k, alpha });
  const lens = around(0);
  const ends = [box[0] + 34, 40];
  const seen = part(t, 0.05, 0.35);
  return [
    rises(rect(0, 0, room, h, 14, 'screen'), t / 0.32),
    { ...ring(cx, cy, 1, 'g1', 2), tag: 'path', kind: 'stroke', d: `M${round(cx)} ${round(cy - ry)}A${round(rx)} ${round(ry)} 0 1 1 ${round(cx - 0.1)} ${round(cy - ry)}Z`, 'stroke-width': 12, opacity: round(seen) },
    rises(lines(c[0], SIZE, rx * 1.35).map((one, i, all) => word(one, cx, cy + 5 + (i - (all.length - 1) / 2) * 18, fit(one, SIZE, rx * 1.4, LEAST), 'lead', 1, 'middle')), t / 0.32),
    Array.from({ length: N }, (_, i) => {
      const goal = i === odd ? found : null;
      const v = goal !== null && t > goal ? 0 : ((i / N + turn) % 1);
      const [x, y] = around(goal !== null && t > goal ? 0 : v);
      if (goal !== null && t > off) return null;
      const past = i !== odd && (v < 0.5 && turn > 1 - i / N - 0.001);
      const near = Math.min(v, 1 - v);
      return [paper(x, y, 0.86 + 0.24 * soft(1 - near * 14), i === odd && t > goal ? 'ink' : 'paper', seen), past && tick(x + 11, y - 13, 7, soft(v * 12) * seen)];
    }),
    ring(lens[0], lens[1] + 1, 19, 'ink', 3, seen), strokePath(`M${round(lens[0] + 14.5)} ${round(lens[1] + 15.5)}l9 9`, 'ink', 4.5, seen), circle(lens[0], lens[1] + 1, 17.5, 'told', seen * 0.24 * (0.6 + 0.4 * Math.sin(t * 4))),
    t > off && t < proposes + 0.3 && (() => { const v = both((t - off) / 0.7); const way = link([lens[0], lens[1]], ends, 'h', 0.6); return [drawn(way.d, v, 'g2', 2), paper(...way.at(v), 1, 'ink')]; })(),
    proposal(box, t, c, () => { const fixed = part(t, proposes + 0.6, proposes + 0.95); return [rect(box[0] + 10, 10, 50, 58, 8, 'paper'), [0, 1, 2, 3].map((i) => rect(box[0] + 18, 20 + i * 11, i === 3 ? 20 : 34, 4, 2, i === 2 ? 'ink' : 'g2')), fixed > 0 && [rect(box[0] + 18, 42, 34 * fixed, 4, 2, 'told'), tick(box[0] + 60, 14, 8, fixed)], said(c[1], box[0] + 13, 90, box[2] - 22)]; }),
  ];
}

/** Salesforce: an account comes in and the agent decides what is due: to call it, to write to it or to wait. And it writes. */
function decides({ w, h, t, c }) {
  const box = place(w, h, 0.37);
  const sw = w * 0.165;
  const mid = h / 2;
  const [dx, dr] = [w * 0.255, Math.min(w * 0.042, 21)];
  const [ox, ow] = [w * 0.365, w * 0.215];
  const step = (h + 8) / 3;
  const tall = step - 8;
  const thinks = part(t, asked + 0.8, asked + 1, soft) * (1 - part(t, at(0.42), at(0.5)));
  const chosen = part(t, at(0.48), at(0.62));
  const looks = Math.floor(clamp((t - asked - 0.9) / (at(0.45) - asked - 0.9), 0, 0.999) * 5) % 3;
  const enters = part(t, asked, asked + 0.7, (v) => v);
  const now = nest(box, t + (proposes - at(0.72)));
  const to = link([ox + ow, mid], [now[0], mid]);
  const text = c[4];
  const letters = part(t, at(0.68), proposes + 0.5, (v) => v);
  const rows = lines(text, SIZE, box[2] - 26);
  let rest = Math.round(text.length * letters);
  return [
    goes(link([sw, mid], [dx - dr - 2, mid]), { seen: part(t, 0.1, 0.4), v: both(enters), runs: enters }),
    [0, 1, 2].map((i) => goes(link([dx + dr + 2, mid], [ox, i * step + tall / 2]), { seen: part(t, 0.1, 0.4), v: i === 1 ? chosen : 0, runs: i === 1 ? part(t, at(0.46), at(0.62), (v) => v) : -1 })),
    goes(to, { seen: part(t, 0.1, 0.4), v: part(t, at(0.6), at(0.72)), runs: part(t, at(0.6), at(0.74), (v) => v) }),
    rises([rect(0, mid - 36, sw, 72, 14, 'screen'), icon('building', sw / 2, mid - 11, 22, 'ink'), word(c[0], sw / 2, mid + 21, fit(c[0], SIZE, sw - 6, LEAST), 'ink', 1, 'middle')], t / 0.32),
    group([rect(dx - dr, mid - dr, dr * 2, dr * 2, 7, 'ink'), thinks > 0 && frame(dx - dr - 5, mid - dr - 5, dr * 2 + 10, dr * 2 + 10, 10, 'told', 2, thinks)], { turn: 45 + 90 * part(t, asked + 0.8, at(0.5), both), ox: dx, oy: mid, alpha: part(t, 0.05, 0.35) }),
    icon('split', dx, mid, dr * 1.05, 'onInk', part(t, 0.05, 0.35)),
    [0, 1, 2].map((i) => {
      const y = i * step;
      const lit = i === 1 ? chosen : 0;
      const looked = thinks > 0 && looks === i ? 1 : 0;
      return rises(group([rect(ox, y, ow, tall, 12, 'screen'), lit > 0 && rect(ox, y, ow, tall, 12, 'told', lit), looked > 0 && frame(ox, y, ow, tall, 12, 'told', 2), icon(['phone', 'mail', 'clock'][i], ox + ow / 2, y + tall / 2 - 9, 18, 'ink'), word(c[1 + i], ox + ow / 2, y + tall / 2 + 15, fit(c[1 + i], SIZE, ow - 8, LEAST), 'ink', 1, 'middle')], { alpha: i === 1 ? 1 : 1 - 0.5 * chosen }), (t - 0.04 * i) / 0.32);
    }),
    rises(rect(...now, 14, 'screen'), (t - 0.08) / 0.32), letters <= 0 && busy(box[0] + box[2] / 2, mid, t, part(t, asked, asked + 0.4) * (1 - opens(t + proposes - at(0.72)))),
    t > proposes - 0.35 && proposal(box, t, c, () => []),
    letters > 0 && [rect(box[0] + 8, 8, box[2] - 16, h - 56, 9, 'card', soft(letters * 12)), rows.map((one, i) => { const has = typed(one, Math.max(rest, 0) / one.length); rest -= one.length + 1; return word(has, box[0] + 17, 28 + i * 17.5, SIZE, 'ink'); })],
  ];
}

/** HubSpot: three versions of the same thing go out at once; the ones that are answered less are left, and one is kept. */
function tries({ w, h, t, c }) {
  const box = place(w, h);
  const room = roomOf(w, box, t);
  const cw = (room - 16) / 3;
  const ends = [at(0.62), 99, at(0.88)];
  const pace = [0.52, 1, 0.76];
  const v = part(t, at(0.05), at(1), (q) => q);
  const picture = (i, x, y, pw, ph, tone = 'told') => [
    rect(x, y, pw, ph, 8, i === 1 ? tone : 'g1'),
    i === 0 && [circle(x + pw * 0.5, y + ph * 0.5, Math.min(pw, ph) * 0.26, 'toldMid')],
    i === 1 && [circle(x + pw * 0.72, y + ph * 0.32, Math.min(pw, ph) * 0.13, 'paper'), fillPath(`M${round(x + pw * 0.1)} ${round(y + ph * 0.9)}L${round(x + pw * 0.4)} ${round(y + ph * 0.36)}L${round(x + pw * 0.58)} ${round(y + ph * 0.66)}L${round(x + pw * 0.7)} ${round(y + ph * 0.5)}L${round(x + pw * 0.92)} ${round(y + ph * 0.9)}Z`, 'ink')],
    i === 2 && [0, 1, 2].map((k) => rect(x + pw * (0.2 + k * 0.22), y + ph * (0.62 - k * 0.16), pw * 0.16, ph * (0.2 + k * 0.16), 3, 'toldMid')),
  ];
  const wins = part(t, at(0.92), at(1));
  return [
    [0, 1, 2].map((i) => {
      const x = i * (cw + 8);
      const out = part(t, ends[i], ends[i] + 0.4);
      const run = clamp((pace[i] * v + (i === 2 ? 0.1 : i === 0 ? 0.05 : 0) * Math.sin(v * Math.PI)) * 0.94);
      const stays = Math.min(run, clamp(((ends[i] - at(0.05)) / (at(1) - at(0.05))) * pace[i]));
      return rises(group([
        rect(x, 0, cw, h, 14, 'screen'), i === 1 && wins > 0 && frame(x, 0, cw, h, 14, 'told', 2.6, wins),
        picture(i, x + 9, 32 + Math.max(h - 74 - (cw - 18) * 1.25, 0) / 2, cw - 18, Math.min(h - 74, (cw - 18) * 1.25)), word(c[i], x + 12, 21, SIZE + 1, 'ink', 1, 'start', true),
        i === 1 ? wins > 0 && tick(x + cw - 18, 16.5, 8, wins) : out > 0 && icon('x', x + cw - 18, 16.5, 14, 'lead', out),
        icon('user', x + 17, h - 21, 14, 'lead'), level(x + 29, h - 25, cw - 41, 8, stays, out > 0 ? 'g3' : 'told', 'g1'),
      ], { ox: x + cw / 2, oy: h / 2, k: 1 - 0.05 * out, alpha: 1 - 0.55 * out }), (t - i * 0.05) / 0.32);
    }),
    v > 0 && v < 1 && [0, 1, 2].map((i) => { const x = i * (cw + 8); const alive = t < ends[i]; const q = (t * (0.9 + pace[i]) + i * 0.3) % 1; return alive && comes([circle(x + 17, h - 21 - q * 20, 3, 'told', 1 - q)], x + 17, h - 21, 1); }),
    proposal(box, t, c, () => [picture(1, box[0] + 10, 10, box[2] - 20, clamp(h - 94, 34, (box[2] - 20) * 1.25)), said(c[3], box[0] + 13, clamp(h - 94, 34, (box[2] - 20) * 1.25) + 28, box[2] - 22)]),
  ];
}

/** Azure SQL: a question becomes a query; it goes wrong, the agent reads why, and writes it again. */
function asks({ w, h, t, c }) {
  const box = place(w, h);
  const room = roomOf(w, box, t);
  const top = 38;
  const [first, good, bad] = [c[1], c[2], c[3]];
  const line = 27;
  const CODE = 17;
  const x0 = 16;
  const y0 = top + 32;
  const one = part(t, at(0), at(0.16), (v) => v);
  const wrong = part(t, at(0.17), at(0.32), (v) => v);
  const fails = part(t, at(0.36), at(0.44));
  const back0 = part(t, at(0.56), at(0.64), (v) => v);   // what is wrong is taken away
  const again = part(t, at(0.65), at(0.76), (v) => v);
  const right = part(t, at(0.8), at(0.88));
  const same = [...good].findIndex((letter, i) => letter !== bad[i]);
  const text = again > 0 ? good.slice(0, same) + typed(good.slice(same), again) : back0 > 0 ? bad.slice(0, same) + typed(bad.slice(same), 1 - back0) : typed(bad, wrong);
  const now = t < at(0.17) ? [typed(first, one), y0] : [text, y0 + line];
  const caret = t > at(0) && right <= 0 && Math.sin(t * 9) > -0.3;
  const under = [x0 + wide(bad.slice(0, same - 5 > 0 ? bad.indexOf(' ') + 1 : 0), CODE), wide(bad.slice(bad.indexOf(' ') + 1), CODE)];
  const shake = fails > 0 && fails < 1 ? Math.sin(fails * 28) * 3 * (1 - fails) : 0;
  const note = h - top - 34;
  return [
    bubble(0, 0, room, c[0], { size: SIZE, tone: 'chip', v: part(t, 0.02, 0.32), letters: 1, pad: 12 }),
    rises([
      rect(0, top, room, h - top, 14, 'plate'),
      group([word(typed(first, one), x0, y0, CODE, 'paper'), word(text, x0, y0 + line, CODE, right > 0 ? 'told' : 'paper'), fails > 0 && back0 <= 0 && strokePath(`M${round(under[0])} ${round(y0 + line + 6)}${Array.from({ length: Math.floor(under[1] / 6) }, (_, i) => `q1.5 ${i % 2 ? 3 : -3} 3 0t3 0`).join('')}`, 'told', 1.8)], { x: shake }),
      caret && rect(x0 + 2 + wide(now[0], CODE), now[1] - 15, 2, 20, 1, 'told'),
      fails > 0 && right <= 0 && chip(x0 - 4, top + note + 12, c[4], { tone: 'paper', ink: 'onVolt', size: SIZE, has: 'alert', tall: 26, k: lerp(0.9, 1, back(fails)), alpha: soft(fails * 2) * (1 - part(t, at(0.74), at(0.8))) }),
      right > 0 && chip(x0 - 4, top + note + 12, c[5], { tone: 'told', size: SIZE, has: 'tick', tall: 26, k: lerp(0.9, 1, back(right)), alpha: soft(right * 2) }),
    ], (t - 0.05) / 0.32),
    proposal(box, t, c, () => { const step = Math.min((h - 48) / 3, 34); return [0, 1, 2].map((i) => rises([rect(box[0] + 8, 8 + i * step, box[2] - 16, step - 4, 8, 'card'), icon(['store', 'building', 'factory'][i], box[0] + 22, 6 + (i + 0.5) * step, 15, 'ink'), word(c[6 + i], box[0] + 36, 6 + (i + 0.5) * step + 4.7, fit(c[6 + i], SIZE, box[2] - 50, LEAST), 'ink')], (t - proposes - i * 0.12) / 0.3)); }),
  ];
}

/** Fabric: one agent takes a question to three that know of one thing each, and puts together what they bring. */
function gathers({ w, h, t, c }) {
  const box = place(w, h, 0.34);
  const room = roomOf(w, box, t);
  const [cx, cy] = [room * 0.5, h / 2];
  const [rx, ry] = [Math.min(room / 2 - 45, w * 0.36), h / 2 - 27];
  const spots = [[cx - rx, cy - ry * 0.98], [cx + rx, cy - ry * 0.98], [cx, cy + ry]].map(([x, y], i) => (i === 2 ? [x, y] : [x, y + 2]));
  const tight = w < 345;                               // no room for a name beside another
  const icons = ['funnel', 'scale', 'truck'];
  const turns = [at(0.05), at(0.32), at(0.6)];
  const long = 0.5;
  const core = 26;
  const got = turns.map((when) => part(t, when + long * 2, when + long * 2 + 0.35));
  const working = t > asked && t < proposes;
  return [
    rises([rect(0, 0, room, h, 14, 'screen')], t / 0.32),
    spots.map(([x, y], i) => {
      const off = Math.hypot(x - cx, y - cy);
      const a = [cx + ((x - cx) / off) * (core + 3), cy + ((y - cy) / off) * (core + 3)];
      const b = [x - ((x - cx) / off) * 22, y - ((y - cy) / off) * 22];
      const d = `M${round(a[0])} ${round(a[1])}L${round(b[0])} ${round(b[1])}`;
      const v = (t - turns[i]) / long;
      const there = clamp(v);
      const home = clamp(v - 1.25);
      const p = home > 0 ? 1 - both(home) : both(there);
      const busyNow = v > 0.8 && v < 1.5;
      return [
        drawn(d, part(t, 0.1, 0.4), 'g2', 2), got[i] > 0 && drawn(d, 1, 'told', 2.4, got[i]),
        v > 0 && home < 1 && circle(lerp(a[0], b[0], p), lerp(a[1], b[1], p), home > 0 ? 6 : 4, home > 0 ? 'told' : 'ink'),
        comes([circle(x, y, 19, 'card'), (busyNow || got[i] > 0) && circle(x, y, 19, 'told', busyNow ? 0.5 + 0.5 * Math.sin(t * 14) : 1), icon(icons[i], x, y, 18, 'ink')], x, y, (t - 0.05 - i * 0.05) / 0.3),
        word(c[1 + i], i === 2 ? x + 26 : tight ? x : i ? x - 26 : x + 26, i === 2 || !tight ? y + 4.7 : y + 34, fit(c[1 + i], SIZE, room * 0.3, LEAST), 'ink', part(t, 0.1, 0.35), i === 2 ? 'start' : tight ? 'middle' : i ? 'end' : 'start'),
      ];
    }),
    comes([
      circle(cx, cy, core, 'ink'), [0, 1, 2].map((i) => got[i] > 0 && { ...strokePath(arcOf(cx, cy, core + 6, i / 3, i / 3 + 0.31 * got[i]), 'told', 4) }),
      working && ring(cx, cy, core + 6 + ((t * 16) % 16), 'g3', 1.5, 1 - ((t * 16) % 16) / 16), icon('layers', cx, cy, 24, 'onInk'),
    ], cx, cy, t / 0.3),
    proposal(box, t, c, () => { const step = Math.min((h - 48 - 22) / 3, 26); return [said(c[0], box[0] + 12, 22, box[2] - 20).slice(0, h > 200 ? 3 : 2), [0, 1, 2].map((i) => { const y = h - 48 - (3 - i) * step; const v = (t - proposes - 0.1 - i * 0.15) / 0.35; return rises([icon(icons[i], box[0] + 20, y + step / 2, 15, 'ink'), level(box[0] + 33, y + step / 2 - 4, box[2] - 46, 8, [0.42, 0.86, 0.3][i] * back(v), i === 1 ? 'ink' : 'told', 'g1')], v); })]; }),
  ];
}
const arcOf = (cx, cy, r, from, to) => { const [a, b] = [from, to].map((v) => v * Math.PI * 2 - Math.PI / 2); return `M${round(cx + Math.cos(a) * r)} ${round(cy + Math.sin(a) * r)}A${round(r)} ${round(r)} 0 ${to - from > 0.5 ? 1 : 0} 1 ${round(cx + Math.cos(b) * r)} ${round(cy + Math.sin(b) * r)}`; };

export const FLOWS = [compares, reviews, decides, tries, asks, gathers];
