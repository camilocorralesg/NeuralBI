import { brake, both, clamp, dice, donut, heat, lerp, part, soft, spread, trend } from '../../paper/charts';
import { chip, comes, level, rises, tick, tile } from '../../paper/parts';
import { circle, curvePath, fillPath, frame, icon, pane, rect, ring, round, strokePath, word } from '../../paper/sheet';
import { fit, wide } from '../../paper/type';
import { REPORT } from './turn';

/**
 * What is read of each system: a board of its own, and none is laid out as another. `w` and `h` are its size, `t` the second of the turn,
 * `c` its words and `over` where the pointer is, or nothing. What there is of each thing is a shape: nobody's figures.
 */
const GAP = 8;
const SIZE = 13;
const LEAST = 12.3;
/** The visuals side by side; or, where the board stands, the `first` one over the others. */
function places(w, h, shares, first = 0) {
  if (h < w * 0.5) { let x = 0; const room = w - GAP * (shares.length - 1); return shares.map((share) => { const box = [x, 0, room * share, h]; x += room * share + GAP; return box; }); }
  const high = (h - GAP) * 0.54;
  const others = shares.reduce((sum, share, i) => sum + (i === first ? 0 : share), 0);
  let x = 0;
  return shares.map((share, i) => { if (i === first) return [0, 0, w, high]; const wideOf = ((w - GAP * (shares.length - 2)) * share) / others; const box = [x, high + GAP, wideOf, h - high - GAP]; x += wideOf + GAP; return box; });
}
/** A visual with its name: it comes a little after the one before it. */
const visual = ([x, y, w, h], i, t, name, list) => rises([tile(x, y, w, h, { title: name, tone: 'screen', size: SIZE }), list], (t - i * 0.05) / 0.32);
/** What is inside a visual, under its name. */
const inside = ([x, y, w, h], pad = 14) => [x + pad, y + 32, w - pad * 2, h - 32 - pad];
const has = (over, [x, y, w, h]) => over && over.x > x && over.x < x + w && over.y > y && over.y < y + h;
const { grows, comes: news } = REPORT;
/** How much of a visual is there: it is read from the system as soon as the system is told. */
const there = (t, late = 0, long = 1) => clamp((t - grows - late) / long);

/** A thing by its name, and how much of it there is: under the name, or beside it where there is no room. `mark` is where it should be. */
function measured(x, y, w, step, name, v, tone, mark) {
  const low = step < 27;
  const from = low ? x + 68 : x;
  const long = x + w - from;
  const at = low ? y + step / 2 - 3.5 : y + Math.min(step * 0.44, 18) + 7;
  return [word(name, x, low ? y + step / 2 + 4.6 : at - 7, SIZE, 'ink'), level(from, at, long, 7, v, tone, 'g1'), mark && rect(from + long * mark, at - 3, 2, 13, 1, 'ink')];
}

/** SAP: where the goods are, how they go down to the point where more is asked for, and what is over first. */
function stock({ w, h, t, c, over }) {
  const [map, line, list] = places(w, h, [0.29, 0.4, 0.31], 1);
  const [mx, my, mw, mh] = inside(map);
  // Three racks with their ways between them, seen from above.
  const cell = (mh - 4 * 4) / 5;
  const rack = (mw - 2 * 12) / 3;
  const empties = part(t, news, news + 2.2, both);
  const racks = Array.from({ length: 30 }, (_, i) => {
    const [r, side, l] = [Math.floor(i / 10), i % 2, Math.floor((i % 10) / 2)];
    const each = (rack - 3) / 2;
    const [x, y] = [mx + r * (rack + 12) + side * (each + 3), my + l * (cell + 4)];
    const gone = i === 13;
    const full = gone ? lerp(0.9, 0.04, empties) : 0.22 + 0.78 * dice(i + 31);
    const seen = soft(there(t, l * 0.06 + r * 0.05, 0.4));
    const near = over && Math.abs(over.x - x - each / 2) < each / 2 + 2 && Math.abs(over.y - y - cell / 2) < cell / 2 + 2;
    return [rect(x, y, each, cell, 3, 'g1', 1 - full * seen * 0.9), rect(x, y, each, cell, 3, 'told', full * seen), (near || (gone && empties > 0.8)) && frame(x - 2, y - 2, each + 4, cell + 4, 5, 'ink', 1.6, near ? 1 : soft((empties - 0.8) * 5) * (0.55 + 0.45 * Math.cos(t * 5)))];
  });
  const [lx, ly, lw, lh] = inside(line);
  const reorder = ly + lh * 0.7;
  const pts = spread([0.95, 0.78, 0.6, 0.42, 0.9, 0.7, 0.52, 0.36, 0.17], lx + 3, ly + 4, lw - 10, lh - 6);
  const v = there(t, 0.05, 0.7) * 0.76 + 0.24 * part(t, news, news + 2);
  const last = pts.at(-1);
  const low = part(t, news + 1.5, news + 2, brake);
  const [ix, iy, iw, ih] = inside(list);
  const step = ih / 3;
  return [
    visual(map, 0, t, c[0], racks),
    visual(line, 1, t, c[1], [
      strokePath(`M${round(lx)} ${round(reorder)}H${round(lx + lw)}`, 'g3', 1.6, 1, '3 5'),
      trend(pts, ly + lh, v),
      word(c[2], lx, reorder + 15, SIZE, 'lead', there(t, 0.3, 0.4)),
      low > 0 && ring(last[0], last[1], 5 + ((t * 12) % 12), 'ink', 1.8, 1 - ((t * 12) % 12) / 12),
    ]),
    visual(list, 2, t, c[3], [0, 1, 2].map((i) => {
      const y = iy + i * step;
      const left = [lerp(0.34, 0.09, empties), 0.46 - 0.05 * empties, 0.78 - 0.06 * empties][i] * soft(there(t, i * 0.08, 0.6));
      return measured(ix, y, iw, step, c[4 + i], left, i ? 'told' : 'ink');
    })),
  ];
}

