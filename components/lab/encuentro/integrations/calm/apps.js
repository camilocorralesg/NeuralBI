import { brake, both, button, chip, clamp, comes, cursor, finger, lerp, part, phone, rises, sight, soft, tick, tile, toggle, travels, barcode, goes, link } from '../../paper/parts';
import { circle, frame, group, icon, pane, rect, word } from '../../paper/sheet';
import { fit, wide } from '../../paper/type';
import { APP } from './turn';

/**
 * What is done with each system: an app of its own. In each one somebody does what their work asks for, and saves it: at that second it
 * goes back to the system. `w` and `h` are its size, `t` the second of the turn, and `c` its words: the last two are the ones of its button.
 */
const SIZE = 13;
const LEAST = 12.3;
const { does, comes: COMES, saves: SAVES } = APP;
const scaffold = (list, t, late = 0) => rises(list, (t - late) / 0.32);
/** The button of an app, and how far down it is. */
const save = (x, y, w, h, c, t, seen = 1) => button(x, y, w, h, c.slice(-2), { size: SIZE, done: part(t, SAVES, SAVES + 0.3, (v) => v), press: Math.sin(clamp((t - SAVES + 0.08) / 0.3) * Math.PI), alpha: seen });
/** Somebody's pointer, that goes from one thing to the next, presses at each of `hits` and leaves once it has saved. */
const hand = (t, stops, hits, seen = 0.25) => { const [x, y] = travels(t, stops, 0.75); const hit = hits.find((at) => t >= at && t < at + 0.5); return cursor(x, y, hit === undefined ? 0 : (t - hit) / 0.5, part(t, seen, seen + 0.25) * (1 - part(t, SAVES + 1.2, SAVES + 1.7))); };

/** SAP: the phone of the warehouse reads what there is on a shelf, a box after another. */
function counts({ w, h, t, c }) {
  const pw = clamp(w * 0.37, 146, 190);
  const px = w - pw - 8;
  const sw = px - 16;
  const board = h - 24;
  const each = (sw - 28) / 3;
  const boxes = [0.78, 0.54, 0.66].map((tall, i) => { const high = tall * (board - 22); const bw = each * [0.86, 0.92, 0.8][i]; return [14 + each * i + (each - bw) / 2, board - high, bw, high]; });
  const label = ([x, y, bw, high]) => { const [lw, lh] = [Math.min(bw * 0.66, 58), Math.min(high * 0.42, 34)]; return [x + (bw - lw) / 2, y + high * 0.56 - lh / 2, lw, lh]; };
  const at = boxes.map(label);
  const which = does.reduce((sum, when, i) => sum + (i ? part(t, when - 0.45, when - 0.05, both) : 0), 0);
  const [i, k] = [Math.min(Math.floor(which), 2), which % 1];
  const see = [0, 1, 2, 3].map((n) => lerp(at[i][n], (at[i + 1] ?? at[i])[n], k));
  const reading = does.find((when) => t >= when && t < when + 0.5);
  const line = reading === undefined ? 0 : (t - reading) / 0.5;
  const read = does.map((when) => part(t, when + 0.4, when + 0.75));
  const sees = part(t, 0.3, 0.55) * (1 - part(t, COMES - 0.4, COMES));
  return [
    scaffold([
      tile(0, 0, sw, h, { tone: 'screen' }),
      rect(8, board, sw - 16, 6, 3, 'g3'),
      boxes.map(([x, y, bw, high], n) => { const [lx, ly, lw, lh] = at[n]; return [rect(x, y, bw, high, 6, 'g2'), rect(x + bw / 2 - 6, y, 12, high * 0.24, 1, 'g3'), rect(lx - 5, ly - 4, lw + 10, lh + 8, 4, 'paper'), barcode(lx, ly, lw, lh), read[n] > 0 && frame(lx - 5, ly - 4, lw + 10, lh + 8, 4, 'told', 3, read[n])]; }),
      sees > 0 && group([sight(see[0] - 13, see[1] - 13, see[2] + 26, see[3] + 26, 'ink', 3), line > 0 && rect(see[0] - 8, see[1] + see[3] * Math.sin(line * Math.PI) - 1.5, see[2] + 16, 3, 1.5, 'told')], { alpha: sees }),
    ], t),
    pane(0, 0, w, h, scaffold(phone(px, 2, pw, pw * 2.05, (ww, hh) => {
      const free = h - (pw * 2.05 - hh) + 2 - 12;             // what of the screen is on the drawing
      const bh = 32;
      const step = Math.min((free - bh - 32) / 3, 34);
      return [
        rect(0, 0, ww, hh, 0, 'screen'), word(c[0], 12, 17, SIZE, 'lead'),
        [0, 1, 2].map((n) => { const y = 26 + n * step; const v = read[n]; return [rect(8, y, ww - 16, step - 4, 3, 'card'), v > 0 && rect(8, y, (ww - 16) * both(v), step - 4, 3, 'toldSoft'), icon('box', 22, y + step / 2 - 2, 14, 'ink'), word(c[1 + n], 34, y + step / 2 + 2.6, fit(c[1 + n], SIZE, ww - 66, LEAST), 'ink'), v > 0 && tick(ww - 20, y + step / 2 - 2, 7, v)]; }),
        save(8, free - bh, ww - 16, bh, c, t),
        finger(...travels(t, [[0, ww * 0.8, free + 30], [SAVES - 0.1, ww / 2 + 14, free - bh / 2 + 4]], 1), (t - SAVES) / 0.5, part(t, COMES, COMES + 0.4) * (1 - part(t, SAVES + 0.9, SAVES + 1.3))),
      ];
    }), t, 0.05)),
  ];
}

