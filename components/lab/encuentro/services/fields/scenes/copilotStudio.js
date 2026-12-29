import { along, back, both, clamp, dice, left, lerp, mod, near, part, quick, soft, spring, TAU } from './move';

/** Copilot Studio is alive: its agents are drops that part, stretch and melt into one another. What a drawing is given is said in `powerBi.js`. */

/** «Cada respuesta sale de sus documentos y dice de cuál»: the line is taken out of its page, and each has the other's mark. */
const PAGES = 12;
const PICKS = [[5, 2, 9], [0, 7, 10], [4, 11, 3], [8, 1, 6]];
const ROUND = 7.4;
const sources = {
  many: PAGES * 7 + 10 + 3 * 5, still: 5.6,
  make() {
    const lift = Array.from({ length: PAGES }, () => 0);
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const stands = h > w * 1.05;
        const [turn, now] = [Math.floor(t / ROUND), mod(t, ROUND)];
        const picks = PICKS[turn % PICKS.length];
        const scale = stands ? Math.min(w / 50, h / 60) : h / 42;
        const [pw, ph] = [14.5 * scale, 19.5 * scale];
        const [left_, top] = stands ? [-39 * scale, -h + 13 * scale] : [-Math.min(w, 74 * scale) + 10 * scale, -h + 13.5 * scale];
        const [gx, gy] = stands ? [26 * scale, 23.4 * scale] : [17.6 * scale, 27.4 * scale];
        const seat = (i) => [left_ + (i % 4) * gx, top + Math.floor(i / 4) * gy];
        const over = counts > 0.4 ? Array.from({ length: PAGES }, (_, i) => i).find((i) => Math.abs(seat(i)[0] - at[0]) < pw / 2 + 1 && Math.abs(seat(i)[1] - at[1]) < ph / 2 + 1) : undefined;
        const ends = part(now, ROUND - 0.7, ROUND - 0.15);
        const touch = (k) => 0.7 + k * 0.85;
        const bubble = stands ? { x: 0, y: h - 21 * scale, w: 88 * scale, h: 36 * scale } : { x: Math.min(w, 74 * scale) - 25 * scale, y: -1.5 * scale, w: 46 * scale, h: 62 * scale };
        const row = (k) => [bubble.x, bubble.y + (k - 1) * bubble.h * 0.27];
        for (let i = 0; i < PAGES; i += 1) {
          const k = picks.indexOf(i);
          const [x, y] = seat(i);
          const taken = k < 0 ? 0 : part(now, touch(k) - 0.1, touch(k) + 0.25, back) * (1 - ends);
          // Once the answer is whole, each page shows itself in turn with the line that came out of it.
          const shows = k < 0 ? 0 : Math.sin(part(now, 3.7 + k * 0.9, 4.6 + k * 0.9, clamp) * Math.PI);
          lift[i] = near(lift[i], over === i ? 1 : 0, dt, 12);
          const grown = part(t, i * 0.035, 0.4 + i * 0.035, back) * (1 + Math.max(shows, lift[i]) * 0.1 + taken * 0.03);
          const [ww, hh] = [pw * grown, ph * grown];
          const lit = Math.max(taken, lift[i]);
          pen.box(x, y, ww, hh, 1.8 * scale, pen.mix('deep', 'paper', lit), lerp(0.5, 1, lit));
          [0.72, 0.5, 0.64, 0.42].forEach((long, n) => {
            const mine = k >= 0 && n === 1 + (i % 2);
            const gone = mine ? taken : 0;
            pen.box(x - ww * 0.36 + (ww * long) / 2, y - hh * 0.12 + n * hh * 0.145, ww * long, hh * 0.062, 1, lit > 0.5 ? 'ink' : 'own', (lit > 0.5 ? 0.3 : 0.75) * (1 - gone));
          });
          pen.shape(i % 6, x - ww * 0.24, y - hh * 0.32, ww * 0.14 * (1 + shows * 0.5), lit > 0.5 ? 'ink' : 'own', lerp(0.75, 1, lit));
          pen.frame(x, y, ww + 3.4 * scale, hh + 3.4 * scale, 3 * scale, 1.5 * scale * Math.max(shows, 0), 'ink', shows > 0.05 ? 1 : 0);
        }
        // The agent goes from page to page, and takes with it only what it needs.
        const alive = part(t, 0.1, 0.6, back);
        const home = [bubble.x - (stands ? bubble.w * 0.36 : bubble.w * 0.42), bubble.y + (stands ? -bubble.h * 0.42 : bubble.h * 0.44)];
        const stops = [home, ...picks.map((i) => [seat(i)[0] + pw * 0.3, seat(i)[1] + ph * 0.36]), home];
        const goes = now < 0.1 ? 0 : clamp((now - 0.1) / 0.6) + picks.reduce((sum, _, k) => sum + clamp((now - touch(k) - 0.25) / 0.6), 0);
        const leg = Math.min(Math.floor(goes), 3);
        const k = both(goes - leg);
        const swell = 1 + Math.sin(t * 2) * 0.012;
        const spot = [lerp(stops[leg][0], stops[leg + 1][0], k), lerp(stops[leg][1], stops[leg + 1][1], k) - Math.sin(k * Math.PI) * 6 * scale];
        const trail = [lerp(stops[leg][0], stops[leg + 1][0], both(goes - leg - 0.12)), lerp(stops[leg][1], stops[leg + 1][1], both(goes - leg - 0.12)) - Math.sin(both(goes - leg - 0.12) * Math.PI) * 6 * scale];
        pen.box(bubble.x, bubble.y, bubble.w * alive * swell, bubble.h * alive * swell, 9 * scale, 'ink');
        pen.melt(...home, 7 * scale * alive, 'ink', 2.4 * scale);
        pen.melt(lerp(home[0], bubble.x, 0.3), lerp(home[1], bubble.y, 0.3), 9 * scale * alive);
        pen.melt(...spot, 5 * scale * alive);
        pen.melt(...trail, 3.4 * scale * alive);
        pen.melt(lerp(home[0], spot[0], 0.33), lerp(home[1], spot[1], 0.33), Math.max(3 - Math.hypot(spot[0] - home[0], spot[1] - home[1]) * 0.08, 0) * scale);
        pen.melt(lerp(home[0], spot[0], 0.66), lerp(home[1], spot[1], 0.66), Math.max(2.6 - Math.hypot(spot[0] - home[0], spot[1] - home[1]) * 0.08, 0) * scale);
        pen.disc(...spot, 1.7 * scale * alive, 'paper');
        for (let n = 0; n < 2; n += 1) { const typing = now < touch(0) ? 1 : 0; pen.disc(bubble.x + (n - 0.5) * 7 * scale, bubble.y + Math.sin(t * 7 + n) * 1.4 * scale, 2 * scale * typing * alive, 'own'); }
        picks.forEach((i, n) => {
          const [fx, fy] = [seat(i)[0], seat(i)[1] + ph * 0.05];
          const flies = part(now, touch(n) + 0.1, touch(n) + 0.75, both);
          const [rx, ry] = row(n);
          const long = bubble.w * [0.56, 0.48, 0.6][n];
          const seen = now > touch(n) ? 1 - ends : 0;
          const shows = Math.sin(part(now, 3.7 + n * 0.9, 4.6 + n * 0.9, clamp) * Math.PI);
          const x = rx - bubble.w * 0.4 + long / 2;
          pen.box(lerp(fx, x, flies), lerp(fy, ry, flies) - Math.sin(flies * Math.PI) * 9 * scale, lerp(pw * 0.5, long, flies) * seen, lerp(1.4, 3.6, flies) * scale * seen, 2 * scale, 'paper', 1, Math.sin(flies * Math.PI) * -0.35);
          const said = part(now, touch(n) + 0.7, touch(n) + 1.05, back) * (1 - ends);
          pen.box(rx - bubble.w * 0.4 + (long * 0.62) / 2, ry + 5.2 * scale, long * 0.62 * Math.max(said, 0), 1.7 * scale, 1, 'own', 0.6);
          pen.disc(rx + bubble.w * 0.34, ry + scale, 4.6 * scale * Math.max(said, 0) * (1 + shows * 0.3), pen.mix('own', 'paper', shows));
          pen.shape(i % 6, rx + bubble.w * 0.34, ry + scale, 2.5 * scale * Math.max(said, 0) * (1 + shows * 0.3), 'ink');
        });
        // The way back to where it comes from, dot by dot.
        picks.forEach((i, n) => {
          const shows = part(now, 3.7 + n * 0.9, 4.6 + n * 0.9, clamp);
          const [a, b] = [[row(n)[0] + bubble.w * 0.34, row(n)[1] + scale], seat(i)];
          const [e, f] = [clamp(shows * 1.7 - 0.45), clamp(shows * 1.7)].map((v) => 1 - soft(v));
          pen.line(lerp(b[0], a[0], e), lerp(b[1], a[1], e), lerp(b[0], a[0], f), lerp(b[1], a[1], f), shows > 0 && shows < 1 ? 1.5 * scale : 0, 'paper');
        });
      },
    };
  },
};

