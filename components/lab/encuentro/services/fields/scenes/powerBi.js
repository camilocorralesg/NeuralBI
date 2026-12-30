import { back, both, clamp, dice, left, lerp, mod, near, part, quick, soft, spring, TAU } from './move';
import { WORDS } from './letters';

/**
 * Power BI is made of dots: a figure is many of them, and what is told is how they gather. Every drawing gets its place, `w` by `h`
 * units to each side of the middle, never less than 50 by 42, the seconds since it began (`t`), and where the pointer is (`at`, and
 * from 0 to 1 how much it counts, `near`). `still` is the second that a picture of it shows. One that `taps` does something of its own
 * when it is pressed (`tap` goes up by one); any other begins again.
 */

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** The seats of a sunflower: `many` of them, as far from each other as they can be, in a disc of radius 1. */
const seeds = (many) => Array.from({ length: many }, (_, i) => [Math.cos(i * GOLDEN) * Math.sqrt((i + 0.5) / many), Math.sin(i * GOLDEN) * Math.sqrt((i + 0.5) / many)]);

/** «Cada cifra se define una sola vez»: one figure in the middle, and every report around it shows that very one, at the same time. */
const [HEART, COPY] = [seeds(210), seeds(64)];
const LOOKS = [
  (x, y, r) => Math.cos(r * 9.6 + 0.4),
  (x, y, r, t) => Math.sin(Math.atan2(y, x) * 3 + r * 4.6 - t * 1.4),
  (x, y, r) => (0.56 + 0.3 * Math.cos(Math.atan2(y, x) * 5) - r) * 4,
  (x, y, r, t) => Math.sin((x * Math.cos(t * 0.5) + y * Math.sin(t * 0.5)) * 6.4),
];
const LOOK = 3.1;
/** Where the reports are, in degrees, and how each one is laid out: where it has the figure and its lines. */
const REPORTS = [[0, -0.42, 0.46], [48, 0.42, -0.46], [132, -0.42, 0.46], [180, 0.42, -0.46], [228, -0.42, 0.46], [312, 0.42, -0.46]];
const model = {
  many: 210 + 6 * (64 + 7) + 2, still: 5.6,
  draw(pen, { t, w, h, at, near: counts }) {
    const wide = w > h;
    const big = Math.min(h, w * 0.92) * 0.47;
    const [cw, ch] = [big * 0.62, big * 0.45];
    const seats = REPORTS.map(([turn]) => { const a = (turn / 360) * TAU; return wide ? [Math.cos(a) * (Math.min(w, 80) - cw - 1.5), Math.sin(a) * (h - ch - 1.5) * 1.08] : [Math.sin(a) * (w - cw - 1.5) * 1.3, Math.cos(a) * (h - ch - 1.5)]; });
    const turn = Math.floor(t / LOOK);
    const since = mod(t, LOOK);
    const said = (delay) => (x, y, r) => { const k = part(since, 0.2 + delay + r * 0.42, 0.5 + delay + r * 0.42); return lerp(LOOKS[mod(turn - 1, 4)](x, y, r, t), LOOKS[mod(turn, 4)](x, y, r, t), k); };
    const [px, py] = [at[0] / big, at[1] / big];
    /** How a dot of the figure is, in the middle or in any of its copies: whoever touches the one in the middle touches them all. */
    const dot = ([x, y], look) => {
      const r = Math.hypot(x, y);
      const [dx, dy] = [x - px, y - py];
      const off = Math.hypot(dx, dy) || 1;
      const push = counts * Math.exp(-((off / 0.36) ** 2));
      return { x: x + (dx / off) * push * 0.15, y: y + (dy / off) * push * 0.15, on: soft(look(x, y, r) * 1.1 + 0.5), push };
    };
    const goes = part(since, 0.6, 1.1, both);
    seats.forEach(([x, y], k) => {
      const grown = part(t, 0.4 + k * 0.05, 1, quick);
      pen.line(0, 0, x * grown, y * grown, 1.6, 'track');
      const far = Math.hypot(x, y);
      const [ux, uy] = [x / far, y / far];
      const run = lerp(big, far - cw * 0.7, goes);
      const long = 1 + Math.sin(goes * Math.PI) * 6;
      pen.line(ux * (run - long), uy * (run - long), ux * run, uy * run, goes > 0 && goes < 1 && t > 1 ? 2.8 : 0, 'paper');
    });
    const beat = left(since, 0.62, 0.6);
    pen.ring(0, 0, big + (1 - beat) * big * 0.32, 1.5 * beat, 'ink', beat);
    pen.disc(0, 0, big * back(clamp((t - 0.15) / 0.75), 0.7) * (1 + left(since, 0.55, 0.35) * 0.03), 'ink');
    HEART.forEach((seat, i) => {
      const { x, y, on, push } = dot(seat, said(0));
      const comes = quick((t - dice(i) * 0.45) / 0.75);
      const [a, far] = [dice(i + 900) * TAU, 1.25 + dice(i + 400) * 1.3];
      const [sx, sy] = [lerp(Math.cos(a) * far, x, comes), lerp(Math.sin(a) * far, y, comes)];
      pen.disc(sx * big * 0.93, sy * big * 0.93, big * lerp(0.02, 0.066, on) * (1 + push * 0.4), pen.mix('ink', on > 0.5 ? 'paper' : 'pale', comes * 3 - 2));
    });
    seats.forEach(([x, y], k) => {
      const grown = back(clamp((t - 0.55 - k * 0.06) / 0.6)) * (1 + left(since, 1.12, 0.45) * 0.08);
      const [, figure, lines] = REPORTS[k];
      pen.box(x, y, cw * 2 * grown, ch * 2 * grown, 2.6, 'paper');
      const [fx, fr] = [x + figure * cw * grown, ch * 0.76 * grown];
      pen.disc(fx, y, fr, 'ink');
      const look = said(0.86);
      COPY.forEach((seat) => {
        const one = dot(seat, look);
        pen.disc(fx + one.x * fr * 0.9, y + one.y * fr * 0.9, fr * lerp(0.03, 0.105, one.on), 'paper');
      });
      [0.62, 0.44, 0.54].forEach((long, n) => pen.box(x + (lines + (long - 0.62) * 0.5) * cw * grown, y + (n - 1) * ch * 0.52 * grown, long * cw * grown, ch * 0.2 * grown, 1, n ? 'track' : 'ink'));
    });
  },
};

