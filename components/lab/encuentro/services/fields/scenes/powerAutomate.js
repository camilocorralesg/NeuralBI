import { along, back, both, clamp, dice, left, lerp, mod, near, part, soft, spring, TAU } from './move';

/** Power Automate is made of tracks: something goes along them and never waits for anybody. What a drawing is given is said in `powerBi.js`. */

/** «Un evento pone en marcha varias tareas a la vez»: one thing gets there, and all the tracks run together and end together. */
const [TRACKS, BITS, TAIL] = [19, 24, 6];
const EVERY = 3.3;
const flows = {
  many: TRACKS * (BITS + TAIL + 3) + 6, still: 1.55, taps: true,
  make() {
    let began = 0.35;
    let last = 0;
    return {
      draw(pen, { t, w, h, at, near: counts, tap }) {
        const { long, wide, way, of } = along({ w, h });
        const [px, py] = of(at);
        if (tap && tap !== last) { last = tap; if (t - began > 0.9) began = t; }
        if (t - began > EVERY) began = t;
        const now = t - began;
        const [from, node, ends] = [-long - 4, -long + 17, long - 9];
        const grown = part(t, 0, 0.9, both);
        const [tight, open] = [0.86, (2 * wide - 8) / (TRACKS - 1)];
        const splitsAt = (i, v) => both(clamp((v - 0.04 - Math.abs(i - (TRACKS - 1) / 2) * 0.006) / 0.72));
        /** Where each track is, all along: they come tied together and they come apart. */
        const lies = (i, v) => {
          const splits = splitsAt(i, v);
          return (i - (TRACKS - 1) / 2) * lerp(tight, open, splits) + Math.sin(v * 5 + t * 0.7 + i * 0.22) * 1.1 * splits * (1 - v);
        };
        // Whoever looks pushes them apart: each track goes all of it to its own side, so none of them breaks.
        const beside = clamp((px - node) / (ends - node));
        const pushed = Array.from({ length: TRACKS }, (_, i) => { const off = lies(i, beside) - py; return counts * Math.tanh(off / 1.6) * Math.exp(-((off / 13) ** 2)) * 6.5; });
        const spot = (i, v) => { const x = lerp(node, ends, v); return way(x, lies(i, v) + pushed[i] * Math.exp(-(((x - px) / 17) ** 2)) * Math.min(1, v * 5, (1 - v) * 5)); };
        const run = clamp((now - 0.55) / 1.15);
        const goes = lerp(run, soft(run), 0.6);
        const rests = part(now, EVERY - 0.75, EVERY - 0.2);
        const lines = Array.from({ length: TRACKS }, (_, i) => Array.from({ length: BITS + 1 }, (__, n) => spot(i, (n / BITS) * grown)));
        lines.forEach((line, i) => { for (let n = 0; n < BITS; n += 1) pen.line(...line[n], ...line[n + 1], Math.min(1.35, lerp(tight, open, splitsAt(i, (n + 0.5) / BITS)) * 0.62), i % 2 ? 'track' : 'deep'); });
        for (let i = 0; i < TRACKS; i += 1) {
          for (let n = 0; n < TAIL; n += 1) {
            const [a, b] = [clamp(goes - ((n + 1) * 0.045) * Math.sin(run * Math.PI)), clamp(goes - n * 0.045 * Math.sin(run * Math.PI))];
            pen.line(...spot(i, a), ...spot(i, b), run > 0 && run < 1 ? Math.min(2.7, lerp(tight, open, splitsAt(i, b)) * 0.8) * (1 - n / TAIL) : 0, 'paper');
          }
        }
        for (let i = 0; i < TRACKS; i += 1) {
          const [x, y] = spot(i, grown);
          const done = now > 1.66 ? back(clamp((now - 1.66) / 0.4), 2.2) * (1 - rests) : 0;
          const r = Math.min(1.9, open * 0.46);
          pen.disc(x, y, r * grown, 'ink');
          pen.disc(x, y, r * 0.98 * done, 'paper');
          const ring = left(now, 1.7, 0.6);
          pen.ring(x, y, r + (1 - ring) * 4, 0.8 * ring, 'paper', ring);
        }
        // The event: it comes, and it is what sets them going.
        const comes = part(now, 0, 0.5, (v) => clamp(v) ** 2);
        const [ex, ey] = way(lerp(from, node, comes), 0);
        const [nx, ny] = way(node, 0);
        const hit = left(now, 0.5, 0.7);
        const [lx, ly] = way(-long - 2, 0);
        pen.line(lx, ly, nx, ny, 2.2, 'deep');
        pen.ring(nx, ny, 10 + (1 - hit) * 26, 2.4 * hit, 'paper', hit);
        pen.disc(nx, ny, 9.6 * part(t, 0, 0.5, back) * (1 + hit * 0.14), 'ink');
        pen.ring(nx, ny, 6.4 * part(t, 0.1, 0.6, back), 1, 'own', 1);
        pen.disc(nx, ny, 5 * hit, 'paper');
        pen.disc(ex, ey, now < 0.5 ? 4.6 : 0, 'paper');
      },
    };
  },
};

