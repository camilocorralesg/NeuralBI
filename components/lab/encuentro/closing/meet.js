import { clamp, easeOut, lerp, smooth } from '../../base/clock';
import { lamps } from '../../base/colours';
import { alive, POSES } from '../hand/poses';
import { blend, solve } from '../hand/skeleton';
import { BLOCK_INK, createWorld, INK } from '../world';
import { CELLS, countOf, createFill, edgesOf, FILL, ORDER, WIDE } from './fill';

/** The symbol before it is filled: the same one, with no light. */
const EMPTY = lamps({ uDark: '#060b08', uMid: '#0a130e', uTint: '#0f1d15', uWhite: '#1b2a20', uEdge: '#3a5c49', uWarm: '#0e1a13', uCoral: '#0b1510' });
/** How each arm comes, `[yaw, pitch, roll]`: flatter than in the opening, for the form is under them. */
const TURNS = { robot: [-0.12, 0.2, 0.25], person: [0.12, 0.2, 0.3] };
/** Seconds: what each hand and the symbol take to come, what a block takes from the letters to its place, and when both fingers get to it. */
const [COMES, FLIES, MEETS] = [1.9, 0.72, 0.2];
/** Once it is done, how long the fingers are still on it, and what they take to leave it, in seconds. */
const [HOLDS, LEAVES] = [1.1, 1.5];
/** What it throws on the hands once it is whole is greener than its own light: lime on skin is olive. */
const GLOW = [0.2, 0.62, 0.26];
const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const near = (from, to, dt, rate) => from + (to - from) * (1 - Math.exp(-dt * rate));

/**
 * Where everything is, in CSS pixels, in a section of `width` by `height` where the picture has the place `box` (`[left, top, width,
 * height]`): the same hands and the same dots of the opening, with the symbol between them.
 */
export function placeOf({ width, height, box: [left, top, wide, high] }) {
  const thin = width < 760;
  const size = clamp(Math.min(high * (thin ? 0.7 : 0.72), width * (thin ? 0.36 : 0.215)), 96, 360);
  const heart = [left + wide / 2, top + high * 0.5];
  const unit = Math.min(width / (thin ? 124 : 147.45), high / (thin ? 34 : 40));
  const pitch = clamp(unit * 0.42, 2.3, 5.2);
  const line = Math.sqrt(3) / 2;
  const [columns, rows] = [Math.ceil(width / pitch) + 2, Math.ceil(height / (pitch * line)) + 1];
  return {
    width, height, tall: 0, unit, mm: unit * 0.288, heart, size, half: (size * WIDE) / 2,
    // How far from the symbol the fingers wait, and how near they get when everything is written.
    far: unit * (thin ? 4.6 : 7.4), close: unit * 2.2,
    robot: heart, person: heart, turns: { robot: [TURNS.robot, TURNS.robot], person: [TURNS.person, TURNS.person] },
    grid: { pitch, line, columns, rows, start: [(width - columns * pitch) / 2, (height - rows * pitch * line) / 2] },
  };
}

/**
 * The closing, with the hands of the opening. `begin()` lets them come; `write(share, from)` puts as many blocks as what is written is
 * worth, that fly from where the letters are; `wait()` brings the hands near; `touch()` makes them touch the symbol, that lights up
 * whole; `back()` takes them away again. `done()` is what comes after `touch()`: they are already on the symbol, that is whole, and leave it lit.
 * Null without a graphics card.
 */
