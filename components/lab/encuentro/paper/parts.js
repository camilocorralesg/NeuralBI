import { back, both, clamp, lerp, part, soft } from '../services/fields/scenes/move';
import { circle, drawn, fillPath, flat, frame, group, icon, logo, mark, pane, rect, ring, round, strokePath, word } from './sheet';
import { fit, lines, wide } from './type';

/**
 * The parts that the products of the site are made of: cards, chips, buttons, devices and the steps of a flow. Each one gives back a list.
 * What is measured by `v` or `k` goes from 0 to 1: how much of it there is, or how much of it has happened.
 */

/** How a thing comes: it grows a little past its size as it is seen. */
export const comes = (list, cx, cy, v, from = 0.9) => group(list, { ox: cx, oy: cy, k: lerp(from, 1, back(v, 1.3)), alpha: clamp(v * 2.4) });
/** The same, from a little below and with no growing: what has words in it. */
export const rises = (list, v, by = 8) => group(list, { y: (1 - both(v)) * by, alpha: soft(v * 1.4) });

/** A card, with its name if it has one. */
export function tile(x, y, w, h, { title, tone = 'card', r = 14, size = 13, alpha = 1, edge } = {}) {
  return [rect(x, y, w, h, r, tone, alpha), edge && frame(x, y, w, h, r, edge, 1.5, alpha), title && word(title, x + 14, y + 12 + size * 0.72, fit(title, size, w - 28), 'lead', alpha)];
}

/** What is written on ink, on Volt or on the colour that is told. */
const ON = { ink: 'onInk', volt: 'onVolt', told: 'onTold' };
const on = (tone) => ON[tone] ?? 'ink';

export const chipWide = (text, size = 12, has = false, pad = 10) => wide(text, size) + pad * 2 + (has ? size * 1.5 : 0);
/** A short word in a pill. `x` is its left side, its middle (`anchor: 'middle'`) or its right one (`'end'`), and `y` its middle. */
export function chip(x, y, text, { tone = 'chip', size = 12, has, anchor = 'start', alpha = 1, k = 1, tall = size * 2, pad = 10, ink } = {}) {
  const w = chipWide(text, size, Boolean(has), pad);
  const left = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  const from = left + pad + (has ? size * 1.5 : 0);
  const list = [
    rect(left, y - tall / 2, w, tall, tall / 2, tone),
    has === 'tick' ? mark('tick', left + pad + size * 0.5, y, size / 13, on(tone)) : has && icon(has, left + pad + size * 0.5, y, size * 1.2, on(tone)),
    word(text, from, y + size * 0.36, size, ink ?? on(tone)),
  ];
  return group(list, { ox: left + w / 2, oy: y, k, alpha });
}

/** A button that somebody presses. It is ink, and Volt once it is `done`; `press` is how far down it is. */
export function button(x, y, w, h, [before, after], { done = 0, press = 0, alpha = 1, size = 13 } = {}) {
  const [cx, cy] = [x + w / 2, y + h / 2];
  const text = done > 0.5 && after ? after : before;
  const fits = fit(text, size, w - 40);
  // Where there is no room for both, the word is what matters.
  const has = done > 0.5 && wide(text, fits) + fits * 1.35 < w - 12;
  const long = wide(text, fits) + (has ? fits * 1.35 : 0);
  return group([
    done < 1 && rect(x, y, w, h, h / 2, 'ink'),
    done > 0 && rect(cx - (w / 2) * both(done), y, w * both(done), h, h / 2, 'volt', soft(done * 3)),
    has && mark('tick', cx - long / 2 + fits * 0.4, cy, (fits / 13) * back((done - 0.5) * 2), 'onVolt'),
    word(text, cx - long / 2 + (has ? fits * 1.35 : 0), cy + fits * 0.36, fits, done > 0.5 ? 'onVolt' : 'onInk'),
  ], { ox: cx, oy: cy, k: 1 - press * 0.05, alpha });
}

/** Somebody's pointer: `press` rings once. */
export const cursor = (x, y, press = 0, alpha = 1) => [press > 0 && press < 1 && ring(x + 2, y + 2, 6 + press * 16, 'ink', 2, alpha * (1 - press)), mark('arrow', x, y, 1.12 - 0.14 * Math.sin(clamp(press * 3) * Math.PI), 'pointer', alpha)];
/** Somebody's finger. */
export const finger = (x, y, press = 0, alpha = 1) => [circle(x, y, 15 - 3 * Math.sin(clamp(press * 3) * Math.PI), 'touch', alpha), { ...circle(x, y, 14.2 - 3 * Math.sin(clamp(press * 3) * Math.PI), 'paper', alpha), kind: 'edge', 'stroke-width': 1.6 }, press > 0 && press < 1 && ring(x, y, 14 + press * 16, 'ink', 2, alpha * (1 - press))];
/** Where a pointer is at `t`, that goes from one place to the next: `[when it gets there, x, y]`. */
export function travels(t, stops, long = 0.8) {
  let [x, y] = stops[0].slice(1);
  stops.slice(1).forEach(([at, toX, toY]) => { const v = both((t - at + long) / long); [x, y] = [lerp(x, toX, v), lerp(y, toY, v) - Math.sin(v * Math.PI) * Math.min(Math.hypot(toX - x, toY - y) * 0.06, 10)]; });
  return [x, y];
}