/** «Usa sus sistemas antiguos como lo haría una persona»: one pointer fills in an old form, and then it is seen how many do it at once. */
const FORMS = 15;
const JOB = 2.7;
/** What it does with each form: when it gets to each place, `[second, x, y]`, in the units of the form. */
const STEPS = [[0, 16, 13], [0.35, -8, -5.4], [0.85, -8, 0.6], [1.35, -8, 6.6], [1.95, 12.4, 12.4], [2.35, 12.4, 12.4], [JOB, 16, 13]];
const robot = {
  many: FORMS * 17, still: 6.6,
  draw(pen, { t, w, h, at, near: counts }) {
    const stands = h > w * 1.05;
    const [columns, lines] = stands ? [3, 5] : [5, 3];
    const [fw, fh] = [48, 35];
    const now = mod(t, JOB * 4);
    // First only one is seen; then all of them, and it goes into the next.
    const far = part(now, JOB - 0.25, JOB + 0.75, both) * (1 - part(now, JOB * 4 - 0.7, JOB * 4, both));
    const close = Math.min((2 * w) / (fw + 8), (2 * h) / (fh + 7));
    const wide = Math.max((2 * w) / (columns * (fw + 5)), (2 * h) / (lines * (fh + 5)));
    const zoom = Math.exp(lerp(Math.log(close), Math.log(wide), far)) * Math.max(part(t, 0, 0.5, back), 1e-3);
    for (let i = 0; i < FORMS; i += 1) {
      const [c, r] = [(i % columns) - (columns - 1) / 2, Math.floor(i / columns) - (lines - 1) / 2];
      const [x, y] = [c * (fw + 5) * zoom, r * (fh + 5) * zoom];
      pen.from(x, y, zoom);
      const one = mod(now - Math.hypot(c, r) * 0.05 * far, JOB);
      const reached = STEPS.findLastIndex(([when]) => when <= one);
      const [a, b] = [STEPS[reached], STEPS[Math.min(reached + 1, STEPS.length - 1)]];
      const k = b[0] > a[0] ? both((one - a[0]) / Math.min(b[0] - a[0], 0.32)) : 0;
      const [sx, sy] = [lerp(a[1], b[1], k), lerp(a[2], b[2], k) - Math.sin(k * Math.PI) * 1.5];
      // It does what a person would: whoever moves here moves them all.
      const [hx, hy] = [clamp((at[0] - x) / zoom, -fw / 2, fw / 2), clamp((at[1] - y) / zoom, -fh / 2, fh / 2)];
      const [mx, my] = far > 0.5 ? [mod(at[0] / zoom + (fw + 5) * (columns / 2), fw + 5) - (fw + 5) / 2, mod(at[1] / zoom + (fh + 5) * (lines / 2), fh + 5) - (fh + 5) / 2] : [hx, hy];
      const [cx, cy] = [lerp(sx, mx, counts), lerp(sy, my, counts)];
      const press = left(one, 2.02, 0.26);
      pen.box(0, 0, fw + 2, fh + 2, 1.2, 'ink');
      pen.box(0, 2.3, fw - 0.6, fh - 5, 0.4, 'pale');
      pen.box(-fw / 2 + 8, -fh / 2 + 1.7, 11, 1.5, 0.3, 'paper');
      pen.box(fw / 2 - 2.6, -fh / 2 + 1.7, 2.1, 2.1, 0.2, 'own');
      pen.box(fw / 2 - 5.8, -fh / 2 + 1.7, 2.1, 2.1, 0.2, 'own');
      [-6.4, -0.4, 5.6].forEach((fy, n) => {
        const begins = STEPS[n + 1][0] + 0.32;
        const written = part(one, begins, begins + 0.34, (v) => Math.floor(clamp(v) * 9) / 9) * (1 - part(one, 2.45, 2.62));
        const over = Math.exp(-(((cy - fy) / 2.6) ** 2)) * (Math.abs(cx + 6) < 15 ? 1 : 0);
        pen.box(-19, fy, 5, 1.2, 0.2, 'deep');
        pen.frame(0, fy, 30, 4.6, 0.3, 0.7 + over * 0.7, over > 0.5 ? 'ink' : 'deep');
        pen.box(-13.6 + (26 * written * [0.9, 0.62, 0.76][n]) / 2, fy, 26 * written * [0.9, 0.62, 0.76][n], 2.2, 0.2, 'ink');
      });
      pen.box(12.4, 12.4, 15 - press * 1.2, 5 - press * 0.8, 0.5, press > 0.1 ? 'paper' : 'ink');
      pen.arrow(cx + 1.6, cy + 2.4, 5.2 - press * 0.8, 'ink');
      pen.arrow(cx + 1.6, cy + 2.4, 3.7 - press * 0.7, 'paper');
    }
    pen.home();
  },
};