/** Oracle: what the bank says beside what the books say. What is alike is joined by itself, and what is left, by somebody. */
function matches({ w, h, t, c }) {
  const cw = w * 0.355;
  const top = 25;
  const foot = 40;
  const step = (h - top - foot + 8) / 3;
  const tall = step - 8;
  const y = (i) => top + i * step;
  const right = [1, 0, 2];                              // where in the books each line of the bank is
  const joins = [does[0], does[1], COMES - 0.15];
  const pulls = both((t - 2.75) / 0.8);
  const ways = right.map((to, i) => link([cw, y(i) + tall / 2], [w - cw, y(to) + tall / 2]));
  const [hx, hy] = [lerp(cw, w - cw, pulls), y(2) + tall / 2];
  const line = (x, i, name, has, joined) => [rect(x, y(i), cw, tall, 3, 'screen'), joined > 0 && rect(x, y(i), cw, tall, 3, 'toldSoft', soft(joined)), icon(has, x + 19, y(i) + tall / 2, 16, 'ink'), word(name, x + 35, y(i) + tall / 2 + 4.7, fit(name, SIZE, cw - 60, LEAST), 'ink')];
  const joined = joins.map((when) => part(t, when, when + 0.45));
  const bw = Math.min(w * 0.34, 150);
  return [
    scaffold([
      icon('bank', 9, 9, 15, 'lead'), word(c[0], 22, 13.7, SIZE, 'lead'), icon('book', w - cw + 9, 9, 15, 'lead'), word(c[1], w - cw + 22, 13.7, SIZE, 'lead'),
      [0, 1, 2].map((i) => line(0, i, c[2 + i], 'receipt', joined[i])),
      [0, 1, 2].map((i) => line(w - cw, right[i], c[2 + i], 'receipt', joined[i])),
    ], t),
    [0, 1].map((i) => goes(ways[i], { seen: 0, v: part(t, joins[i] - 0.4, joins[i], both), tone: 'told', width: 2.4 })),
    pulls > 0 && goes(link([cw, y(2) + tall / 2], [hx, hy + 0.01]), { seen: 0, v: 1, tone: 'told', width: 2.4 }),
    joined.map((v, i) => v > 0 && [tick(w / 2, i === 2 ? y(2) + tall / 2 : (y(0) + y(1) + tall) / 2 + (i ? 0 : 0), 9, i === 0 ? 0 : v)]),
    [0, 1, 2].map((i) => [circle(cw, y(i) + tall / 2, 4.5, 'card'), circle(cw, y(i) + tall / 2, 3, joined[i] ? 'ink' : 'g3'), circle(w - cw, y(i) + tall / 2, 4.5, 'card'), circle(w - cw, y(i) + tall / 2, 3, joined[right.indexOf(i)] ? 'ink' : 'g3')]).map((one) => group(one, { alpha: part(t, 0.1, 0.35) })),
    scaffold(save(w - bw, h - 32, bw, 32, c, t), t, 0.05),
    pulls > 0 && t < COMES + 0.1 ? cursor(hx, hy, 0) : hand(t, [[0, cw + 40, h - 10], [2.6, cw, y(2) + tall / 2], [COMES, w - cw, y(2) + tall / 2], [SAVES - 0.15, w - bw * 0.42, h - 13]], [2.6, SAVES], 1.6),
  ];
}