/** A tick on its disc. */
export const tick = (x, y, r, v = 1, tone = 'told') => group([circle(x, y, r, tone), mark('tick', x, y, r / 9.5, on(tone))], { ox: x, oy: y, k: back(v, 1.8), alpha: clamp(v * 3) });
/** Something that is being done: three points that take turns. */
export const busy = (x, y, t, alpha = 1, tone = 'g3') => [0, 1, 2].map((i) => circle(x + i * 7 - 7, y, 1.7 + 1.1 * Math.max(Math.sin(t * 7 - i * 0.9), 0), tone, alpha));
/** How much there is of something. */
export const level = (x, y, w, h, v, tone = 'told', ground = 'g1') => [rect(x, y, w, h, h / 2, ground), rect(x, y, Math.max(w * clamp(v), v > 0 ? h : 0), h, h / 2, tone)];
/** A line of words that nobody has to read. */
export const says = (x, y, w, tone = 'g2', tall = 6, alpha = 1) => rect(x, y - tall / 2, w, tall, tall / 2, tone, alpha);
/** An icon on its own little ground. */
export const badge = (name, x, y, size, { tone = 'chip', ink, alpha = 1, k = 1 } = {}) => group([rect(x - size / 2, y - size / 2, size, size, size * 0.3, tone), icon(name, x, y, size * 0.58, ink ?? on(tone))], { ox: x, oy: y, k, alpha });
/** The logo of a system or a product on its own little ground. */
export const brand = (href, x, y, size, { tone = 'paper', alpha = 1, k = 1, edge } = {}) => group([rect(x - size / 2, y - size / 2, size, size, size * 0.29, tone), edge && frame(x - size / 2, y - size / 2, size, size, size * 0.29, edge, 1.5), logo(href, x, y, size * 0.62)], { ox: x, oy: y, k, alpha });
export const person = (x, y, r, letters, { tone = 'ink', alpha = 1, k = 1 } = {}) => group([circle(x, y, r, tone), word(letters, x, y + r * 0.3, r * 0.82, on(tone), 1, 'middle')], { ox: x, oy: y, k, alpha });
/** Something that is on or off. */
export const toggle = (x, y, w, v) => { const h = w * 0.58; return [rect(x, y - h / 2, w, h, h / 2, 'g2'), rect(x, y - h / 2, w, h, h / 2, 'told', soft(v)), circle(lerp(x + h / 2, x + w - h / 2, both(v)), y, h * 0.36, 'paper')]; };
/** A place where something is written: its name over it, and the letters as they come (`v`). `on` is that somebody is there. */
export function field(x, y, w, h, label, value, { v = 1, active = 0, t = 0, size = 13, done = 0, tone = 'card' } = {}) {
  const shown = value.slice(0, Math.round(value.length * clamp(v)));
  const top = label ? size * 1.45 : 0;
  return [
    label && word(label, x, y + size * 0.86, size * 0.92, 'lead'),
    rect(x, y + top, w, h - top, 9, tone),
    active > 0 && frame(x, y + top, w, h - top, 9, 'ink', 1.5, active),
    word(shown, x + 11, y + top + (h - top) / 2 + size * 0.36, size, 'ink'),
    active > 0.5 && v < 1 && rect(x + 12 + wide(shown, size), y + top + (h - top) / 2 - size * 0.62, 1.6, size * 1.24, 1, 'ink', Math.sin(t * 9) > -0.2 ? 1 : 0),
    done > 0 && mark('tick', x + w - 15, y + top + (h - top) / 2, back(done) * 0.86, 'ink'),
  ];
}
/** What somebody says, on the right, or what is answered, on the left. */
export function bubble(x, y, room, text, { size = 13, mine = false, tone = mine ? 'ink' : 'chip', v = 1, pad = 12, letters = 1 } = {}) {
  const all = lines(text, size, room - pad * 2);
  const w = Math.max(...all.map((one) => wide(one, size))) + pad * 2;
  const h = all.length * size * 1.34 + pad * 1.35;
  const left = mine ? x + room - w : x;
  let rest = Math.round(text.length * clamp(letters));
  return Object.assign([group([
    rect(left, y, w, h, Math.min(h / 2, 15), tone),
    all.map((one, i) => { const has = one.slice(0, Math.max(rest, 0)); rest -= one.length + 1; return word(has, left + pad, y + pad * 0.68 + size * 0.98 + i * size * 1.34, size, on(tone)); }),
  ], { ox: mine ? left + w : left, oy: y + h, k: lerp(0.8, 1, back(v, 1.1)), alpha: clamp(v * 2.4) })], { w, h, x: left });
}