/** «No solo responde: también hace la tarea»: what the agent says turns into switches, and it turns them on. */
const LINES = 3;
const ACTS = 7;
const actions = {
  many: 7 + LINES * 8, still: 4.35,
  make() {
    const knobs = Array.from({ length: LINES }, () => spring(0, 330, 21));
    const flipped = Array.from({ length: LINES }, () => ({ on: false, at: -9 }));
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const now = mod(t, ACTS);
        const [bw, bh] = [Math.min(2 * w - 12, (2 * h - 14) * 1.75), Math.min(2 * h - 16, 86)];
        const wobble = (n) => Math.sin(t * 1.5 + n * 2.1) * 0.7;
        const grown = part(t, 0, 0.6, back);
        const speaks = part(now, 0.6, 1.1, back) * (1 - part(now, ACTS - 0.6, ACTS - 0.1, both));
        const [ww, hh] = [lerp(30, bw, speaks) * grown, lerp(19, bh, speaks) * grown];
        const cy = -3;
        // It is a drop before it is a balloon: it breathes, and what it says stretches it.
        pen.box(0, cy, ww + wobble(0), hh + wobble(1), Math.min(hh / 2, 15), 'ink');
        const foot = cy + hh / 2;
        const tail = lerp(0.5, 1, speaks) * grown;
        pen.melt(-ww * 0.3, foot - 6 * tail, 8 * tail, 'ink', 3);
        pen.melt(-ww * 0.3 - 5 * tail, foot + (1.6 + wobble(2) * 0.4) * tail, 3.6 * tail);
        pen.melt(-ww * 0.3 - 8.4 * tail, foot + (5.4 + wobble(3) * 0.5) * tail, 1.7 * tail);
        for (let n = 0; n < 3; n += 1) { const typing = 1 - part(now, 0.55, 0.8); pen.disc((n - 1) * 7.4, cy - Math.max(Math.sin(t * 6.5 - n * 0.9), 0) * 2.6, 2.3 * typing * grown, 'paper'); }
        const row = hh / (LINES + 0.35);
        const [sw, sh] = [Math.min(row * 1.32, bw * 0.24), Math.min(row * 0.66, bw * 0.13)];
        const talks = [0.86, 0.62, 0.74];
        const over = counts > 0.4 ? Math.round((at[1] - cy) / row) + 1 : -1;
        for (let i = 0; i < LINES; i += 1) {
          const y = cy + (i - 1) * row;
          const said = part(now, 0.95 + i * 0.22, 1.4 + i * 0.22, quick) * (1 - part(now, ACTS - 0.95, ACTS - 0.6));
          const turns = part(now, 2.1 + i * 0.1, 2.6 + i * 0.1, both) * (1 - part(now, ACTS - 1, ACTS - 0.7));
          const doneBy = 3 + i * 0.55;
          const on = turns > 0.9 && (now > doneBy !== (over === i));
          if (flipped[i].on !== on) flipped[i] = { on, at: t };
          const k = knobs[i].go(on ? 1 : 0, dt);
          const edge = ww / 2 - Math.min(ww * 0.09, 9);
          const [from, to] = [-edge, lerp(-edge + (edge * 2) * talks[i], -edge + (edge * 2 - sw) * 0.7, turns)];
          // The sentence, and the switch that comes out of its end.
          pen.box((from + from + (to - from) * said) / 2, y - lerp(0, sh * 0.16, turns), (to - from) * said, lerp(row * 0.3, sh * 0.34, turns), 4, pen.mix('paper', 'own', turns * 0.4));
          pen.box(from + ((to - from) * 0.55 * turns) / 2, y + sh * 0.34, (to - from) * 0.55 * turns, sh * 0.2, 2, 'own', 0.5);
          const sx = edge - sw / 2;
          const flash = left(t, flipped[i].at, 0.55);
          pen.ring(sx, y, sw * (0.5 + (1 - flash) * 0.42), 1.6 * flash * (on ? 1 : 0), 'paper', flash);
          pen.box(sx, y, sw * back(turns), sh * back(turns), sh, pen.mix('deep', 'own', clamp(k)));
          const kx = sx + lerp(-1, 1, k) * (sw - sh) * 0.5;
          // The knob stretches while it goes.
          const fast = Math.sin(clamp(k) * Math.PI) * sh * 0.4;
          pen.box(kx, y, (sh * 0.76 + fast) * turns, sh * 0.76 * turns, sh, 'paper');
          pen.tick(kx, y, sh * 0.25 * clamp(k * 1.6 - 0.6) * turns, sh * 0.1, 'ink');
        }
        // Each thing that is done leaves the balloon and goes on its way.
        for (let i = 0; i < LINES; i += 1) {
          const goes = part(now, 3.25 + i * 0.55, 4.5 + i * 0.55, clamp);
          const [x, y] = [lerp(ww / 2 - 6, w + 9, quick(goes) * 0.35 + goes * 0.65), cy + (i - 1) * row - Math.sin(goes * Math.PI) * 5];
          const seen = goes > 0 && goes < 1 && !(over === i) ? back(clamp(goes * 6)) : 0;
          pen.disc(x, y, 4.6 * seen, 'ink');
          pen.tick(x, y, 2.7 * seen, 1.1 * seen, 'paper');
        }
      },
    };
  },
};

