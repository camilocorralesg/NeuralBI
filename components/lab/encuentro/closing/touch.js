import { clamp, lerp } from '../../base/clock';
import { blocks } from '../symbol';

const ROWS = 21;
const dice = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
const near = (at, to, dt, rate) => at + (to - at) * (1 - Math.exp(-dt * rate));

/** The symbol in blocks, from its middle: `[across, down, isVolt]`, and the order they are put in, that goes up from the foot. */
const { columns, pieces } = blocks(ROWS);
export const CELLS = pieces.flatMap((row, r) => row.flatMap((piece, c) => (piece < 0 ? [] : [[c - (columns - 1) / 2, r - (ROWS - 1) / 2, piece < 3]])));
export const ORDER = CELLS.map(([, y], i) => [i, -y + dice(i) * 7]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
/** The pictures of the hands: their size and where the tip of the index finger is in them, in their own pixels. */
export const HANDS = { robot: { w: 786, h: 672, tip: [777, 385] }, person: { w: 755, h: 540, tip: [28, 86] } };
/** The tones of a block: its place, put, and once both hands have touched the symbol. */
const [EMPTY, PUT, VOLT, WHITE] = ['#252d26', '#a4ada2', '#c6ff34', '#ffffff'];

/** Where the symbol is and how big, and the hands: on a wide place each one comes in from its edge; on a narrow one only the fingers fit. */
export function planOf({ width, height, x, y }) {
  const thin = width < 760;
  const cell = clamp(Math.min(height / 26, width / (thin ? 60 : 128)), 5.6, 13);
  const half = (columns * cell) / 2;
  const [far, close] = [cell * 8.6, cell * 2.6];
  // Even when they touch it, the arms still come from outside.
  const arm = Math.min(HANDS.robot.tip[0], HANDS.person.w - HANDS.person.tip[0]);
  const scale = clamp((x - half + cell) / arm, thin ? 0.34 : 0.4, 1.3);
  return { x, y, cell, half, far, close, scale };
}

/**
 * The symbol between the two hands. `write(share, from)` puts as many blocks as what is written is worth, that come from the field; `wait()`
 * brings the hands near; `touch()` makes them touch it, and it lights up whole; `back()` takes them away again.
 */
export function createTouch({ place, canvas, robot, person, still = false }) {
  const pen = canvas.getContext('2d');
  const cells = CELLS.map(([cx, cy, volt], i) => ({ cx, cy, volt, i, on: false, wait: 0, k: 0, from: [0, 0] }));
  let [plan, run, last, on, dirty, time, gap, state, clock, share, born, lean, aim] = [null, 0, 0, false, true, 0, 0, 'edit', 0, 0, 0, 0, 0];

  function fit() {
    const box = place.getBoundingClientRect();
    const home = canvas.getBoundingClientRect();
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(home.width * density);
    canvas.height = Math.round(home.height * density);
    pen.setTransform(density, 0, 0, density, 0, 0);
    plan = planOf({ width: home.width, height: box.height, x: box.left - home.left + box.width / 2, y: box.top - home.top + box.height / 2 });
    [[robot, HANDS.robot], [person, HANDS.person]].forEach(([hand, { w }]) => { hand.style.width = `${(w * plan.scale).toFixed(1)}px`; });
    if (!gap) gap = plan.far;
    dirty = true;
    if (still) finish();
    paint();
  }
  /** How far the hands are from the symbol: nearer the more is written, and touching it when it has gone. */
  const wants = () => {
    if (state === 'touch') return clock < 0.16 ? plan.close * 0.9 : -plan.cell * 0.2;
    if (state === 'wait') return plan.close * 1.5;
    return lerp(plan.far, plan.close, share);
  };
  const hands = () => {
    const arrive = 1 - (1 - clamp((time - 0.35) / 1.3)) ** 3;
    const away = still ? 0 : (1 - arrive) * plan.scale * 620;
    const quiet = still || state !== 'edit' ? 0 : plan.cell * 0.4;
    const [one, two] = [Math.sin(time * 1.1) * quiet + lean, Math.sin(time * 1.1 + 1.9) * quiet - lean];
    const reach = plan.half + gap + away;
    robot.style.transform = `translate(${(plan.x - reach - HANDS.robot.tip[0] * plan.scale).toFixed(2)}px, ${(plan.y - plan.cell - HANDS.robot.tip[1] * plan.scale + one).toFixed(2)}px)`;
    person.style.transform = `translate(${(plan.x + reach - HANDS.person.tip[0] * plan.scale).toFixed(2)}px, ${(plan.y + plan.cell - HANDS.person.tip[1] * plan.scale + two).toFixed(2)}px)`;
  };
  function paint() {
    if (!plan) return;
    hands();
    if (!dirty) return;
    const { x, y, cell, half } = plan;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    const size = cell * 0.84;
    const lit = state === 'touch' ? Math.max(clock - 0.24, 0) : 0;
    const square = (at, down, side, tone, alpha = 1) => { pen.globalAlpha = alpha; pen.fillStyle = tone; pen.fillRect(at - side / 2, down - side / 2, side, side); };
    cells.forEach(({ cx, cy, i, k }) => { const grown = clamp(born * 1.6 - dice(i + 9) * 0.6); if (k < 1 && grown > 0.02) square(x + cx * cell, y + cy * cell, size * grown, EMPTY); });
    cells.forEach(({ cx, cy, volt, k, from }) => {
      if (k <= 0) return;
      const go = ease(k);
      const [ax, ay] = [x + cx * cell, y + cy * cell];
      // The light goes in by the two fingertips and gets to the middle last.
      const far = Math.min(Math.hypot(cx * cell + half, cy * cell), Math.hypot(cx * cell - half, cy * cell)) / half;
      const light = clamp(lit * 3 - far * 1.5);
      square(lerp(from[0], ax, go), lerp(from[1], ay, go) - Math.sin(go * Math.PI) * cell * 2.6, size * (1 + 0.5 * Math.sin(light * Math.PI) + (1 - go) * 0.15), light > 0.35 ? (volt ? VOLT : WHITE) : PUT, clamp(k * 5));
    });
    pen.globalAlpha = 1;
  }
  const tick = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    last = now;
    time += dt;
    clock += dt;
    gap = near(gap, wants(), dt, state === 'touch' ? 22 : 5);
    lean = near(lean, aim * plan.cell * 1.3, dt, 4);
    const before = born;
    born = clamp((time - 0.3) / 0.9);
    dirty = dirty || born !== before || (state === 'touch' && clock < 1.8);
    cells.forEach((one) => {
      const to = one.on ? 1 : 0;
      if (one.k === to) return;
      dirty = true;
      if (one.on && one.wait > 0) { one.wait -= dt; return; }
      one.k = one.on ? Math.min(one.k + dt / 0.6, 1) : Math.max(one.k - dt / 0.35, 0);
    });
    paint();
    dirty = false;
    run = on ? requestAnimationFrame(tick) : 0;
  };
  const finish = () => { time = 9; born = 1; clock = 9; gap = wants(); lean = 0; cells.forEach((one) => { one.k = one.on ? 1 : 0; }); dirty = true; };
  const settle = () => { if (!plan) return; finish(); paint(); };
  /** Puts blocks or takes them away until there are as many as `count`. */
  const put = (count, from, wait) => {
    let j = 0;
    ORDER.forEach((id, i) => {
      const one = cells[id];
      const isOn = i < count;
      if (isOn && !one.on) { one.from = from; one.wait = j * wait; j += 1; }
      one.on = isOn;
    });
    if (still || !on) settle();
  };

  return {
    fit,
    write(next, from) { share = next; if (state === 'edit') put(Math.round(CELLS.length * next * 0.94), from ?? [plan?.x ?? 0, (plan?.y ?? 0) + 200], 0.024); },
    aim(to) { aim = to; },
    wait() { state = 'wait'; clock = 0; if (still || !on) settle(); },
    touch() { state = 'touch'; clock = 0; put(CELLS.length, [plan.x, plan.y + plan.cell * 16], 0.002); },
    back() { state = 'edit'; clock = 0; put(Math.round(CELLS.length * share * 0.94), [plan.x, plan.y], 0); },
    play(yes) { on = yes; cancelAnimationFrame(run); run = 0; last = 0; if (yes && plan && !still) run = requestAnimationFrame(tick); else if (!yes && still) settle(); },
    settle,
    end() { on = false; cancelAnimationFrame(run); },
    get state() { return state; },
    get count() { return cells.filter((one) => one.on).length; },
  };
}