/** A line from one place to another, that leaves and gets there level (`h`) or upright (`v`): its path, and where one is along it. */
export function link([x0, y0], [x1, y1], way = 'h', bend = 0.5) {
  const [dx, dy] = way === 'h' ? [(x1 - x0) * bend, 0] : [0, (y1 - y0) * bend];
  const [p, q] = [[x0 + dx, y0 + dy], [x1 - dx, y1 - dy]];
  return {
    d: `M${round(x0)} ${round(y0)} C${round(p[0])} ${round(p[1])} ${round(q[0])} ${round(q[1])} ${round(x1)} ${round(y1)}`,
    at: (v) => { const [a, b] = [1 - v, v]; return [0, 1].map((c) => a ** 3 * [x0, y0][c] + 3 * a * a * b * p[c] + 3 * a * b * b * q[c] + b ** 3 * [x1, y1][c]); },
  };
}
/** That line drawn: what is there, how much of it has been gone along (`v`), and what goes along it now (`runs`, from 0 to 1). */
export const goes = (one, { seen = 1, v = 0, runs = -1, tone = 'told', width = 2 } = {}) => [drawn(one.d, seen, 'g2', width), v > 0 && drawn(one.d, v, tone, width + 0.4), runs > 0 && runs < 1 && circle(...one.at(both(runs)), width + 2.2, tone === 'told' ? 'ink' : tone)];

/** A step of a flow: `live` while it works, `v` once it has. */
export function node(x, y, w, h, { has, text, sub, live = 0, v = 0, alpha = 1, k = 1, t = 0, size = 13, tone = 'card' } = {}) {
  const s = Math.min(h - 12, 30);
  const from = x + 6 + s + 9;
  const room = w - (from - x) - (v > 0 || live > 0 ? 30 : 10);
  return group([
    rect(x, y, w, h, Math.min(h * 0.32, 13), tone),
    (live > 0 || v > 0) && frame(x, y, w, h, Math.min(h * 0.32, 13), 'told', 2, live),
    rect(x + 6, y + h / 2 - s / 2, s, s, s * 0.3, 'chip'), rect(x + 6, y + h / 2 - s / 2, s, s, s * 0.3, 'told', Math.max(live, v)),
    has && icon(has, x + 6 + s / 2, y + h / 2, s * 0.58, 'ink'),
    word(text, from, y + h / 2 + (sub ? -1.5 : size * 0.36), fit(text, size, room), 'ink'),
    sub && word(sub, from, y + h / 2 + size * 0.98, fit(sub, 11, room), 'lead'),
    live > 0 && v <= 0 && busy(x + w - 18, y + h / 2, t, live),
    v > 0 && mark('tick', x + w - 17, y + h / 2, 0.86 * back(v), 'ink'),
  ], { ox: x + w / 2, oy: y + h / 2, k, alpha });
}

/** A phone, with what is on its screen: `list(w, h)`, that has its corner in the corner of the screen. */
export function phone(x, y, w, h, list, { alpha = 1 } = {}) {
  const b = Math.max(w * 0.032, 4);
  const top = w * 0.115;
  return group([
    rect(x, y, w, h, w * 0.15, 'plate'), rect(x + w - 0.6, y + h * 0.24, 2.2, h * 0.12, 1, 'plate'),
    rect(x + b, y + b, w - b * 2, h - b * 2, w * 0.122, 'screen'),
    pane(x + b, y + b + top, w - b * 2, h - b * 2 - top - w * 0.03, list(w - b * 2, h - b * 2 - top - w * 0.03)),
    rect(x + w / 2 - w * 0.12, y + b + w * 0.032, w * 0.24, w * 0.06, w * 0.03, 'plate'),
  ], { alpha });
}
/** A tablet, that lies down. */
export function tablet(x, y, w, h, list, { alpha = 1, b = 11, r = 22 } = {}) {
  return group([rect(x, y, w, h, r, 'plate'), rect(x + b, y + b, w - b * 2, h - b * 2, r - b + 2, 'screen'), pane(x + b, y + b, w - b * 2, h - b * 2, list(w - b * 2, h - b * 2))], { alpha });
}
/** A barcode, that is `v` read. */
export const barcode = (x, y, w, h, tone = 'ink') => { const list = []; let at = 0; for (let i = 0; at < w; i += 1) { const thick = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1][i % 14] * Math.max(w / 74, 0.8); if (i % 2 === 0) list.push(`M${round(x + at)} ${round(y)}h${round(Math.min(thick, w - at))}v${round(h)}h${round(-Math.min(thick, w - at))}Z`); at += thick; } return fillPath(list.join(''), tone); };
/** The corners that a camera frames something with. */
export const sight = (x, y, w, h, tone = 'told', width = 3, arm = Math.min(w, h) * 0.24) => strokePath([[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]].map(([cx, cy, sx, sy]) => `M${round(cx + arm * sx)} ${round(cy)}H${round(cx + 6 * sx)}Q${round(cx)} ${round(cy)} ${round(cx)} ${round(cy + 6 * sy)}V${round(cy + arm * sy)}`).join(''), tone, width);

export { back, both, clamp, flat, lerp, part, soft };