/** «Lee los datos donde están»: the data never move. The report is a window that goes over them, and in it they are the bars. */
const DROPS = 330;
const lake = {
  many: DROPS + 5, still: 3.4,
  make() {
    const [x, y] = [spring(0, 40, 11), spring(0, 40, 11)];
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const step = Math.sqrt((4 * w * h) / DROPS);
        const [columns, rows] = [Math.floor((2 * w) / step), Math.floor((2 * h) / step)];
        const [gx, gy] = [(2 * w) / columns, (2 * h) / rows];
        const [hw, hh] = [Math.min(gx * 4, w * 0.62), Math.min(gy * 3.5, h * 0.62)];
        const goal = [lerp(Math.sin(t * 0.46 - 0.6) * (w - hw - gx * 0.6), at[0], counts), lerp(Math.sin(t * 0.67) * (h - hh - gy * 0.6), at[1], counts)];
        const cx = x.go(clamp(goal[0], -w + hw + 2, w - hw - 2), dt);
        const cy = y.go(clamp(goal[1], -h + hh + 2, h - hh - 2), dt);
        const grown = back(clamp((t - 0.35) / 0.7), 1);
        const [ww, wh] = [hw * grown, hh * grown];
        pen.box(cx, cy, ww * 2 + 2.4, wh * 2 + 2.4, 5.4, 'ink');
        pen.box(cx, cy, ww * 2, wh * 2, 4.4, 'paper');
        const foot = cy + wh - 4.4;
        for (let i = 0; i < DROPS; i += 1) {
          const [c, r] = [i % columns, Math.floor(i / columns)];
          if (r >= rows) { pen.none(1); continue; }
          const [px, py] = [(c + 0.5) * gx - w, (r + 0.5) * gy - h];
          const wave = Math.sin(px * 0.085 + t * 1.15 + Math.sin(py * 0.07 - t * 0.6) * 1.7) * Math.cos(py * 0.06 + t * 0.42);
          // How far into the window it is: at its edge there is nothing, so that neither the data nor the bars are cut by it.
          const deep = Math.min(ww - Math.abs(px - cx), wh - Math.abs(py - cy));
          const size = step * (0.18 + 0.13 * wave) * part(t - dice(i) * 0.4, 0, 0.5, back) * clamp(Math.abs(deep) / 3 - (deep < 0 ? 0.45 : 0));
          if (deep < 0) { pen.disc(px, py + wave * step * 0.13, size, 'ink'); continue; }
          // Each column of the lake has its own level: the window only shows it.
          const level = 0.5 + 0.34 * Math.sin(c * 1.9 + 0.6) * Math.cos(t * 0.5 + c * 0.7) + 0.1 * Math.sin(t * 0.9 + c);
          const tall = level * (wh * 2 - 14) * soft((ww - Math.abs(px - cx) - 1.5) / (gx * 0.9));
          const [top, bottom] = [Math.max(py - gy / 2, foot - tall), Math.min(py + gy / 2, foot)];
          const best = clamp(1.25 - Math.abs(px - cx) / (gx * 0.8));
          if (bottom - top > 0.05) pen.box(px, (top + bottom) / 2, gx * 0.62, bottom - top + 0.12, Math.abs(top - (foot - tall)) < 0.01 ? 0.7 : 0, pen.mix('ink', 'own', best));
          else pen.disc(px, py, py < foot && py > cy - wh + 7 ? 0.5 : 0, 'track');
        }
        // What says that it is a report and not a hole: its bar at the top.
        pen.box(cx - ww + 8.5, cy - wh + 4.6, 9 * grown, 1.9, 1, 'ink');
        pen.disc(cx + ww - 4.8, cy - wh + 4.6, 1.2 * grown, 'ink');
        pen.disc(cx + ww - 8.8, cy - wh + 4.6, 1.2 * grown, 'own');
      },
    };
  },
};

