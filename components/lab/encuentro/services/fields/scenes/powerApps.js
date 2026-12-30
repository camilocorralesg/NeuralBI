import { along, back, both, clamp, dice, left, lerp, mod, near, part, soft, spring } from './move';

/** Power Apps is made of blocks: they fit, they turn and they snap. What a drawing is given is said in `powerBi.js`. */

/** «Pantallas a su medida, con las reglas de su negocio detrás»: the screen changes and everything in it finds its place on the same grid. */
const [ACROSS, DOWN] = [17, 11];
/** Where each block goes, in parts of the screen: `[left, top, wide, tall]`. The header, the menu, the picture, the four cards and the button. */
const PHONE = [[0, 0, 1, 0.1], [0, 0.94, 1, 0.06], [0, 0.13, 1, 0.24], [0, 0.4, 1, 0.1], [0, 0.525, 1, 0.1], [0, 0.65, 1, 0.1], [0, 0.775, 0.46, 0.14], [0.54, 0.775, 0.46, 0.14]];
const TABLET = [[0, 0, 1, 0.14], [0, 0.19, 0.13, 0.81], [0.18, 0.19, 0.44, 0.48], [0.18, 0.72, 0.2, 0.28], [0.42, 0.72, 0.2, 0.28], [0.67, 0.19, 0.33, 0.25], [0.67, 0.49, 0.33, 0.25], [0.67, 0.79, 0.33, 0.21]];
const DESK = [[0.19, 0, 0.81, 0.13], [0, 0, 0.15, 1], [0.19, 0.19, 0.5, 0.45], [0.19, 0.7, 0.23, 0.3], [0.46, 0.7, 0.23, 0.3], [0.73, 0.19, 0.27, 0.2], [0.73, 0.44, 0.27, 0.2], [0.73, 0.7, 0.27, 0.3]];
const TONES = ['paper', 'deep', 'own', 'pale', 'pale', 'deep', 'deep', 'paper'];
const STAY = 2.3;
const screens = {
  many: ACROSS * DOWN + 4 + 2 + 8 * 3 + 5, still: 6.4,
  make() {
    const size = [spring(0, 150, 15), spring(0, 150, 15)];
    const blocks = PHONE.map((_, i) => PHONE[0].map(() => spring(0, 210 - i * 14, 19 - i * 0.4)));
    const lift = PHONE.map(() => 0);
    let shows = -1;
    let changed = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const [most, tall] = [Math.min(2 * w - 12, 118), Math.min(2 * h - 10, 88)];
        const sizes = [[tall * 0.54, tall], [Math.min(most, tall * 1.12), Math.min(tall, most) * 0.86], [most, Math.min(tall, most * 0.6)]];
        const turn = [0, 1, 2, 1][Math.floor(t / STAY) % 4];
        // Whoever has the corner makes the screen as big as they want, and it still snaps to the grid.
        const [px, py] = [clamp(Math.abs(at[0]) * 2 + 2, 34, most), clamp(Math.abs(at[1]) * 2 + 2, 34, tall)];
        const goal = counts > 0.4 ? [px, py] : sizes[turn];
        const fits = goal[0] < goal[1] * 0.8 ? 0 : goal[0] < goal[1] * 1.45 ? 1 : 2;
        if (fits !== shows) { shows = fits; changed = t; }
        const plan = [PHONE, TABLET, DESK][shows];
        const [fw, fh] = size.map((side, k) => Math.max(side.go(goal[k] * part(t, 0, 0.1), dt), 0));
        const [gx, gy] = [(2 * w) / ACROSS, (2 * h) / DOWN];
        const flash = left(t, changed, 0.9);
        const edges = [-fw / 2, fw / 2, -fh / 2, fh / 2];
        // The rules: a grid that is there before the screen and after it. Where the edges go by, it lights up.
        for (let i = 0; i < ACROSS * DOWN; i += 1) {
          const [x, y] = [((i % ACROSS) + 0.5) * gx - w, (Math.floor(i / ACROSS) + 0.5) * gy - h];
          const close = Math.max(...edges.slice(0, 2).map((edge) => Math.exp(-(((x - edge) / 2.4) ** 2))), ...edges.slice(2).map((edge) => Math.exp(-(((y - edge) / 2.4) ** 2))));
          pen.disc(x, y, (0.55 + close * 0.75) * part(t - dice(i) * 0.3, 0, 0.4, back), pen.mix('track', 'paper', close));
        }
        edges.slice(0, 2).forEach((x) => pen.line(x, -h, x, h, 0.55, 'paper', 0.35 + flash * 0.65));
        edges.slice(2).forEach((y) => pen.line(-w, y, w, y, 0.55, 'paper', 0.35 + flash * 0.65));
        pen.box(0, 0, fw, fh, 5, 'ink');
        pen.frame(0, 0, fw + (1 - flash) * 14, fh + (1 - flash) * 14, 6 + (1 - flash) * 6, 1.2 * flash, 'paper', flash);
        const pad = Math.min(fw, fh) * 0.075;
        plan.forEach((seat, i) => {
          const [x, y, bw, bh] = seat.map((v, k) => blocks[i][k].go(v, dt));
          const [iw, ih] = [fw - pad * 2, fh - pad * 2];
          const [cx, cy] = [(x + bw / 2) * iw - iw / 2, (y + bh / 2) * ih - ih / 2];
          const over = counts * (Math.abs(at[0] - cx) < (bw * iw) / 2 && Math.abs(at[1] - cy) < (bh * ih) / 2 ? 1 : 0);
          lift[i] = near(lift[i], over, dt, 12);
          const grown = back(clamp((t - 0.25 - i * 0.05) / 0.5), 1);
          const [ww, hh] = [Math.max(bw * iw, 0) * grown, Math.max(bh * ih, 0) * grown];
          pen.box(cx, cy, ww, hh, 1.8, pen.mix(TONES[i], 'paper', lift[i] * 0.6));
          // What each block has in it: a mark and a line, that also find their place.
          const small = Math.min(hh * 0.28, ww * 0.16, 3);
          const long = ww - small * 7;
          if (i === 2) { pen.disc(cx, cy, Math.min(hh, ww) * 0.32, 'ink'); pen.quarter(cx, cy, Math.min(hh, ww) * 0.3, t * 0.9, 'paper'); } else {
            const stands = hh > ww * 1.5;
            pen.disc(stands ? cx : cx - ww / 2 + small * 2.2, stands ? cy - hh / 2 + small * 2.6 : cy, small, i === 1 || i > 4 && i < 7 ? 'own' : 'ink');
            pen.box(stands ? cx : cx + small * 1.4, stands ? cy + small : cy, stands ? small * 1.1 : Math.max(long, 0), stands ? hh * 0.4 : small * 0.9, small, i === 1 || i > 4 && i < 7 ? 'own' : 'ink', 0.85);
          }
        });
        const [hx, hy] = [fw / 2, fh / 2];
        const held = back(clamp((t - 0.6) / 0.4));
        pen.disc(hx, hy, 3.4 * held, 'paper');
        pen.ring(hx, hy, 3.4 * held, 1.3, 'ink');
        pen.arrow(hx + 5.6, hy + 6.4, 5.4 * held, 'ink');
        pen.arrow(hx + 5.6, hy + 6.4, 4 * held, 'paper');
        pen.none(1);
      },
    };
  },
};