export function createMeet({ root, host, picture }) {
  const cells = CELLS.map(() => ({ on: false, wait: 0, k: 0, from: [0, 0], lit: 0 }));
  let [began, start, state, clock, share, gap, fills] = [false, null, 'edit', 0, 0, null, null];

  const put = (count, from, wait) => {
    let j = 0;
    ORDER.forEach((id, i) => {
      const one = cells[id];
      const on = i < count;
      if (on && !one.on) { one.from = from; one.wait = j * wait; j += 1; }
      one.on = on;
    });
  };
  const made = createWorld({
    root, stage: root, host, print: true, programs: { fill: FILL },
    layoutOf: (page) => {
      const [home, box] = [root.getBoundingClientRect(), picture.getBoundingClientRect()];
      return placeOf({ width: page.width, height: page.height, box: [box.left - home.left, box.top - home.top, box.width, box.height] });
    },
    make: (world) => {
      const { film, gl } = world;
      fills = film && createFill(gl);
      return {
        frame(page) {
          if (!film) return;
          const { time, dt, still, near: over, at, call } = page;
          const { layout } = world;
          if (began && start === null && film.live && world.hands.ready) start = time;
          const after = state === 'done';
          const held = start === null ? 0 : time - start;
          const lived = still || after ? 99 : held;
          if (!still) clock += dt;
          const met = after ? (still ? 1 : 1 - smooth(HOLDS, HOLDS + LEAVES, held)) : state === 'touch' ? (still ? 1 : easeOut(clamp(clock / MEETS))) : 0;
          const since = after ? 9 : state === 'touch' ? (still ? 9 : clock - MEETS) : -1;

          // The fingers are nearer the more is written, wait beside it while it goes, and touch it at the end.
          const wants = state === 'touch' || (after && met > 0.99) ? -layout.unit * 0.5 : after ? lerp(layout.close * 1.5, -layout.unit * 0.5, met) : state === 'wait' ? layout.close * 0.6 : lerp(layout.far, layout.close, share);
          gap = still || after || gap === null ? wants : near(gap, wants, dt, state === 'touch' ? 15 : 3.4);
          const come = easeOut(clamp(lived / COMES));
          const leans = over * (1 - met);
          const list = ['robot', 'person'].map((who, i) => {
            const side = i ? 1 : -1;
            const drift = still ? [0, 0] : [Math.sin(time * (0.43 - i * 0.06) + i * 2) * layout.unit * 0.5, Math.sin(time * 0.7 - side) * layout.unit * 0.5].map((v) => v * (1 - met));
            const pose = alive(who, blend(POSES[who].reach, POSES[who].touch, Math.max(share * 0.7, met)), still ? 0.6 : time, { calm: met, aim: clamp((at.y - 0.5) * 2, -1, 1) * leans });
            const turn = layout.turns[who][0].map((v, k) => v + [(at.x - 0.5) * 0.16, (at.y - 0.5) * -0.1 * side, 0][k] * leans);
            const tip = [
              layout.heart[0] + side * (layout.half + gap + (1 - come) * layout.unit * 46) + drift[0] + (at.x - 0.5) * leans * layout.unit * 1.4,
              layout.heart[1] + (i ? -0.06 : -0.12) * layout.size + drift[1] + side * (1 - come) * layout.unit * 7 + (at.y - 0.5) * leans * layout.unit * 2,
              0,
            ];
            return {
              who, rows: solve(who, pose, { turn, size: layout.mm, at: tip }), size: layout.mm, side,
              lamp: i ? [-0.34, -0.86, 0.4] : [0.4, -0.84, 0.36],
              haze: i ? [page.width - layout.unit * 6, 0, 0, layout.unit * 13] : [layout.unit * 6, 0, Math.PI, layout.unit * 13],
            };
          });

          // Each block goes from the letters to its place; what is in its place lights up from the middle.
          const there = (j) => cells[j].on && cells[j].k >= 1;
          cells.forEach((one, i) => {
            const to = one.on ? 1 : 0;
            if (still) one.k = to;
            else if (one.on && one.wait > 0) one.wait -= dt;
            else one.k = one.on ? Math.min(one.k + dt / FLIES, 1) : Math.max(one.k - dt / 0.35, 0);
            one.lit = still ? to : near(one.lit, one.k >= 1 ? 1 : 0, dt, 5);
            const k = one.on ? smooth(0, 1, one.k) : one.k;
            fills.put(i, k, one.on ? one.from : layout.heart, one.lit, one.k >= 1 ? edgesOf(i, there) : 4095);
          });

          const flash = still || since < 0 ? 0 : Math.exp(-since * 4.2);
          const whole = since < 0 ? 0 : smooth(0, 0.5, since);
          const wakes = smooth(0.6, 1.9, lived);
          const breath = 1 + (still ? 0 : 0.12 * Math.sin(time * 1.9)) + call * 0.6;
          const heat = wakes * breath * lerp(0.5 + share * 0.45, 1.5, whole);
          const turn = mixed(world.turn(page), [0, 0], still ? met : smooth(0, 1, met) * 0.86);
          const paint = {
            paint: ({ scene }) => {
              world.light(list, { heat: lerp(heat * 0.62, 1.5, Math.max(whole * 0.5, flash)), tone: mixed(INK.uLamp, GLOW, whole), reach: layout.size * lerp(0.66, 0.95, whole), pulse: 0.8 + 0.7 * Math.max(share * 0.6, whole) });
              scene.aim();
              world.back({ heat, flash: flash * 1.25 });
              if (whole < 1) world.symbol(page, { ink: EMPTY, heat: 0, turn, size: 1 + flash * 0.05, apart: Math.max(1 - easeOut(clamp((lived - 0.4) / 1.5)), 0) });
              film.ink.fill.use({ ...BLOCK_INK, uHeart: [...layout.heart, layout.size * (1 + flash * 0.05), 0], uView: [page.width, page.height], uTurn: turn, uCell: fills.cell, uLift: layout.size * 0.32, uHeat: heat * smooth(0.9, 1.5, lived), uTime: still ? 0.2 : time, uLine: 1.25 * film.scale });
              fills.draw();
              world.dots(page, { shown: clamp(lived / COMES) * 1.1 });
            },
            values: world.values(page, { rays: wakes * (0.16 + share * 0.2) + whole * 0.5 + flash * 0.9, dotted: true }),
            pictures: { uDots: world.hands.dots.texture },
          };
          film.draw(paint, dt);
        },
      };
    },
  });
  if (!made.world.film) { made.destroy(); return null; }
  put(countOf(0), [0, 0], 0);
  cells.forEach((one) => { one.k = one.on ? 1 : 0; one.lit = one.k; });
  return {
    setMotion: made.setMotion,
    setLanguage: made.remeasure,
    show() {},
    begin() { began = true; made.world.nudge(); },
    write(next, from) { share = next; if (state === 'edit') put(countOf(next), from ?? made.world.layout.heart, 0.022); made.world.nudge(); },
    wait() { state = 'wait'; clock = 0; made.world.nudge(); },
    touch() { state = 'touch'; clock = 0; put(CELLS.length, made.world.layout.heart, 0.0015); made.world.nudge(); },
    done() { state = 'done'; share = 1; put(CELLS.length, made.world.layout.heart, 0); cells.forEach((one) => { one.k = 1; one.lit = 1; }); made.world.nudge(); },
    back() { state = 'edit'; clock = 0; put(countOf(share), made.world.layout.heart, 0); made.world.nudge(); },
    setCall: made.setCall,
    destroy: made.destroy,
  };
}