/** «Un coordinador reparte el trabajo entre agentes especializados»: a job comes in, the coordinator parts into as many agents as pieces it has, each one does its own, and what goes out is whole. */
const AGENTS = 6;
const SHIFT = 8.4;
const orchestra = {
  many: AGENTS * (6 + 2 + 4) + 1 + 2 + 3, still: 3.9, taps: true,
  make() {
    const lean = [spring(0, 90, 11), spring(0, 90, 11)];
    const pulls = Array.from({ length: AGENTS }, () => [spring(0, 90, 11), spring(0, 90, 11)]);
    let from = 0;
    let last = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts, tap }) {
        const { stands, long, wide, way } = along({ w, h });
        if (tap && tap !== last) { last = tap; if (mod(t - from, SHIFT) > 2) from = t; }
        const now = mod(t - from, SHIFT);
        const grown = part(t, 0, 0.6, back);
        const scale = Math.min(wide / 42, 1.25);
        const [big, small] = [12 * scale, 8 * scale];
        const [rx, ry] = [Math.min(long - 15, stands ? 40 : 46), wide - small - 2.4];
        const pull = (to, axis, much) => [0, 1].map((k) => axis[k].go(counts * clamp((at[k] - to[k]) * much, -6, 6), dt));
        const middle = pull([0, 0], lean, 0.12);
        const seats = Array.from({ length: AGENTS }, (_, i) => { const a = ((i + 0.5) / AGENTS) * TAU + Math.sin(t * 0.5) * 0.05; return way(Math.cos(a) * rx * 0.94, Math.sin(a) * ry * 1.06 * (Math.abs(Math.sin(a)) > 0.9 ? 0.94 : 1.35 * 0.86)); });
        const [enters, sends] = [part(now, 0, 0.75, both), part(now, 7.05, 7.9, (v) => clamp(v) ** 2)];
        const swell = part(now, 0.7, 0.95, back) * (1 - part(now, 1.2, 1.9));
        // Each agent leaves, works at its own pace and comes back when it has finished.
        const team = seats.map((seat, i) => {
          const starts = 1.15 + i * 0.09;
          const ends = [4.3, 4.9, 4.55, 5.15, 4.7, 5][i];
          const out = part(now, starts, starts + 0.85, (v) => back(v, 0.9)) * (1 - part(now, 5.45 + i * 0.05, 6.15 + i * 0.05, both));
          const [ox, oy] = pull(seat, pulls[i], 0.2);
          const busy = clamp((now - starts - 0.85) / (ends - starts - 0.85));
          const buzz = busy > 0 && busy < 1 ? 1 : 0;
          return { i, out, busy, ends, seat, x: middle[0] + (seat[0] + ox) * out + Math.cos(t * 5 + i) * 0.35 * buzz, y: middle[1] + (seat[1] + oy) * out + Math.sin(t * 6 + i * 2) * 0.35 * buzz };
        });
        // What they tell each other while they work.
        team.forEach(({ x, y, out, busy, i }) => {
          const seen = out > 0.9 ? 1 : 0;
          pen.line(middle[0], middle[1], x, y, 1.1 * seen, 'track');
          for (let n = 0; n < 5; n += 1) {
            const v = mod(t * 0.55 + n / 5 + i * 0.13, 1);
            const k = lerp(0.24, 0.8, n % 2 ? v : 1 - v);
            pen.disc(lerp(middle[0], x, k), lerp(middle[1], y, k), 1.05 * seen * Math.sin(v * Math.PI) * (busy < 1 ? 1 : 0.4) * scale, n % 2 ? 'ink' : 'paper');
          }
        });
        const wins = left(now, 6.35, 0.9);
        pen.ring(...middle, big + (1 - wins) * 26, 2.6 * wins, 'paper', wins);
        // One body, as many as it takes: they are all of the same matter.
        const heart = big * grown * (1 + swell * 0.24 - 0.16 * part(now, 1.2, 1.9) * (1 - part(now, 5.6, 6.3)) + left(now, 6.3, 0.5) * 0.12 + Math.sin(t * 2.2) * 0.015);
        pen.melt(...middle, heart, 'ink', 2.5 * scale);
        team.forEach(({ x, y, out, i }) => {
          pen.melt(x, y, lerp(small * 0.7, small, clamp(out)) * (1 + Math.sin(t * 3 + i) * 0.02) * grown);
          const far = Math.hypot(x - middle[0], y - middle[1]);
          // The thread between them gets thin until it breaks.
          pen.melt(lerp(middle[0], x, 0.52), lerp(middle[1], y, 0.52), Math.max(4.8 - (far / scale) * 0.165, 0) * scale * grown);
        });
        const [ix, iy] = way(lerp(-long - 10, -big * 0.4, enters), 0);
        const enters1 = now < 0.95 ? 1 : 0;
        pen.melt(ix, iy, 9.4 * scale * enters1 * grown);
        // The coordinator knows how each of them is doing: a light for each one, that comes on when it has finished.
        team.forEach(({ x, y, out, busy, ends }) => {
          const far = Math.hypot(x - middle[0], y - middle[1]) || 1;
          const done = part(now, ends, ends + 0.25);
          pen.disc(middle[0] + ((x - middle[0]) / far) * heart * 0.58, middle[1] + ((y - middle[1]) / far) * heart * 0.58, lerp(0.85, 1.5, done) * scale * (busy > 0 ? 1 : 0) * clamp(out * 3 - 2), pen.heat(0.5 + done * 0.5));
        });
        // The pieces of the job: all together as they come, one for each agent, and together again when they are done.
        team.forEach(({ x, y, out, busy, i, ends }) => {
          const cell = way(((i % 3) - 1) * 4.7 * scale, (Math.floor(i / 3) - 0.5) * 4.7 * scale);
          const held = now < 0.95 ? [ix, iy] : [x, y];
          const k = clamp(out);
          const done = part(now, ends, ends + 0.3, back) * (1 - part(now, 6.1, 6.35));
          const size = lerp(1.95, 3.7 + done * 0.9, k) * scale * grown * (1 - part(now, 6.1, 6.35));
          const flash = left(now, ends, 0.6);
          pen.ring(x, y, small + 1.4 + (1 - flash) * 8, 1.6 * flash, 'paper', flash);
          // Each one works in its own way: one turns, another beats, another goes from side to side.
          const works = busy > 0 && busy < 1 ? 1 : 0;
          const spins = i % 3 === 0 ? busy * TAU * 2 : i % 3 === 1 ? Math.sin(busy * 26) * 0.45 * works : 0;
          const beats = i % 3 === 2 ? 1 + Math.abs(Math.sin(busy * 20)) * 0.24 * works : 1;
          pen.arc(x, y, small - 1.5 * scale, 1.15 * scale * (works || (done > 0.02 && out > 0.9) ? 1 : 0), -Math.PI / 2 + busy * Math.PI, Math.max(busy * Math.PI, 0.003), 'own');
          pen.shape(i, held[0] + cell[0] * (1 - k), held[1] + cell[1] * (1 - k), size * beats, 'paper', 1, spins);
        });
        // And what goes out is one thing, and it is done.
        const whole = part(now, 6.25, 6.6, back) * (1 - part(now, 7.9, 7.95));
        const [ox, oy] = way(lerp(0, long + 14, sends), 0);
        const [sx, sy] = sends > 0 ? [ox, oy] : middle;
        pen.disc(sx, sy, 8.4 * scale * whole, 'ink');
        pen.disc(sx, sy, 6.9 * scale * whole, 'paper');
        pen.tick(sx, sy, 3.9 * scale * whole, 1.7 * scale, 'ink');
      },
    };
  },
};