/** «Hacemos la pieza a la medida»: the standard square does not go into the gap. One is cut for it, it fits, and the whole wall comes to life. */
const CELLS = [15, 9];
const MADE = 9.2;
const wall = {
  many: CELLS[0] * CELLS[1] * 2 + 7, still: 5.2,
  make() {
    const turned = Array.from({ length: CELLS[0] * CELLS[1] }, () => 0);
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const now = mod(t, MADE);
        const size = Math.max((2 * h) / 7, (2 * w) / 13, Math.min(w, h) / 3.35);
        const fits = 3.35;
        const [fade, wake] = [MADE - 1.7, (far) => part(now, fits + far * 0.013, fits + 0.5 + far * 0.013, back) * (1 - part(now, MADE - 1.7 + far * 0.008, MADE - 1.2 + far * 0.008))];
        for (let i = 0; i < CELLS[0] * CELLS[1]; i += 1) {
          const [c, r] = [(i % CELLS[0]) - 7, Math.floor(i / CELLS[0]) - 4];
          const [x, y] = [(c + 0.5) * size, (r + 0.5) * size];
          // The gap is two by two, and at one of its corners there is something round.
          if (c >= -1 && c < 1 && r >= -1 && r < 1) { pen.none(2); continue; }
          const far = Math.hypot(x, y);
          const lives = clamp(wake(far), 0, 1.15);
          const luck = dice(i * 7 + 3);
          const close = counts * Math.exp(-(((x - at[0]) ** 2 + (y - at[1]) ** 2) / (size * 1.1) ** 2));
          turned[i] = near(turned[i], close > 0.35 ? 1 : 0, dt, 7);
          // Now and then a wave turns every piece a quarter round.
          const waves = Math.floor((now - fits - 1 - (c + r + 11) * 0.05) / 1.15);
          const step = now > fits + 1 ? Math.max(waves, 0) + part((now - fits - 1 - (c + r + 11) * 0.05) / 1.15 - Math.max(waves, 0), 0, 0.5, back) : 0;
          const looks = (Math.floor(luck * 4) + Math.min(step, 4) + turned[i] + (1 - Math.min(lives, 1)) * 1.5) * (Math.PI / 2);
          const pair = [['ink', 'pale'], ['paper', 'ink'], ['deep', 'own'], ['pale', 'deep'], ['ink', 'paper']][Math.floor(dice(i * 13 + 5) * 5)];
          const grown = part(t - far * 0.004, 0, 0.45, back);
          const whole = lerp(size * 0.86, size + 0.12, Math.min(lives, 1)) * grown * (1 - close * 0.1 * (1 - Math.min(lives, 1)));
          pen.box(x, y, whole, whole, lerp(size * 0.14, 0, lives), pen.mix('track', pair[0], lives));
          pen.quarter(x, y, whole * lives, looks, pair[1]);
        }
        // What there is at the corner of the gap: that is why nothing standard fits.
        const g = size;
        const round = g * 0.98;
        const grown = part(t, 0.1, 0.5, back);
        pen.quarter(-g / 2, -g / 2, round * grown, 0, 'ink');
        // The standard one comes, hits it twice and goes back; the one that is cut for it goes in.
        const tries = part(now, 0.7, 1.05, both) - part(now, 1.08, 1.4) * 0.45 + part(now, 1.4, 1.62, both) * 0.45 - part(now, 1.66, 2.1);
        const cut = part(now, 2.2, 2.85, both) * (1 - part(now, MADE - 0.6, MADE - 0.2));
        const goes = part(now, 2.95, fits, (v) => clamp(v) ** 3) - part(now, MADE - 1.1, MADE - 0.6, both);
        const above = g * 3.1;
        const hit = left(now, 1.05, 0.3) + left(now, 1.62, 0.36);
        const y = lerp(-above, tries > 0.02 && goes < 0.01 ? -g * 1.82 : 0, Math.max(tries, goes));
        const tips = goes < 0.01 ? soft(tries * 2 - 1) * 0.17 : 0;
        const shake = Math.sin(now * 60) * hit * 1.3;
        const side = g * 2 * 0.97 * part(t, 0.2, 0.6, back);
        const free = 1 - clamp(goes);
        pen.box(shake + 1.2 * free, y + 1.8 * free, side, side, g * 0.1, 'ink', 0.22 * free, tips);
        pen.bite(shake, y, side, g * 0.08, (round + g * 0.09) * cut, 'paper', 1, tips + hit * 0.04);
        const seen = part(now, fits + 0.1, fits + 0.6, back) * (1 - part(now, fade, fade + 0.4));
        pen.disc(g * 0.3, g * 0.3, g * 0.42 * seen, 'ink');
        pen.tick(g * 0.3, g * 0.3, g * 0.3 * seen, g * 0.1 * seen, 'paper');
        // Where it is hit, it says so.
        pen.ring(-g * 0.4, -g * 0.95, g * (0.3 + (1 - hit) * 0.9), 1.4 * Math.min(hit, 1), 'ink', Math.min(hit, 1));
        const snap = left(now, fits, 0.8);
        pen.frame(0, 0, g * 2 + (1 - snap) * g * 1.6, g * 2 + (1 - snap) * g * 1.6, g * 0.3, 1.8 * snap, 'paper', snap);
      },
    };
  },
};