/** Salesforce: a board with a column for each step. Somebody takes an account to the next one. */
function moves({ w, h, t, c }) {
  const gap = 8;
  const cw = (w - gap * 2) / 3;
  const top = 32;
  const step = clamp((h - top - 10) / 3, 36, 48);
  const tall = step - 7;
  const x = (i) => i * (cw + gap);
  const [from, to] = [[x(1) + 7, top + step], [x(2) + 7, top + step]];
  const lifts = part(t, does[0] + 0.15, does[0] + 0.4) * (1 - part(t, does[2] - 0.15, does[2] + 0.1));
  const v = both((t - does[0] - 0.4) / 1.35);
  const [cx, cy] = [lerp(from[0], to[0], v), lerp(from[1], to[1], v) - 12 * Math.sin(v * Math.PI) - 4 * lifts];
  const card = (px, py, name, has, lifted = 0) => group([lifted > 0 && rect(px + 2, py + 5, cw - 18, tall, 3, 'g2', lifted), rect(px, py, cw - 14, tall, 3, 'card'), lifted > 0 && frame(px, py, cw - 14, tall, 3, 'told', 2, lifted), ...(cw < 112 ? [] : [rect(px + 6, py + tall / 2 - 10, 20, 20, 6, 'chip'), icon(has, px + 16, py + tall / 2, 13, 'ink')]), word(name, px + (cw < 112 ? 11 : 33), py + tall / 2 + 4.6, fit(name, SIZE, cw - (cw < 112 ? 28 : 54), LEAST), 'ink')], { ox: px + cw / 2, oy: py + tall / 2, turn: 3.5 * lifted * Math.sin(v * Math.PI) });
  const lands = part(t, does[2], does[2] + 0.4);
  const opens = part(t, does[0] + 0.7, does[0] + 1.1) * (1 - part(t, does[2], does[2] + 0.2));
  return [
    scaffold([0, 1, 2].map((i) => [rect(x(i), 0, cw, h, 4, 'screen'), word(c[i], x(i) + 13, 20.5, fit(c[i], SIZE, cw - 24, LEAST), 'lead')]), t),
    opens > 0 && frame(to[0], to[1], cw - 14, tall, 3, 'g3', 1.6, opens, '4 5'),
    scaffold([card(x(0) + 7, top, c[3], 'store'), card(x(0) + 7, top + step, c[4], 'building'), card(x(1) + 7, top, c[5], 'factory'), card(x(2) + 7, top, c[7], 'umbrella')], t, 0.05),
    scaffold(card(cx, cy, c[6], 'book', lifts), t, 0.05),
    lands > 0 && tick(to[0] + cw - 16, to[1] + 2, 8, lands),
    scaffold(save(x(2) + 7, h - 39, cw - 14, 32, c, t, 1), t, 0.1),
    t < does[2] ? hand(t, [[0, x(1) + cw * 0.9, h - 8], [does[0], from[0] + cw * 0.55, from[1] + tall * 0.6], [does[0] + 0.4, from[0] + cw * 0.55, from[1] + tall * 0.6]], [does[0]]).map((one) => one && (v > 0 ? group([one], { x: cx - from[0], y: cy - from[1] }) : one)) : hand(t, [[0, to[0] + cw * 0.55, to[1] + tall * 0.6], [SAVES - 0.1, to[0] + cw * 0.52, h - 20]], [SAVES]),
  ];
}