/** Oracle: how what comes in becomes what is left, and how far the books are closed. */
function books({ w, h, t, c, over }) {
  const [falls, close] = places(w, h, [0.62, 0.38]);
  const [x, y, bw, bh] = inside(falls);
  const base = y + bh - 20;
  const high = bh - 24;
  const step = bw / 4;
  const thick = Math.min(step * 0.66, 64);
  const live = 0.02 * Math.sin(t * 1.1);
  const bars = [[0, 1], [0.56 + live, 1], [0.34 + live, 0.56 + live], [0, 0.34 + live]];
  const ways = bars.map(([low, top], i) => {
    const v = part(t, grows + i * 0.22, grows + i * 0.22 + 0.5, (q) => brake(q));
    const down = i === 1 || i === 2;
    const [a, b] = down ? [lerp(top, low, v), top] : [low, lerp(low, top, v)];
    const at = x + step * (i + 0.5);
    const lit = !has(over, falls) || Math.abs(over.x - at) < step / 2;
    return [
      i < 3 && strokePath(`M${round(at + thick / 2)} ${round(base - high * (down ? low : top))}H${round(at + step - thick / 2)}`, 'g3', 1.4, soft((v - 0.7) * 4), '2 4'),
      rect(at - thick / 2, base - high * b, thick, high * (b - a), 5, down ? 'toldMid' : i ? 'ink' : 'told', lit ? 1 : 0.35),
      word(c[1 + i], at, base + 17, fit(c[1 + i], SIZE, step - 4, LEAST), 'lead', soft(v * 2), 'middle'),
    ];
  });
  const [cx, cy, cw, ch] = inside(close);
  const ticks = [0, 1, 2].map((i) => part(t, news + i * 0.75, news + i * 0.75 + 0.4));
  const shares = ticks.reduce((sum, one) => sum + both(one) * 0.27, 0.19 * there(t, 0.1, 0.5));
  const wideOne = cw > 210;
  const r = wideOne ? Math.min(ch / 2 - 6, 40) : Math.min((ch - 74) / 2, cw / 2 - 8, 38);
  const [rx, ry] = wideOne ? [cx + r + 6, cy + ch / 2] : [cx + cw / 2, cy + r + 1];
  const [sx, sy] = wideOne ? [cx + r * 2 + 30, cy + ch / 2 - 34] : [cx, cy + ch - 66];
  const closed = ticks[2] >= 1;
  return [
    visual(falls, 0, t, c[0], ways),
    visual(close, 1, t, c[5], [
      donut(rx, ry, r - 4, 8, [shares], ['told']),
      icon('lock', rx, ry, r * 0.72, 'ink', closed ? 1 : 0.35),
      closed && ring(rx, ry, r + 4 + part(t, news + 1.9, news + 2.7) * 12, 'told', 2, 1 - part(t, news + 1.9, news + 2.7)),
      [0, 1, 2].map((i) => [circle(sx + 8, sy + i * 23 + 9, 7.5, 'g1'), ticks[i] > 0 && circle(sx + 8, sy + i * 23 + 9, 7.5 * brake(ticks[i]), 'told'), word(c[6 + i], sx + 24, sy + i * 23 + 13.6, SIZE, 'ink')]),
    ]),
  ];
}