/** «Una sola base, conectada a los sistemas que ya usa»: what one system says goes into the base and comes out in all the others, in the shape of each. */
const SIDES = 8;
const BEAT = 1.9;
const RECORDS = 30;
const base = {
  many: SIDES * 8 + 1 + RECORDS * 2, still: 2.42,
  make() {
    let from = 0;
    let since = -9;
    let turn = -1;
    const lift = Array.from({ length: SIDES }, () => 0);
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const wide = Math.min(w - 2, 92);
        const thick = h > 50 ? 11 : 8.4;
        const r = Math.min(((2 * wide) / 4) * 0.36, (h - thick) * 0.3, 11);
        const seats = Array.from({ length: SIDES }, (_, i) => { const up = i < 4 ? -1 : 1; return { x: ((i % 4) + 0.5 - 2) * ((2 * wide - 4) / 4), up }; });
        const next = Math.floor(Math.max(t - 1.6, 0) / BEAT);
        if (t > 1.6 && next !== turn) { turn = next; since = 1.6 + next * BEAT; from = counts > 0.4 ? seats.reduce((best, { x, up }, i) => { const off = (one) => Math.hypot(one.x - at[0], one.up * (thick + r) - at[1]); return off({ x, up }) < off(seats[best]) ? i : best; }, 0) : [0, 6, 3, 5, 1, 7, 2, 4][next % SIDES]; }
        const now = t - since;
        const [enters, runs, leaves] = [part(now, 0, 0.34, both), part(now, 0.3, 0.86, both), part(now, 0.84, 1.2, both)];
        const start = seats[from];
        const rest = thick + r + 2.6;
        // The systems come in with their plugs, one after another.
        const places = seats.map(({ x, up }, i) => {
          const comes = part(t, 0.2 + dice(i + 31) * 0.8, 0.75 + dice(i + 31) * 0.8, back);
          lift[i] = near(lift[i], counts > 0.4 && Math.hypot(at[0] - x, at[1] - up * rest) < r * 1.4 ? 1 : 0, dt, 12);
          return { x, y: up * (lerp(h + r * 2, rest, comes) + lift[i] * 1.2), up, comes };
        });
        places.forEach(({ x, y, up }) => { pen.box(x - r * 0.34, y - up * (r + 1.4), r * 0.3, 6.4, 0.6, 'deep'); pen.box(x + r * 0.34, y - up * (r + 1.4), r * 0.3, 6.4, 0.6, 'deep'); });
        const beat = left(now, 0.3, 0.5) * 0.7 + left(now, 0.84, 0.5) * 0.7;
        pen.box(0, 0, (2 * w - 4) * part(t, 0, 0.55, back), thick * 2 + beat * 1.6, 5, 'ink');
        // What it keeps: a record after another, that light up as the news goes by.
        for (let i = 0; i < RECORDS * 2; i += 1) {
          const x = ((i % RECORDS) + 0.5) * ((2 * w - 12) / RECORDS) - w + 6;
          const news = now > 0.28 && now < 1.3 ? Math.exp(-(((Math.abs(x - start.x) - runs * 1.1 * Math.max(...seats.map((one) => Math.abs(one.x - start.x)))) / 7) ** 2)) * (1 - part(now, 0.8, 1.2)) : 0;
          pen.box(x, (i < RECORDS ? -1 : 1) * thick * 0.52, ((2 * w - 12) / RECORDS) * 0.66 * part(t - Math.abs(x) * 0.005, 0.3, 0.7, back), thick * 0.4, 0.7, pen.mix('deep', 'paper', news), 0.5 + news * 0.5);
        }
        // What goes along inside, from where it came in to each of the places it goes out by.
        for (let i = 0; i < SIDES; i += 1) {
          const x = lerp(start.x, seats[i].x, runs);
          const seen = now > 0.28 && now < 0.92 ? 1 : 0;
          const back_ = lerp(start.x, seats[i].x, Math.max(runs - 0.3, 0));
          pen.line(back_, 0, x, 0, seen * 3, 'own', 0.9);
          pen.box(x, 0, seen * 4.4, seen * 4.4, 1, 'paper', 1, runs * Math.PI);
        }
        places.forEach(({ x, y, up, comes }, i) => {
          const gives = i === from ? left(now, 0, 0.4) : 0;
          const takes = i === from ? 0 : left(now, 1.08, 0.6);
          const pulse = Math.sin(Math.max(gives, takes) * Math.PI) * 0.12;
          pen.shape(i % 6, x, y, r * (1 + pulse), i < 4 ? 'ink' : 'deep', comes > 0 ? 1 : 0, i % 6 === 3 ? t * 0.4 : 0);
          // Its light: it is on as long as it knows the last thing that was said.
          const knows = i === from ? 1 : 1 - left(now, 0, 1.08) * (now < 1.08 ? 1 : 0);
          pen.shape(i % 6, x, y, r * 0.42 * (now > 0 ? clamp(knows) : 0.0), 'paper', 1, i % 6 === 3 ? t * 0.4 : 0);
          pen.ring(x, y, r * (1.15 + (1 - takes) * 0.7), 1.3 * takes, 'paper', takes);
          const [a, b] = [y - up * r * 0.4, 0];
          pen.shape(i % 6, x, i === from ? lerp(a, b, enters) : lerp(b, a, leaves), (i === from ? (now >= 0 && now < 0.36 ? 1 : 0) : now > 0.84 && now < 1.2 ? 1 : 0) * 2.8, 'paper');
        });
      },
    };
  },
};