/** «Encuentra dónde se atasca el trabajo»: the work goes by until it piles up at a narrow place. The glass finds it, and it opens. */
const [GRAINS, LANES] = [330, 13];
const jam = {
  many: GRAINS + LANES + 6, still: 3.5,
  make() {
    const grains = Array.from({ length: GRAINS }, (_, i) => ({ lane: Math.floor(dice(i) * LANES), x: null, passed: false, pace: 0 }));
    const lens = [spring(0, 60, 13), spring(0, 60, 13)];
    const wide = spring(0, 120, 16);
    let sent = 0;
    let owed = 0;
    let found = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const { long, wide: side, way, of } = along({ w, h });
        const gate = long * 0.16;
        const lane = (2 * side - 6) / LANES;
        const now = mod(t, 9);
        const hand = of(at);
        const mine = counts > 0.4;
        // With nobody there the glass looks for it by itself.
        const looks = [[0, long * 0.7, -side * 0.4], [1.1, long * 0.6, side * 0.42], [2.1, -long * 0.55, side * 0.3], [2.9, -long * 0.5, -side * 0.42], [3.6, gate - 9, 0], [6.2, gate - 9, 0], [7.2, long * 0.7, -side * 0.4], [9, long * 0.7, -side * 0.4]];
        const n = looks.findLastIndex(([when]) => when <= now);
        const k = both((now - looks[n][0]) / (looks[n + 1][0] - looks[n][0]));
        const goal = mine ? hand : [lerp(looks[n][1], looks[n + 1][1], k), lerp(looks[n][2], looks[n + 1][2], k)];
        const glass = lens.map((axis, i) => axis.go(goal[i], dt));
        const r = Math.min(side * 0.42, 17) * part(t, 0.2, 0.7, back);
        const there = mine ? Math.hypot(glass[0] - gate + 8, glass[1]) < r * 0.9 : now > 3.75 && now < 7.4;
        found = near(found, there ? 1 : 0, dt, there ? 6 : 2.2);
        const opens = wide.go(there ? 1 : 0, dt);
        const slit = lerp(lane * 0.75, side - 2, clamp(opens, 0, 1.05));
        if (dt) {
          owed += dt * (there ? 150 : 13);
          sent += dt * 58;
          const gap = 3.5;
          const fronts = Array.from({ length: LANES }, () => gate - 5);
          const waiting = [];
          [...grains].sort((a, b) => (b.x ?? -1e3) - (a.x ?? -1e3)).forEach((one) => {
            if (one.x === null) { if (sent >= 1) { sent -= 1; one.x = -long - 5 - dice(t * 60) * 3; one.lane = Math.floor(dice(t * 977 + one.lane * 31) * LANES); one.passed = false; one.pace = 46; } else return; }
            const free = one.x + 46 * dt;
            if (one.passed) one.x += (there ? 74 : 50) * dt;
            else {
              const to = Math.min(free, Math.max(fronts[one.lane], one.x));
              one.pace = near(one.pace, (to - one.x) / dt, dt, 12);
              one.x = to;
              if (one.x > gate - 5.6) waiting.push(one);
              fronts[one.lane] = one.x - gap;
            }
            if (one.x > long + 5) one.x = null;
          });
          waiting.sort((a, b) => Math.abs(a.lane - LANES / 2) - Math.abs(b.lane - LANES / 2) + (dice(a.lane + Math.floor(t * 3)) - dice(b.lane + Math.floor(t * 3))) * 9).forEach((one) => { if (owed >= 1) { owed -= 1; one.passed = true; } });
          owed = Math.min(owed, there ? 9 : 1.5);
        }
        for (let i = 0; i < LANES; i += 1) { const y = (i + 0.5) * lane - side + 3; pen.line(...way(-long - 3, y), ...way(long + 3, y), 0.5, 'track', part(t, 0, 0.6)); }
        const [gx, gy] = way(glass[0], glass[1]);
        pen.disc(gx, gy, r * (1 + found * 0.06), 'ink');
        grains.forEach((one) => {
          if (one.x === null) { pen.none(1); return; }
          const y0 = (one.lane + 0.5) * lane - side + 3;
          // Only what goes through is squeezed; on either side each one has its lane.
          const squeeze = Math.exp(-(((one.x - gate) / (one.x < gate ? 5 : 13)) ** 2)) * (one.passed ? 1 : 0);
          const y = lerp(y0, clamp(y0, -slit + 1.4, slit - 1.4), squeeze);
          const inside = clamp((r - Math.hypot(one.x - glass[0], y - glass[1])) / 1.5);
          const stuck = one.passed ? 0 : clamp(1 - one.pace / 26);
          pen.disc(...way(one.x, y), 1.28 + stuck * 0.42 + inside * 0.2, pen.mix(stuck > 0.5 ? 'ink' : 'paper', stuck > 0.5 ? 'pale' : 'paper', inside));
        });
        // The narrow place, that gives way.
        [-1, 1].forEach((up) => { const tall = side + 4 - slit; const [x, y] = way(gate, up * (slit + tall / 2)); const [bw, bh] = way(6.4, tall).map(Math.abs); pen.box(x, y, bw, bh, 2, 'ink'); });
        const ping = left(t % 9, 3.8, 0.9) * (mine ? 0 : 1);
        pen.ring(gx, gy, r + (1 - ping) * 20, 2 * ping, 'paper', ping);
        pen.ring(gx, gy, r * (1 + found * 0.06), 2.8, pen.heat(found));
        const [ux, uy] = [Math.SQRT1_2, Math.SQRT1_2];
        pen.line(gx + ux * (r + 2), gy + uy * (r + 2), gx + ux * (r + 13), gy + uy * (r + 13), 5 * part(t, 0.2, 0.7, back), 'ink');
      },
    };
  },
};