/** HubSpot: the week, with what goes out on each day. Somebody takes one to the day on which more people answer. */
function plans({ w, h, t, c }) {
  const top = 27;
  const foot = 40;
  const cw = w / 5;
  const row = (h - top - foot) / 3;
  const x = (i) => i * cw + 3;
  const v = both((t - does[0] - 0.35) / 1.5);
  const lifts = part(t, does[0] + 0.1, does[0] + 0.35) * (1 - part(t, does[2] - 0.2, does[2]));
  const block = (px, r, long, name, has, tone, lifted = 0) => { const [py, tall, bw] = [top + r * row + 3, row - 6, long * cw - 6]; const small = bw < wide(name, SIZE) + 40; return group([lifted > 0 && rect(px + 2, py + 5, bw - 4, tall, 3, 'g2', lifted), rect(px, py, bw, tall, 3, tone), !small && icon(has, px + 17, py + tall / 2, 15, 'ink'), word(name, small ? px + bw / 2 : px + 30, py + tall / 2 + 4.6, fit(name, SIZE, bw - 8, LEAST), 'ink', 1, small ? 'middle' : 'start')], { y: -5 * lifted }); };
  const px = lerp(x(0), x(3), v);
  const best = part(t, does[0] + 0.5, does[0] + 1);
  const lands = part(t, does[2], does[2] + 0.35);
  const bw = Math.min(w * 0.36, 158);
  const at = [px + cw * 0.55, top + row * 0.62];
  return [
    scaffold([
      [0, 1, 2, 3, 4].map((i) => [rect(x(i) - 1, 0, cw - 4, h - foot, 3, 'screen'), i === 3 && best > 0 && rect(x(i) - 1, 0, cw - 4, h - foot, 3, 'toldSoft', best), word(c[i], x(i) + (cw - 6) / 2, 18, SIZE, i === 3 && best > 0.5 ? 'ink' : 'lead', 1, 'middle')]),
      block(x(1), 1, 2, c[6], 'megaphone', 'toldMid'), block(x(3), 2, 2, c[7], 'users', 'g2'),
    ], t),
    scaffold(block(px, 0, 1, c[5], 'mail', 'told', lifts), t, 0.05),
    lands > 0 && tick(x(3) + cw - 9, top + 5, 8, lands),
    scaffold(save(w - bw, h - 32, bw, 32, c, t), t, 0.05),
    t < does[2] ? hand(t, [[0, cw * 1.4, h - 12], [does[0], x(0) + cw * 0.55, at[1]]], [does[0]]).map((one) => one && group([one], { x: px - x(0), y: -5 * lifts })) : hand(t, [[0, ...at], [SAVES - 0.1, w - bw * 0.42, h - 13]], [SAVES]),
  ];
}

/** Azure SQL: the records in a grid. What was empty is chosen from the table it is joined to, and not written by hand. */
function edits({ w, h, t, c }) {
  const top = 38;
  const head = 24;
  const step = (h - top - head) / 3;
  const cols = [13, w * 0.4, w * 0.66];
  const names = [c[4], c[5], c[6]];
  const y = (i) => top + head + i * step;
  const opens = part(t, does[0] + 0.1, does[0] + 0.35, both) * (1 - part(t, does[2] + 0.05, does[2] + 0.25));
  const chosen = part(t, does[2], does[2] + 0.4);
  const [dx, dy, dw] = [cols[2] - 6, y(0) + step - 1, w - cols[2] + 0];
  const each = Math.min((h - dy - 4) / 3, 27);
  const over = lerp(-0.6, 1, part(t, does[1] - 0.4, does[1] + 0.3));
  const bw = Math.min(w * 0.3, 132);
  const saved = part(t, SAVES, SAVES + 0.4);
  return [
    scaffold([
      icon('database', 9, 16, 17, 'ink'), word(c[0], 24, 20.8, SIZE, 'ink', 1, 'start', true),
      rect(0, top, w, h - top, 4, 'screen'),
      [1, 2, 3].map((i) => word(c[i], cols[i - 1], top + 17, SIZE, 'lead')),
      [0, 1, 2].map((i) => [
        rect(8, y(i), w - 16, 1, 0, 'g1'),
        i === 0 && rect(4, y(0) + 2, w - 8, step - 4, 3, 'toldSoft', Math.max(chosen, saved)),
        word(names[i], cols[0], y(i) + step / 2 + 4.7, SIZE, 'ink'), word(c[7 + i], cols[1], y(i) + step / 2 + 4.7, fit(c[7 + i], SIZE, w * 0.24, LEAST), 'ink'),
        i > 0 && chip(cols[2], y(i) + step / 2, c[11], { size: SIZE, tall: 23, tone: 'chip' }),
      ]),
      chosen > 0 ? chip(cols[2], y(0) + step / 2, c[12], { size: SIZE, tall: 23, tone: 'told', k: lerp(0.86, 1, brake(chosen)) }) : [rect(cols[2] - 4, y(0) + 4, w - cols[2] - 6, step - 8, 3, 'card'), frame(cols[2] - 4, y(0) + 4, w - cols[2] - 6, step - 8, 3, t > does[0] ? 'ink' : 'g3', 1.5), word(c[10], cols[2] + 6, y(0) + step / 2 + 4.7, fit(c[10], SIZE, w - cols[2] - 42, LEAST), 'lead'), icon('down', w - 22, y(0) + step / 2, 14, 'ink')],
    ], t),
    opens > 0 && group([rect(dx, dy, dw - 4, each * 3 + 6, 3, 'card'), frame(dx, dy, dw - 4, each * 3 + 6, 3, 'g2', 1.5), rect(dx + 4, dy + 3 + clamp(over, 0, 2) * each, dw - 12, each, 3, 'toldSoft', part(t, does[1] - 0.4, does[1])), [0, 1, 2].map((i) => word(c[11 + i], dx + 13, dy + 3 + each * (i + 0.5) + 4.7, SIZE, 'ink'))], { ox: dx + dw / 2, oy: dy, k: lerp(0.94, 1, opens), alpha: opens }),
    scaffold(save(w - bw, 0, bw, 31, c, t), t, 0.05),
    hand(t, [[0, w * 0.55, h - 14], [does[0], cols[2] + (w - cols[2]) * 0.6, y(0) + step * 0.6], [does[1] + 0.3, dx + dw * 0.5, dy + 3 + each * 1.6], [SAVES - 0.1, w - bw * 0.4, 19]], [does[0], does[2], SAVES]),
  ];
}