/** Salesforce: the accounts go through the funnel, and where they stop is seen; and how each zone goes towards what it wanted. */
function funnel({ w, h, t, c, over }) {
  const [flows, zones] = places(w, h, [0.67, 0.33]);
  const [x, y, fw, fh] = inside(flows);
  const [top, mid, tall] = [y + 2, y + 2 + (fh - 2) / 2, (fh - 2) / 2];
  const step = fw / 3;
  const halves = [1, 0.78, 0.34, 0.26];
  const halfAt = (v) => { const i = clamp(Math.floor(v * 3), 0, 2); return tall * lerp(halves[i], halves[i + 1], both(clamp((v * 3 - i - 0.55) / 0.45))); };
  const seen = both(there(t, 0, 0.8));
  const edge = Array.from({ length: 31 }, (_, i) => [x + (fw * i) / 30, halfAt(i / 30)]);
  const body = `M${edge.map(([px, half]) => `${round(px)} ${round(mid - half)}`).join('L')}L${[...edge].reverse().map(([px, half]) => `${round(px)} ${round(mid + half)}`).join('L')}Z`;
  const lit = has(over, flows) ? clamp(Math.floor((over.x - x) / step), 0, 2) : -1;
  // They go fast at first and pile up before the narrow part.
  const drops = Array.from({ length: 46 }, (_, i) => {
    const q = ((t * 0.115 + dice(i + 3)) % 1);
    const v = q < 0.24 ? q * 1.6 : q < 0.82 ? 0.384 + (q - 0.24) * 0.38 : 0.604 + (q - 0.82) * 2.2;
    const half = halfAt(v) - 5;
    const jam = v > 0.36 && v < 0.62;
    return circle(x + fw * v, mid + (dice(i + 91) * 2 - 1) * half, jam ? 3.4 : 2.8, jam ? 'ink' : 'told', seen * Math.min(q * 12, (1 - q) * 12, 1) * (lit < 0 || lit === Math.floor(v * 3) ? 1 : 0.3));
  });
  const [zx, zy, zw, zh] = inside(zones);
  const each = zh / 3;
  return [
    visual(flows, 0, t, '', [
      pane(x, top - 4, fw * seen, fh + 6, [fillPath(body, 'toldSoft')].map((one) => ({ ...one, transform: `translate(${round(-x)} ${round(4 - top)})` }))),
      [1, 2].map((i) => rect(x + step * i - 1, top - 2, 2, fh + 4, 1, 'screen', seen)),
      drops,
      [0, 1, 2].map((i) => word(c[1 + i], x + step * i + (i ? 8 : 0), y - 10.6, fit(c[1 + i], SIZE, step - 10, LEAST), i === 1 ? 'ink' : 'lead', there(t, i * 0.12, 0.3), 'start', i === 1)),
    ]),
    visual(zones, 1, t, c[4], [0, 1, 2].map((i) => {
      const v = [0.88, 0.52, 0.7][i] * brake(there(t, 0.15 + i * 0.1, 0.7)) + 0.04 * part(t, news + i * 0.6, news + i * 0.6 + 0.7);
      return measured(zx, zy + i * each, zw, each, c[5 + i], v, 'told', 0.8);
    })),
  ];
}