/** «Cada persona ve solo lo que le corresponde»: who looks changes, and with them the rows that can be read. */
const [ROWS, CELLS] = [[0, 1, 2, 0, 2, 1, 0, 1, 2], 24];
const LONG = [0.94, 0.7, 0.82, 0.62, 1, 0.76, 0.86, 0.58, 0.72];
const rows = {
  many: 9 * (CELLS + 4) + 5, still: 4.1,
  make() {
    const seen = ROWS.map(() => 0);
    const who = [0, 1, 2].map(() => spring(0, 190, 19));
    let looks = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const stands = h > w * 1.05;
        const [top, right] = stands ? [-h + 34, w - 3] : [-h + 5, w - 38];
        const step = (h - 5 - top) / 8;
        const start = -w + 12;
        const over = Math.round((at[1] - top) / step);
        looks = counts > 0.4 && ROWS[over] !== undefined ? ROWS[over] : Math.floor(Math.max(t - 0.3, 0) / 2.5) % 3;
        const eye = stands ? [0, -h + 14.5] : [w - 16.5, 0];
        const comes = part(t, 0, 0.6, back);
        const lids = ROWS.map((owner, r) => { seen[r] = near(seen[r], owner === looks ? 1 : 0, dt, 5.5); return seen[r]; });
        // What they are given goes from who looks to each of their rows.
        ROWS.forEach((_, r) => {
          const y = top + r * step;
          const end = lerp(start, right, LONG[r]) + 1.5;
          const k = lids[r] * comes;
          const [x1, y1] = stands ? [eye[0], eye[1] + 13] : [eye[0] - 13, eye[1]];
          pen.line(x1, y1, lerp(x1, stands ? lerp(0, end, 0.5) : end + 2.6, k), lerp(y1, stands ? y - 2.6 : y, k), k > 0.02 ? 1 : 0, 'paper', 0.75);
        });
        ROWS.forEach((owner, r) => {
          const y = top + r * step;
          const on = lids[r];
          const thick = lerp(0.62, step * 0.33, on);
          pen.shape(owner, -w + 5.4, y, lerp(1.7, step * 0.38, on) * comes, pen.mix('deep', 'ink', on));
          const gap = ((right - start) * LONG[r]) / (CELLS - 1);
          for (let c = 0; c < CELLS; c += 1) {
            // The dots of a row that can be read swell until they are one line, from the end that is nearest to who looks.
            const mine = clamp(on * 1.9 - ((CELLS - 1 - c) / CELLS) * 0.9);
            const swell = back(mine, 0.9);
            const r1 = lerp(0.62, thick, swell) * part(t - c * 0.012 - r * 0.02, 0, 0.35, back);
            const joined = c && c < CELLS - 1 ? soft(mine * 2 - 1) : 0;
            pen.box(start + c * gap, y, lerp(r1 * 2, gap + 0.5, joined), r1 * 2, lerp(r1, 0, joined), pen.mix('deep', 'ink', mine * 1.6));
          }
          // The one that is being read has a light that goes along it.
          const goes = mod(t * 0.42 + r * 0.21, 1);
          pen.line(lerp(start, right, LONG[r] * clamp(goes * 1.3 - 0.16)), y, lerp(start, right, LONG[r] * clamp(goes * 1.3)), y, on > 0.9 ? thick * 0.55 : 0, 'paper', Math.sin(goes * Math.PI));
          pen.none(1);
        });
        pen.disc(...eye, 14 * comes, 'ink');
        pen.ring(...eye, 11.2 * comes, 0.9, 'paper', 0.4);
        who.forEach((one, k) => pen.shape(k, ...eye, 6.4 * Math.max(one.go(k === looks ? 1 : 0, dt), 0) * comes, 'paper'));
      },
    };
  },
};