/** Fabric: what there is to use, in a catalogue. One is looked at, is said to be good, and is given to who needs it. */
function shares({ w, h, t, c }) {
  const lw = w * 0.33;
  const each = (h - 12) / 4;
  const dx = lw + 8;
  const dw = w - dx;
  const pick = part(t, does[0], does[0] + 0.3, both);
  const row = 3 - 2 * pick;                             // the line of the list that is chosen: from the last one to the second
  const icons = ['receipt', 'users', 'box', 'truck'];
  const seen = part(t, does[0] + 0.1, does[0] + 0.45);
  const [ly, gx] = [Math.max(h * 0.41, 66), (dw - 28) / 2];
  const spots = [0, 1, 2].map((i) => [dx + 14 + 17 + i * (gx - 17), ly]);
  const runs = part(t, does[1] - 0.5, does[1] + 0.6, (v) => v);
  const sure = part(t, does[2], does[2] + 0.3);
  const bw = Math.min(dw * 0.46, 142);
  const by = h - 44;
  const ty = (ly + 18 + by) / 2 + 1;
  const people = [0, 1, 2].map((i) => part(t, SAVES + 0.1 + i * 0.14, SAVES + 0.5 + i * 0.14));
  return [
    scaffold([
      rect(0, 0, lw, h, 4, 'screen'), rect(6, 6 + row * each + 1, lw - 12, each - 2, 3, 'told'),
      [0, 1, 2, 3].map((i) => [lw > 114 && icon(icons[i], 23, 6 + each * (i + 0.5), 16, 'ink'), word(c[i], lw > 114 ? 39 : 14, 6 + each * (i + 0.5) + 4.7, fit(c[i], SIZE, lw - (lw > 114 ? 50 : 24), LEAST), 'ink')]),
      rect(dx, 0, dw, h, 4, 'screen'),
    ], t),
    group([
      word(c[1], dx + 14, 24, SIZE + 1.5, 'ink', 1, 'start', true), sure > 0 && tick(dx + 14 + wide(c[1], SIZE + 1.5) + 15, 19, 8, sure),
      [0, 1].map((i) => goes(link([spots[i][0] + 17, ly], [spots[i + 1][0] - 17, ly]), { v: clamp(runs * 2 - i), runs: clamp(runs * 2 - i), width: 2 })),
      spots.map(([x, y], i) => { const lit = i === 0 ? 1 : soft((runs * 2 - i) * 4 + 0.6); return [rect(x - 17, y - 17, 34, 34, 3, 'card'), rect(x - 17, y - 17, 34, 34, 3, 'told', lit), icon(['database', 'layers', 'gauge'][i], x, y, 18, 'ink')]; }),
      word(c[4], dx + 14, ty + 4.7, SIZE, 'ink'), toggle(dx + dw - 14 - 36, ty, 36, part(t, does[2], does[2] + 0.3, (v) => v)),
      people.map((v, i) => comes([circle(dx + 27 + i * 21, by + 17, 14, 'screen'), circle(dx + 27 + i * 21, by + 17, 12, i ? 'g2' : 'ink'), icon('user', dx + 27 + i * 21, by + 17, 14, i ? 'ink' : 'onInk')], dx + 27 + i * 21, by + 17, i ? people[i - 1] && v : 1, 0.4)),
      save(dx + dw - bw - 12, by + 1, bw, 32, c, t),
    ], { alpha: 0.25 + 0.75 * seen }),
    hand(t, [[0, lw * 0.9, h - 8], [does[0], lw * 0.66, 6 + each * 1.62], [does[2], dx + dw - 26, ty + 5], [SAVES - 0.1, dx + dw - 12 - bw * 0.42, by + 21]], [does[0], does[2], SAVES]),
  ];
}

export const APPS = [counts, matches, moves, plans, edits, shares];