/** HubSpot: how much each channel brings, one over another; and at which hour of which day somebody answers. */
function channels({ w, h, t, c, over }) {
  const [streams, hours] = places(w, h, [0.57, 0.43]);
  const [x, y, sw, sh] = inside(streams);
  const [top, high] = [y + 22, sh - 22];
  const seen = there(t, 0, 0.9);
  const N = 9;
  const wave = (k, i) => { const v = i / (N - 1); return [0.2 + 0.24 * v + 0.05 * Math.sin(i * 1.3 + t * 0.9), 0.24 - 0.04 * v + 0.05 * Math.sin(i * 1.7 + 2 + t * 0.8), 0.2 + 0.05 * Math.sin(i * 1.1 + 4 + t * 0.7)][k]; };
  const lineOf = (k) => Array.from({ length: N }, (_, i) => { let sum = 0; for (let n = 0; n < k; n += 1) sum += wave(n, i); return [(sw * i) / (N - 1), high - sum * high]; });
  const tones = ['told', 'toldMid', 'g2'];
  const lit = has(over, streams) ? clamp(Math.floor(((over.y - top) / high) * 3), 0, 2) : -1;
  let from = x;
  const names = [2, 1, 0].map((k) => { const at = from; const name = c[1 + k]; from += wide(name, SIZE) + 26; return [circle(at + 4.5, y + 5, 4.5, tones[k]), word(name, at + 14, y + 9.5, SIZE, 'lead', there(t, 0.1, 0.3))]; });
  const [hx, hy, hw, hh] = inside(hours);
  const best = part(t, news + 0.7, news + 1.1);
  const [cw, ch] = [(hw + 3) / 5, (hh - 18 + 3) / 5];
  return [
    visual(streams, 0, t, c[0], [
      names,
      pane(x, top, sw * both(seen), high, [2, 1, 0].map((k) => { const [low, up] = [lineOf(k), lineOf(k + 1)]; return fillPath(`${curvePath(up)} L${round(sw)} ${round(low.at(-1)[1])} ${curvePath([...low].reverse()).replace('M', 'L')} Z`, tones[k], lit < 0 || 2 - lit === k ? 1 : 0.3); })),
      seen >= 1 && rect(x + sw - 1.5, top + 2, 3, high - 2, 1.5, 'screen', 0),
    ]),
    visual(hours, 1, t, c[4], [
      heat(hx, hy, hw, hh - 18, 5, 5, (col, row) => { const near = Math.hypot(col - 2.8, (row - 1.2) * 0.9); return clamp(1.02 - near * 0.36 + (dice(col * 7 + row + 5) - 0.5) * 0.28 + 0.07 * Math.sin(t * 1.4 + col + row * 2)); }, there(t, 0.1, 0.9)),
      best > 0 && frame(hx + 3 * cw - 2.5, hy + ch - 2.5, cw + 2, ch + 2, 6, 'ink', 2.2, best),
      Array.from({ length: 5 }, (_, i) => word(c[5 + i], hx + cw * (i + 0.5) - 1.5, hy + hh - 1, SIZE, i === 3 && best > 0.5 ? 'ink' : 'lead', 1, 'middle')),
    ]),
  ];
}

/** Azure SQL: each table in a row, with how full it is, how it has gone and whether somebody has to look at it. */
function tables({ w, h, t, c, over }) {
  const top = 27;
  const step = (h - top) / 4;
  const cols = [14, Math.max(w * 0.33, 112), Math.max(w * 0.56, 168), Math.min(w * 0.79, w - 86)];
  const bar = cols[2] - cols[1] - 22;
  const line = cols[3] - cols[2] - 24;
  const reads = (t - news) * 1.5;                     // the row that is being read again
  return [
    rises([tile(0, 0, w, h, { tone: 'screen' }), [0, 1, 2, 3].map((i) => wide(c[i], SIZE) < (cols[i + 1] ?? w) - cols[i] - 4 && word(c[i], cols[i], 19, SIZE, 'lead'))], t / 0.32),
    [0, 1, 2, 3].map((i) => {
      const y = top + step * i;
      const mid = y + step / 2;
      const v = there(t, i * 0.09, 0.6);
      const fresh = clamp(1 - Math.abs(reads - i - 0.5) * 1.1);
      const now = has(over, [0, y, w, step]);
      const odd = i === 2;
      const asks = odd ? part(t, news + 2, news + 2.3) : 0;
      const size = [0.82, 0.94, 0.46, 0.64][i] + 0.05 * part(reads, i, i + 1);
      const pts = Array.from({ length: 9 }, (_, n) => [(line * n) / 8, (odd ? 0.3 + 0.35 * dice(n + 9) + (n > 5 ? 0.3 * asks : 0) : 0.35 + 0.045 * n + 0.22 * dice(n + i * 20)) * (step * 0.62)]).map(([px, py]) => [px, step * 0.7 - py]);
      return rises([
        rect(6, y + 1, w - 12, step - 3, 3, now || fresh > 0 ? 'card' : 'g1', now ? 1 : fresh > 0 ? soft(fresh * 1.6) : 0),
        i > 0 && rect(14, y - 0.5, w - 28, 1, 0, 'g1'),
        icon('table', cols[0] + 8, mid, 15, 'ink'), word(c[4 + i], cols[0] + 23, mid + 4.7, SIZE, 'ink'),
        level(cols[1], mid - 4.5, bar, 9, size * brake(v), 'told', 'g1'),
        pane(cols[2], y + step * 0.12, Math.max(line * both(v), 0.01), step * 0.76, [strokePath(curvePath(pts.map(([px, py]) => [px + 2, py])), 'ink', 1.8)]),
        odd && asks > 0.4 ? chip(cols[3], mid, c[9], { tone: 'ink', size: SIZE, tall: 21, k: lerp(0.8, 1, brake(asks)) }) : [mark(cols[3] + 7, mid, v), word(c[8], cols[3] + 21, mid + 4.7, SIZE, 'lead', v)],
      ], (t - i * 0.05) / 0.32);
    }),
  ];
}
const mark = (x, y, v) => tick(x, y, 7, v);