/** «Lo que no está autorizado no pasa»: a skin that takes in what is allowed and pushes back the rest, and whoever wants to get in with the pointer. */
const [SKIN, COMERS] = [60, 22];
const limits = {
  many: SKIN * 2 + 1 + COMERS * 2 + 1, still: 4.2,
  make() {
    const skin = Array.from({ length: SKIN }, () => ({ off: 0, pace: 0, lit: 0 }));
    const heart = [spring(0, 70, 11), spring(0, 70, 11)];
    const comers = Array.from({ length: COMERS }, (_, i) => ({ ok: i % 3 === 0, x: null, y: 0, vx: 0, vy: 0, in: false, since: 0, turn: 0, wait: i * 0.17 }));
    let many = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const R = Math.min(h * 0.62, w * 0.56);
        const grown = part(t, 0, 0.6, back);
        const [px, py] = at;
        const [hx, hy] = heart.map((axis) => axis.at);
        // Who presses the skin only bends it; if they insist, it moves away.
        const off = Math.hypot(px - hx, py - hy) || 1;
        const presses = counts * clamp((R + 4 - off) / R);
        const limit = [w - R - 2, h - R - 2];
        const [cx, cy] = heart.map((axis, k) => axis.go(clamp(-(([px, py][k] - [hx, hy][k]) / off) * presses * 30, -limit[k], limit[k]), dt));
        const at_ = Math.atan2(py - cy, px - cx);
        const dent = (angle, much, wide, pace) => skin.forEach((one, i) => { const d = Math.abs(mod((i / SKIN) * TAU - angle + Math.PI, TAU) - Math.PI); one.pace += much * Math.exp(-((d / wide) ** 2)); if (pace) one.lit = Math.max(one.lit, Math.exp(-((d / (wide * 0.8)) ** 2))); });
        const edge = (angle) => { const v = mod(angle / TAU, 1) * SKIN; const [a, b] = [Math.floor(v) % SKIN, Math.ceil(v) % SKIN]; return R + lerp(skin[a].off, skin[b].off, v - Math.floor(v)); };
        if (dt) {
          for (let step = 0; step < 4; step += 1) {
            const s = dt / 4;
            const now = skin.map(({ off: o }) => o);
            skin.forEach((one, i) => {
              const pull = (now[(i + 1) % SKIN] + now[(i + SKIN - 1) % SKIN] - 2 * now[i]) * 1500 - now[i] * 60 - one.pace * 5.5;
              one.pace += pull * s;
              one.off = clamp(one.off + one.pace * s, -R * 0.6, R * 0.4);
            });
          }
          // Where the pointer is, the skin is never beyond it.
          if (counts > 0.05) skin.forEach((one, i) => {
            const a = mod((i / SKIN) * TAU - at_ + Math.PI, TAU) - Math.PI;
            const far = Math.hypot(px - cx, py - cy);
            const room = far - 4.5 + (1 - Math.cos(a * 1.7)) * R * 0.75;
            if (Math.abs(a) < 1.6 && R + one.off > room) { one.off = lerp(one.off, Math.max(room - R, -R * 0.6), counts); one.pace *= 0.6; one.lit = Math.max(one.lit, (1 - Math.abs(a) / 1.6) * counts); }
          });
          skin.forEach((one) => { one.lit *= Math.exp(-dt * 3.4); });
          comers.forEach((one, i) => {
            if (one.x === null) {
              one.wait -= dt;
              if (one.wait > 0) return;
              many += 1;
              const a = dice(many * 17 + i) * TAU;
              const far = Math.hypot(w, h) * 0.98;
              Object.assign(one, { x: clamp(Math.cos(a) * far, -w - 4, w + 4), y: clamp(Math.sin(a) * far, -h - 4, h + 4), in: false, since: 0, hit: false });
              const to = Math.atan2(cy - one.y + (dice(many * 5) - 0.5) * R, cx - one.x + (dice(many * 9) - 0.5) * R);
              [one.vx, one.vy] = [Math.cos(to) * 27, Math.sin(to) * 27];
            }
            one.x += one.vx * dt; one.y += one.vy * dt; one.since += dt; one.turn += dt * (one.ok ? 0 : 2);
            const [dx, dy] = [one.x - cx, one.y - cy];
            const far = Math.hypot(dx, dy) || 1;
            const a = Math.atan2(dy, dx);
            const wall = edge(a);
            if (one.in) {
              // Inside it slows down, and stays until its turn is over.
              one.vx *= Math.exp(-dt * 1.1); one.vy *= Math.exp(-dt * 1.1);
              if (far > wall - 5) { one.vx -= (dx / far) * 60 * dt; one.vy -= (dy / far) * 60 * dt; }
              one.vx += Math.cos(t * 0.9 + i * 2) * 9 * dt; one.vy += Math.sin(t * 0.8 + i * 3) * 9 * dt;
              if (one.since > 7) { one.x = null; one.wait = 0.2 + dice(many + i) * 0.8; }
            } else if (far < wall + 3.2 && one.vx * dx + one.vy * dy < 0) {
              if (one.ok) { if (far < wall - 3) { one.in = true; one.since = 0; } else if (!one.hit) { one.hit = true; dent(a, 14, 0.24, false); } }
              else {
                dent(a, -46, 0.26, true);
                const n = (one.vx * dx + one.vy * dy) / far;
                one.vx -= (2 * n * dx) / far; one.vy -= (2 * n * dy) / far;
                [one.vx, one.vy] = [one.vx * 1.25, one.vy * 1.25];
              }
            }
            if (!one.in && one.since > 0.6 && (Math.abs(one.x) > w + 6 || Math.abs(one.y) > h + 6)) { one.x = null; one.wait = dice(many * 3 + i) * 0.7; }
          });
        }
        const place = (i) => { const a = (i / SKIN) * TAU; const r = Math.max(R + skin[i].off, 4) * grown; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
        const spots = skin.map((_, i) => place(i));
        // Its body, from the middle out to the skin.
        const spoke = ((TAU * R) / SKIN) * 1.7;
        pen.disc(cx, cy, Math.max(R * 0.4 * grown, 0), 'ink');
        spots.forEach(([x, y]) => pen.line(cx, cy, lerp(cx, x, 0.9), lerp(cy, y, 0.9), spoke, 'ink'));
        spots.forEach(([x, y], i) => { const [nx, ny] = spots[(i + 1) % SKIN]; const lit = skin[i].lit; pen.line(x, y, nx, ny, 1.7 + lit * 0.5, pen.heat(lit)); });
        comers.forEach((one, i) => {
          if (one.x === null) { pen.none(2); return; }
          const seen = back(clamp(one.since / 0.35 + (one.in ? 1 : 0))) * (one.in ? 1 - part(one.since, 6.4, 7) : 1);
          pen.shape(one.ok ? 0 : [1, 2, 4][i % 3], one.x, one.y, (one.ok ? 3 : 3.2) * seen, one.ok ? 'paper' : 'ink', 1, one.turn);
          pen.disc(one.x, one.y, one.ok && one.in ? 1.3 * seen : 0, 'own');
        });
        pen.ring(px, py, 3.6 * (counts > 0.05 ? 1 : 0), 1.2 * counts, 'paper', presses > 0 ? 1 : 0.6);
      },
    };
  },
};

export default [sources, actions, orchestra, limits];