/** «Explica por qué cambió la tendencia, en palabras»: the trend falls, and what falls from it becomes the word that explains it. */
const [ALONG, UNDER, LETTERS] = [32, 6, 96];
const DIPS = [0.6, 0.36, 0.74];
const story = {
  many: ALONG * UNDER + (ALONG - 1) + LETTERS + 8 + 3, still: 5.2,
  draw(pen, { t, w, h, at, near: counts, language }) {
    const LOOP = 7.4;
    const [turn, now] = [Math.floor(t / LOOP), mod(t, LOOP)];
    const wide = Math.min(w - 3, 82);
    const [top, tall] = [-h + 6, h * 0.92];
    const dip = lerp(DIPS[mod(turn, 3)], clamp(at[0] / (2 * wide) + 0.5, 0.16, 0.9), counts);
    const fell = part(now, 1, 1.5, back) * (1 - part(now, LOOP - 0.9, LOOP - 0.2));
    const rises = (v) => 0.2 + 0.62 * v + 0.07 * Math.sin(v * 9 + 0.5) + 0.035 * Math.sin(v * 21 + t * 0.6);
    const curve = (v) => clamp(rises(v) - fell * (0.2 + 0.5 * dip) * Math.exp(-(((v - dip) / (v > dip ? 0.12 : 0.075)) ** 2)), 0.02, 1);
    const spot = (v) => [(v * 2 - 1) * wide, top + (1 - curve(v)) * tall];
    const drawn = turn ? 1 : part(now, 0, 0.9, both);
    const said = (a, b) => part(now, a, b) * (1 - part(now, LOOP - 1, LOOP - 0.35));
    for (let c = 0; c < ALONG; c += 1) {
      const v = c / (ALONG - 1);
      const [x, y] = spot(v);
      const falls = Math.exp(-(((v - dip) / 0.1) ** 2)) * clamp(fell);
      for (let j = 0; j < UNDER; j += 1) {
        const deep = y + (j + 0.9) * h * 0.115;
        const size = (1.42 - j * 0.2) * (h / 42) ** 0.5 * (deep < top + tall + h * 0.12 ? 1 : 0.3);
        pen.disc(x, deep + falls * j * 0.6, clamp(drawn * 1.3 - v * 0.3 > v ? 1 : 0) * size * (1 + falls * 0.35), pen.mix('deep', 'paper', falls * 1.3));
      }
    }
    for (let c = 0; c < ALONG - 1; c += 1) {
      const [a, b] = [spot(c / (ALONG - 1)), spot((c + 1) / (ALONG - 1))];
      pen.line(...a, ...b, c / (ALONG - 1) < drawn ? 2.5 : 0, 'ink');
    }
    const [dx, dy] = spot(dip);
    const [letters, columns] = WORDS[language] ?? WORDS.es;
    const gap = Math.min((2 * w - 8) / columns, 2.75);
    const under = h * 0.99 - gap * 9.6;
    for (let i = 0; i < LETTERS; i += 1) {
      const seat = letters[i];
      if (!seat) { pen.none(1); continue; }
      const [x, y] = [(seat[0] - (columns - 1) / 2) * gap, under + seat[1] * gap];
      const late = 1.45 + (seat[0] / columns) * 0.55 + dice(i) * 0.25;
      const k = part(now, late, late + 0.75, both);
      const goes = part(now, LOOP - 0.95 + dice(i + 50) * 0.3, LOOP - 0.35);
      const [mx, my] = [lerp(dx, x, 0.5) + (dice(i + 9) - 0.5) * 22, lerp(dy, y, 0.4)];
      const [q, p] = [k, 1 - k];
      pen.disc(p * p * dx + 2 * p * q * mx + q * q * x, p * p * dy + 2 * p * q * my + q * q * y + goes * 9, now > late ? gap * lerp(0.62, 0.43, k) * (1 - goes) : 0, 'ink');
    }
    // And after the word, the rest of the sentence, that is only lines.
    const lines = [0.2, 0.13, 0.27, 0.16, 0.22, 0.11, 0.25, 0.14];
    let from = -(columns * gap) / 2;
    const unit = (columns * gap - 7 * gap) / 1.48;
    lines.forEach((long, i) => {
      const size = long * unit;
      pen.box(from + (size * said(2.5 + i * 0.12, 2.8 + i * 0.12)) / 2, under + gap * 9, size * said(2.5 + i * 0.12, 2.8 + i * 0.12), gap * 0.8, gap, 'deep');
      from += size + gap;
    });
    pen.ring(dx, dy, 3 + (1 - left(now, 1.35, 1.1)) * 16, 1.4 * left(now, 1.35, 1.1), 'ink', left(now, 1.35, 1.1));
    pen.disc(dx, dy, 3.4 * said(1.1, 1.4), 'ink');
    pen.disc(dx, dy, 1.9 * said(1.15, 1.45), 'paper');
  },
};

export default [model, lake, rows, story];