/** «Si algo falla, vuelve a intentarlo solo»: the gate is shut, it goes round and comes back, each time with more room, until it gets through. */
const [RAILS, TRAIL] = [4, 30];
const retry = {
  many: RAILS * (4 + TRAIL) + 7, still: 3.05,
  make() {
    let [path, tries, struck, opened] = [0, 0, -9, -9];
    const door = spring(0, 260, 17);
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const scale = Math.min(h / 42, (w * 0.98) / 50);
        const y0 = Math.min(h - 9, 32 * scale);
        const p = -4 * scale;
        const gate = p + 12 * scale;
        const rails = 2.5 * scale;
        const loops = [11.5, 19.5, Math.min(30, (y0 + h - 3) / 2 / scale)].map((r) => r * scale);
        const start = -w - 6;
        const blocked = counts > 0.4 && Math.hypot(at[0] - gate, at[1] - y0 + 6) < 17 * scale;
        // The way it goes: to the gate and back round, and round again, and at last through it.
        const approach = gate - 5 * scale - start;
        const loop = TAU * loops[Math.min(tries, 2)] + (gate - 5 * scale - p) * 2;
        const pace = 120 * scale;
        const free = tries >= 3 && !blocked;
        if (dt) {
          path += pace * dt;
          if (opened < 0) {
            const stage = path - approach;
            if (stage >= 0 && tries === 0 && struck < 0) struck = t;
            if (stage >= loop) { if (free) { opened = t; path = 0; } else { path = approach; struck = t; tries = Math.min(tries + 1, 3); } }
          }
          if (opened > 0 && t - opened > 1.9) { path = 0; tries = 0; struck = -9; opened = -9; }
        }
        /** Where the head is, or how it was `back` units ago, and to which side its other rails are. */
        const spot = (s) => {
          if (opened > 0) { const x = gate - 5 * scale + s; return [x, y0, 0, -1]; }
          if (s < approach) return [start + s, y0, 0, -1];
          const r = loops[Math.min(tries, 2)];
          const d = gate - 5 * scale - p;
          let q = s - approach;
          if (q < d) return [gate - 5 * scale - q, y0, 0, -1];
          q -= d;
          const turn = TAU * r;
          if (q < turn) { const a = Math.PI / 2 + q / r; return [p + Math.cos(a) * r, y0 - r + Math.sin(a) * r, -Math.cos(a), -Math.sin(a)]; }
          return [p + q - turn, y0, 0, -1];
        };
        const grown = part(t, 0, 0.6, both);
        for (let k = 0; k < RAILS; k += 1) {
          const off = (k - 1.5) * rails;
          pen.line(-w - 4, y0 - off, lerp(-w, w + 4, grown), y0 - off, 1.1 * scale, 'deep');
          loops.forEach((r, n) => pen.arc(p, y0 - r, r + off, 1.1 * scale, Math.PI / 2, Math.PI * part(t, 0.1 + n * 0.12, 0.9 + n * 0.15, both), tries >= n || opened > 0 ? 'deep' : 'track'));
        }
        const shake = left(t, struck, 0.4);
        const lifts = door.go(opened > 0 || (free && path > approach + loop - 26 * scale) ? 1 : 0, dt);
        const long = Math.max(path, 0);
        for (let k = 0; k < RAILS; k += 1) {
          for (let n = 0; n < TRAIL; n += 1) {
            const s = long - n * 1.55 * scale;
            const [x, y, ux, uy] = spot(s);
            const off = (k - 1.5) * rails;
            const wide = (1 - n / TRAIL) * 1.25 * scale;
            pen.disc(x + ux * off, y + uy * off, (opened > 0 || s > 0) && long > 0 ? wide * grown : 0, n < TRAIL * 0.3 ? 'paper' : pen.mix('paper', 'pale', (n / TRAIL - 0.3) * 2));
          }
        }
        // The gate, and the times it has been tried.
        const gy = y0 - lifts * 17 * scale + Math.sin(t * 70) * shake * 1.2;
        pen.box(gate, gy, 5.2 * scale, rails * 4 + 5 * scale, 1.6 * scale, blocked ? 'paper' : 'ink');
        pen.ring(gate - 4 * scale, y0, 5 + (1 - shake) * 14 * scale, 1.8 * shake, 'ink', shake);
        for (let n = 0; n < 3; n += 1) pen.disc(gate + (n - 1) * 5.2 * scale, y0 + rails * 2 + 6.4 * scale > h - 1 ? h - 2.4 : y0 + rails * 2 + 5.4 * scale, 1.5 * scale * grown, tries > n || opened > 0 ? 'ink' : 'track');
        const wins = left(t, opened, 1.1);
        pen.ring(gate + 2, y0, 6 + (1 - wins) * 34 * scale, 3 * wins, 'paper', wins);
        pen.ring(gate + 2, y0, 4 + (1 - wins) * 20 * scale, 1.6 * wins, 'paper', wins);
      },
    };
  },
};

export default [flows, robot, jam, retry];