/** Fabric: what comes in of every kind, what is put in order, and what can be used, that goes on by itself. */
function lake({ w, h, t, c }) {
  const [a, b] = [w * 0.31, w * 0.61];
  const [y, high] = [36, h - 36 - 14];
  const PACE = 0.34;
  const kind = (i, x, py, size, tone, alpha, turn) => (i % 3 === 0 ? circle(x, py, size / 2, tone, alpha) : i % 3 === 1 ? { ...rect(x - size / 2, py - size / 2, size, size, 2, tone, alpha), transform: `rotate(${round(turn)} ${round(x)} ${round(py)})` } : { ...fillPath(`M${round(x)} ${round(py - size * 0.6)}L${round(x + size * 0.6)} ${round(py + size * 0.5)}H${round(x - size * 0.6)}Z`, tone, alpha), transform: `rotate(${round(turn)} ${round(x)} ${round(py)})` });
  const seen = there(t, 0, 0.5);
  const [rows, cols] = [5, 6];
  const [gx, gy] = [(b - a - 40) / (cols - 1), (high - 14) / (rows - 1)];
  const loose = Array.from({ length: 34 }, (_, i) => {
    const q = (t * PACE * 0.5 + dice(i + 17)) % 1;
    const drift = 7 * Math.sin(t * (0.6 + dice(i) * 0.8) + i);
    return kind(i, 16 + q * (a - 30), y + 6 + dice(i + 50) * (high - 12) + drift * 0.5, 7 + dice(i + 5) * 4, i % 4 ? 'g3' : 'toldMid', seen * Math.min(q * 8, (1 - q) * 8, 1), i * 40 + t * 40 * (dice(i) - 0.5));
  });
  // In the middle they are all alike, in rows, and go on by a place at a time.
  const beat = t * 1.15;
  const goes = both(clamp((beat % 1) * 1.8));
  const neat = Array.from({ length: rows * (cols + 1) }, (_, i) => { const [r, k] = [i % rows, Math.floor(i / rows) - 1 + goes]; const x = a + 20 + k * gx; return rect(x - 5, y + 2 + r * gy, 10, 10, 2.5, 'told', seen * clamp(k + 1) * clamp(cols - k) * soft(there(t, 0.12 + Math.max(k, 0) * 0.05, 0.3))); });
  const n = Math.floor(beat);
  const size = (i) => 0.3 + 0.045 * (i - n + 6) + 0.26 * dice(i + 40);
  const chart = b + 16;
  const each = (w - 14 - chart) / 6;
  const bars = pane(chart, y - 6, each * 6, high + 6, Array.from({ length: 8 }, (_, i) => { const k = n + i - 1; const x = (i - goes) * each; const v = i === 6 ? both(clamp((beat % 1) * 1.8 - 0.2)) : i > 6 ? 0 : 1; const tall = (high + 2) * Math.min(size(k), 0.96) * v * brake(there(t, 0.25 + i * 0.05, 0.6)); return rect(x - each + 3, high + 6 - tall, each - 6, tall, 4, i === 6 ? 'ink' : 'told'); }));
  return rises([
    tile(0, 0, a - 4, h, { title: c[0], tone: 'screen' }), tile(a + 4, 0, b - a - 8, h, { title: c[1], tone: 'screen' }), tile(b + 4, 0, w - b - 4, h, { title: c[2], tone: 'screen' }),
    pane(0, 0, a - 4, h, loose), pane(0, 0, b - 4, h, neat), bars,
    [a, b].map((x) => comes([circle(x, h / 2, 11, 'card'), icon('right', x + 0.5, h / 2, 15, 'ink')], x, h / 2, there(t, 0.1, 0.4))),
  ], t / 0.32);
}

export const BOARDS = [stock, books, funnel, channels, tables, lake];