/** «Sigue trabajando sin señal y se pone al día al volver»: the work goes on, piles up in order and, when the signal is back, it all goes out at once. */
const [WORK, WAVES] = [34, 6];
const offline = {
  many: WAVES * 2 + 1 + 4 + WORK + 3, still: 5.5,
  make() {
    const work = Array.from({ length: WORK }, () => ({ on: false, x: 0, y: 0, pace: 0, seat: -1, born: 0 }));
    const waves = Array.from({ length: WAVES }, () => 0);
    let made = 0;
    let freed = 0;
    let cut = 0;
    return {
      draw(pen, { t, dt, w, h, at, near: counts }) {
        const { long, wide, way, of } = along({ w, h });
        const body = Math.min(wide * 0.36, 15);
        const start = -long + body + 2;
        const [reach] = of(at);
        // It goes by itself, and whoever is over the waves is who cuts them, for a while.
        const covers = counts > 0.4 && reach > start + body;
        cut = covers ? cut + dt : 0;
        const online = covers ? cut % 5 > 3.4 : mod(t, 8.4) < 2.6 || mod(t, 8.4) > 6;
        const [first, gap] = [start + body + 7, (long - start - body - 9) / (WAVES - 0.4)];
        const SIDE = 4;
        const seatOf = (n) => [first + 1.5 + Math.floor(n / SIDE) * 7.4, ((n % SIDE) - (SIDE - 1) / 2) * 7.4];
        const seats = work.filter(({ on, seat }) => on && seat >= 0).length;
        const full = seats >= 20;
        if (dt) {
          if (t - made > (online ? 0.3 : 0.15) && t > 0.5 && !full) {
            const free = work.find(({ on }) => !on);
            if (free) { Object.assign(free, { on: true, x: start, y: 0, pace: 0, seat: online && !seats ? -1 : seats, born: t }); made = t; }
          }
          // When it is back they go out in the order in which they were made.
          if (online && seats && t - freed > 0.055) {
            const [next] = work.filter(({ on, seat }) => on && seat >= 0).sort((a, b) => a.born - b.born);
            next.seat = -1; next.pace = 90; freed = t;
          }
          work.forEach((one) => {
            if (!one.on) return;
            if (one.seat >= 0) { const [sx, sy] = seatOf(one.seat); one.x = near(one.x, sx, dt, 7); one.y = near(one.y, sy, dt, 7); return; }
            one.pace = near(one.pace, 62, dt, 2.4);
            one.x += one.pace * dt;
            one.y = near(one.y, 0, dt, 6);
            if (one.x > long + 6) one.on = false;
          });
        }
        waves.forEach((_, i) => { waves[i] = near(waves[i], online ? 1 : 0, dt, online ? 13 - i * 1.3 : 6 + i * 1.6); });
        const [cx, cy] = way(start, 0);
        const looks = Math.atan2(...way(1, 0).reverse());
        const back_ = part(t, 0, 0.5, back);
        waves.forEach((on, i) => pen.arc(cx, cy, first - start + 1 + i * gap, 1.1, looks, 0.62 * back_, 'track'));
        waves.forEach((on, i) => {
          const r = first - start + 1 + i * gap;
          // What goes by lights each wave.
          const hit = work.reduce((most, one) => (one.on && one.seat < 0 ? Math.max(most, 1 - Math.abs(one.x - start - r) / 5) : most), 0);
          pen.arc(cx, cy, r, 4.6 * on * back_, looks, 0.62 * on, pen.heat(hit));
        });
        pen.box(cx, cy, body * 2 * back_, body * 2 * back_, body * 0.34, 'ink');
        // It never stops: four blocks that change places, with signal and without it.
        for (let i = 0; i < 4; i += 1) {
          const k = i + Math.floor(t / 0.6) + part(mod(t, 0.6), 0, 0.42, both);
          const corner = (n) => [[-1, -1], [1, -1], [1, 1], [-1, 1]][mod(Math.floor(n), 4)];
          const [a, b] = [corner(k), corner(k + 1)];
          const s = body * 0.4;
          pen.box(cx + lerp(a[0], b[0], mod(k, 1)) * s, cy + lerp(a[1], b[1], mod(k, 1)) * s, body * 0.62 * back_, body * 0.62 * back_, body * 0.12, i ? 'own' : 'paper');
        }
        work.forEach((one) => {
          const [x, y] = way(one.x, one.y);
          const grown = one.on ? back(clamp((t - one.born) / 0.3)) * (1 - soft((one.x - long + 8) / 6)) : 0;
          pen.box(x, y, 6 * grown, 6 * grown, 1.3, one.seat >= 0 ? 'ink' : 'paper');
        });
        // What says that there is no signal.
        const off = clamp(1.08 - waves[0] * 1.12);
        const [sx, sy] = way(lerp(first, long, 0.62) + 6, 0);
        pen.disc(sx, sy, 8.4 * back(off), 'paper');
        pen.line(sx - 3 * off, sy - 3 * off, sx + 3 * off, sy + 3 * off, 2.2 * off, 'ink');
        pen.line(sx + 3 * off, sy - 3 * off, sx - 3 * off, sy + 3 * off, 2.2 * off, 'ink');
      },
    };
  },
};

export default [screens, wall, base, offline];
