import { clamp, easeOut, follow, lerp, smooth } from '../base/clock';
import { lamps } from '../base/colours';
import { createFilm, join, SCREEN } from '../base/film';
import { inkOf } from '../base/places';
import { createScene } from '../base/scene';
import { createHands, HAND_PROGRAMS } from './hand/hands';
import { alive, POSES } from './hand/poses';
import { AIR, apart, CAMERA, roomOf } from './hand/room';
import { blend, solve } from './hand/skeleton';
import { BACK, DEVELOP, DOTS, LENS, SYMBOL, UNDER } from './shaders';
import { blocks, solid, STRIDE } from './symbol';

/** «Encuentro» in light. */
export const INK = lamps({ uGround: '#000000', uDark: '#06301f', uMid: '#12915a', uTint: '#b4f83a', uWhite: '#fbffe6', uEdge: '#d8ffa0', uWarm: '#e2ff8c', uCoral: '#58c46a', uLamp: '#a6f23c', uFaint: '#3c4a3f' });
const { uGround, uDark, uMid, uTint, uWhite, uEdge, uWarm, uCoral, uLamp, uFaint } = INK;
export const BLOCK_INK = { uDark, uMid, uTint, uWhite, uEdge, uWarm, uCoral };
/** The symbol is this many blocks tall. */
export const ROWS = 21;
const FINE = 4;
/** What the opening says, piece by piece: neither hand touches any of them. */
const WRITTEN = ['h1 span', 'p', '[data-cta]', 'li :is(img, span)'].map((piece) => `[data-mark="hero"] ${piece}`);
/** How each hand of the opening is turned, `[yaw, pitch, roll]`: while it waits and when the fingers touch. */
const TURNS = { robot: [[-0.12, 0.3, 0.25], [-0.12, 0.24, 0.25]], person: [[0.12, 0.46, 0.3], [0.12, 0.4, 0.3]] };
/**
 * As far as each hand gives way to the words, `[across, down, pitch]` in units and radians: on a wide screen and on a tall
 * one. The robot goes down and lies flatter under the button, or the other way over the products.
 */
const WAY = { robot: [[-3, 3, -0.1], [0, 5, -0.12]], person: [[9, -2, 0], [6, 2, 0]] };
/** In which order it tries: the least first. */
const SHARES = [0, ...Array.from({ length: 8 }, (_, i) => (i + 1) / 8).flatMap((share) => [share, -share])];
/** Moments of a hand that waits: by itself, and leaning towards a pointer in each corner of the screen. */
const MOMENTS = [
  ...[0, 2.9, 5.3, 8.1].map((time) => ({ time })),
  ...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => ({ time: i * 2.3, at: { x, y }, near: 1 })),
];

/**
 * Where everything goes in the opening, in CSS pixels: the symbol, both fingertips, how many pixels make a millimetre of
 * hand, and the dots. On a tall screen the hands stand one above the other, as in the fresco. `words` are the boxes of
 * what is written, `[left, top, right, bottom]`: each hand gives way until there is air between them. In `print` the dots are
 * finer and every other row is half a dot aside, as in a printed picture.
 */
export function compose(width, height, words = [], print = false) {
  const tall = clamp((1.15 - width / height) / 0.55);
  const low = clamp((580 - height) / 190) * (1 - tall);
  const unit = lerp(Math.min(width / 147.45, height * 0.0115), width / 92, tall);
  const tight = clamp((700 - height) / 130);
  const heart = [width / 2, height * lerp(lerp(0.655, 0.785, low), lerp(0.715, 0.77, tight), tall)];
  const size = Math.min(height * lerp(0.285, 0.25, low), unit * lerp(30, 32, tall));
  // How far above the symbol's middle the robot's finger points, and how far under it the person's.
  const [above, under] = [lerp(height * 0.06, size * 0.5 + unit * 15, tall), lerp(height * 0.022, size * 0.5 + unit * 5, tall)];
  const pitch = print ? clamp(unit * 0.42, 2.8, 5.2) : Math.max(unit * 0.62, 3.6);
  const line = print ? Math.sqrt(3) / 2 : 1;
  const [columns, rows] = [Math.ceil(width / pitch) + (print ? 2 : 1), Math.ceil(height / (pitch * line)) + 1];
  const layout = {
    width,
    height,
    tall,
    unit,
    // On the shortest phones the robot goes between the button and the products: the hands are a little smaller.
    mm: unit * lerp(0.288, 0.3 - 0.022 * tight, tall),
    heart,
    size,
    robot: [heart[0] + unit * lerp(-20.6, 8, tall), heart[1] - above],
    person: [heart[0] + unit * lerp(23.4, -5, tall), heart[1] + under],
    turns: TURNS,
    grid: { pitch, line, columns, rows, start: [(width - columns * pitch) / 2, (height - rows * pitch * line) / 2] },
  };
  return words.length ? ['robot', 'person'].reduce((from, who) => givingWay(from, who, words), layout) : layout;
}

/**
 * How a hand of the opening is held at a moment, `{ pose, turn, size, at }`, as `solve` takes it. `meet` takes both index
 * fingers to the middle, where they touch, and `out` takes the hand off the screen.
 */
export function holdOf(layout, who, { time = 0, still = false, at = { x: 0.5, y: 0.5 }, near = 0, call = 0 } = {}, { meet = 0, out = 0 } = {}) {
  const { heart, unit, mm, tall, height } = layout;
  const i = who === 'person' ? 1 : 0;
  const side = i ? -1 : 1;
  const here = near * (1 - meet);
  const rest = Math.max(call * 0.3 * (1 - meet), meet);
  const from = layout[who];
  const drift = still ? [0, 0] : [Math.sin(time * (0.43 - i * 0.06) + i * 2) * unit * 0.5, Math.sin(time * 0.7 + side) * unit * 0.45].map((v) => v * (1 - meet));
  // They meet in the middle: across on a wide screen, one coming down and the other up on a tall one.
  const touch = [heart[0] - side * mm * 1.5 * (1 - tall), heart[1] - side * mm * 1.5 * tall];
  const aim = clamp((at.y * height - from[1]) / (height * 0.4), -1, 1) * here;
  // Leaning towards the pointer turns the whole hand a little too.
  const lean = [(at.x - 0.5) * here * 0.16, (at.y - 0.5) * here * 0.1 * side, 0];
  const [waits, meets] = layout.turns[who];
  return {
    pose: alive(who, blend(POSES[who].reach, POSES[who].touch, Math.max(rest, call * 0.6)), still ? 0.6 : time, { calm: Math.max(meet, call), aim }),
    turn: waits.map((v, k) => lerp(v, meets[k], meet) + lean[k]),
    size: mm,
    at: [
      lerp(from[0], touch[0], rest) - side * out * unit * 44 + (at.x - 0.5) * here * unit * 1.6 + drift[0],
      lerp(from[1], touch[1], rest) - side * out * unit * 7 + (at.y - 0.5) * here * unit * 2.2 + drift[1],
      0,
    ],
  };
}

/** The same layout with one hand out of the way of the words: as little as it takes, or as far as it can go. */
function givingWay(layout, who, words) {
  const [x, y] = layout[who];
  const [waits, meets] = layout.turns[who];
  const [across, down, pitch] = WAY[who][0].map((v, i) => lerp(v, WAY[who][1][i], layout.tall));
  let best = { air: -Infinity };
  for (const share of SHARES) {
    const next = {
      ...layout,
      [who]: [x + across * layout.unit * share, y + down * layout.unit * share],
      turns: { ...layout.turns, [who]: [[waits[0], waits[1] + pitch * share, waits[2]], meets] },
    };
    const air = Math.min(...MOMENTS.map((moment) => {
      const room = roomOf(who, holdOf(next, who, moment));
      return Math.min(...words.map((box) => apart(room, [0, 0, 0], box, layout)));
    }));
    if (air > best.air) best = { air, next };
    if (air >= AIR) break;
  }
  return best.next;
}

function shapeOf(gl) {
  const corners = solid(blocks(ROWS), 0.17);
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  let at = 0;
  [3, 3, 2, 4, 2].forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, at * 4);
    at += size;
  });
  gl.bindVertexArray(null);
  return { shape, count: corners.length / STRIDE };
}

/**
 * The world of «Encuentro»: black, a robot's hand and a person's made of dots, and the symbol burning between them. The
 * opening is the same in its three variations; each one adds what happens after the fingers touch: `make(world)` gives
 * back `{ measure, frame, onDown }`, and draws with the pieces the world lends it. A section that has its own place for the same hands and
 * the same symbol gives its `layoutOf(state)`.
 */
export function createWorld({ root, stage, host, programs = {}, print = false, layoutOf, make }) {
  const film = createFilm(host, {
    programs: join({ ...HAND_PROGRAMS, back: [SCREEN, BACK], symbol: SYMBOL, dots: DOTS, under: [SCREEN, UNDER], lens: [SCREEN, LENS] }, programs),
    develop: DEVELOP,
    glow: [0.5, 0.8, 1, 0.9, 0.7],
    samples: 4,
    depth: true,
    cap: 2,
    most: 3.2e6,
    matt: true,
  });
  if (!film) stage.dataset.flat = 'true';
  const gl = film?.gl;
  let scene = null;
  const hands = film && createHands(film, { fine: FINE, onReady: () => scene?.nudge() });
  const made = film && shapeOf(gl);
  const world = {
    film, gl, hands, root, stage,
    layout: compose(1440, 900, [], print),
    born: null,
    ring: null,
    spin: 0,
    speed: 0,
    /** Asks for another frame, where the clock rests too. */
    nudge() { scene?.nudge(); },
    /** Seconds since the picture came on. */
    lived(state) { return state.still ? 99 : world.born === null ? 0 : state.time - world.born; },
    /**
     * The two hands of the opening. `meet` takes both index fingers to the middle, where they touch; `aside` takes the
     * hands off the screen again.
     */
    opening(state, { meet = 0, aside = 0 } = {}) {
      const { width } = state;
      const { unit, mm } = world.layout;
      const come = easeOut(clamp(world.lived(state) / 1.9));
      return ['robot', 'person'].map((who, i) => {
        const { pose, ...root } = holdOf(world.layout, who, state, { meet, out: 1 - come + aside });
        return {
          who,
          rows: solve(who, pose, root),
          size: mm,
          lamp: i ? [-0.34, -0.86, 0.4] : [0.4, -0.84, 0.36],
          side: i ? 1 : -1,
          haze: i ? [width - unit * 9, 0, 0, unit * 15] : [unit * 9, 0, Math.PI, unit * 15],
        };
      });
    },
    /** Lights the hands and leaves them ready to be drawn in dots. */
    light(list, { heat = 0, at = world.layout.heart, reach = world.layout.size * 0.62, pulse = 1, tone = uLamp } = {}) {
      const { width, height } = world.layout;
      hands.draw({ hands: list, eye: [width / 2, height / 2, ...CAMERA], heart: [at[0], at[1], at[2] ?? world.layout.unit * 5, reach], lamp: tone.map((v) => v * heat), glow: uTint.map((v) => v * 1.6), pulse, unit: world.layout.mm });
    },
    get grid() { const { grid } = world.layout; return { uGrid: [grid.columns, grid.rows, grid.pitch, grid.line], uStart: grid.start }; },
    /**
     * The dots, over whatever is painted already. `deep` is the picture of how far everything else is: with it, what is in front
     * hides them. `solid` (0 to 1) is how much light there is behind the hands: over it they cannot be made of dots alone.
     */
    dots(state, { shown = 9, power = 1, deep = null, solid = deep ? 1 : 0, lens = state.near } = {}) {
      const { width, height, at, time } = state;
      const { layout, ring } = world;
      const { pitch, line, start } = layout.grid;
      const age = ring ? time - ring.born : 9;
      const view = [width, height];
      // CSS pixels to a sample of the hand, across and down.
      const [across, down] = [pitch / FINE, (pitch * line) / FINE];
      const seen = [at.x * width, at.y * height, layout.unit * 11, state.still ? 0 : lens * power];
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // What is in front hides them, but they never hide one another: where two big ones meet, the soft edge of the first would leave a dark speck.
      if (deep) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); } else gl.disable(gl.DEPTH_TEST);
      const values = {
        ...world.grid,
        uView: view,
        uAt: [at.x * width, at.y * height],
        uRing: ring ? [ring.x, ring.y, age * 760, Math.exp(-age * 2.1)] : [0, 0, 0, 0],
        uLens: seen,
        uDeep: [FINE, layout.mm, CAMERA[1]],
        uScale: film.scale,
        uNear: state.near,
        uShown: shown,
        uPower: power,
        uSolid: solid,
        uWall: deep ? 1 : 0,
        uPane: [-start[0] / across, (height - start[1]) / down, width / film.scene.width / across, height / film.scene.height / down],
        uFaint,
        uWhite,
      };
      // Over what is lit a hand has to be solid: what its dots are printed on goes first.
      const pictures = { uLit: hands.lit.texture, ...(deep ? { uBehind: deep } : {}) };
      if (solid > 0 && line < 1) {
        film.ink.under.use({ uPane: values.uPane, uDeep: values.uDeep, uWall: values.uWall, uPower: power * solid }, pictures);
        film.cover();
      }
      film.ink.dots.use(values, { ...pictures, uDots: hands.dots.texture });
      film.bare();
      gl.drawArrays(gl.POINTS, 0, layout.grid.columns * layout.grid.rows);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(true);
      // In print every dot opens by itself; otherwise the hand is painted where they have gone.
      if (seen[3] > 0.01 && line === 1) {
        const { scene: paper } = film;
        film.ink.lens.use({ uPixel: [paper.width, paper.height], uView: view, uBegin: layout.grid.start, uLens: seen, uFine: [hands.lit.width, hands.lit.height, layout.grid.pitch / FINE], uPower: shown > 1 ? 1 : clamp(shown) }, { uLit: hands.lit.texture });
        film.cover();
      }
      gl.disable(gl.BLEND);
    },
    back({ heat, flash = 0, size = 1 }) {
      const { scene: paper } = film;
      const { heart, width, height } = world.layout;
      film.ink.back.use({ uPixel: [paper.width, paper.height], uView: [width, height], uHeart: [...heart, world.layout.size * size, 0], uGround, uTint, uWhite, uHeat: heat, uFlash: flash });
      film.cover();
    },
    /** How the symbol is turned, `[yaw, pitch]`: it sways, and looks at the pointer. */
    turn: ({ time, still, at, near }) => [0.46 + (still ? 0 : 0.2 * Math.sin(time * 0.52)) + (at.x - 0.5) * near * 0.8 + world.spin, 0.34 + (still ? 0 : 0.08 * Math.sin(time * 0.39 + 1)) + (at.y - 0.5) * near * -0.5],
    symbol(state, { apart = 0, heat = 1, size = 1, ink = BLOCK_INK, turn = world.turn(state) }) {
      const { time, still, width, height } = state;
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      film.ink.symbol.use({
        ...ink,
        uHeart: [...world.layout.heart, world.layout.size * size, 0],
        uView: [width, height],
        uTurn: turn,
        uApart: apart,
        uHeat: heat,
        uTime: still ? 0.2 : time,
        uLine: 1.25 * film.scale,
      });
      gl.bindVertexArray(made.shape);
      gl.drawArrays(gl.TRIANGLES, 0, made.count);
      gl.disable(gl.DEPTH_TEST);
    },
    /**
     * What the last pass needs, with the rays the symbol throws. `soft` says that there are blocks, whose outlines it has to
     * smooth, and `dotted` that there are hands too, whose dots it must not touch (it reads them from `hands.dots`).
     */
    values(state, { rays = 0, halo = 0.03, soft = false, dotted = false } = {}) {
      return { uSoft: soft ? 1 : 0, ...(dotted ? world.grid : { uGrid: [0, 0, 1, 1], uStart: [0, 0] }), uView: [state.width, state.height], uHeart: [...world.layout.heart, world.layout.size, 0], uHalo: halo, uRays: rays, uSeed: state.still ? 1 : (state.time * 24) % 97, uGrain: 0.012 };
    },
  };

  const leave = follow(root, 'leave');
  const part = make(world);
  scene = createScene({
    root,
    stage,
    measure(state) {
      world.layout = layoutOf ? layoutOf(state) : compose(state.width, state.height, film ? WRITTEN.map((piece) => inkOf(root, piece)).filter(Boolean) : [], print);
      if (film) {
        hands.fit(world.layout.grid);
        film.resize(state.width, state.height);
      }
      part.measure?.(state);
    },
    onDown(at, state) {
      world.ring = { x: at.x * state.width, y: at.y * state.height, born: state.time };
      part.onDown?.(at, state);
    },
    frame(state) {
      const step = state.still ? 0 : Math.floor(state.time / 1.9) % 5;
      if (!layoutOf && root.dataset.step !== String(step)) root.dataset.step = String(step);
      if (film) {
        if (world.born === null && film.live && hands.ready && !state.still) world.born = state.time;
        // Near the button the symbol gives a whole turn, and another; let go, it finishes the one it is in.
        const { dt, call } = state;
        world.speed = lerp(world.speed, call > 0.4 ? 2.6 : 0, dt ? 1 - Math.exp(-dt * 2.5) : 0);
        world.spin += world.speed * dt;
        if (call < 0.4 && dt) world.spin = lerp(world.spin, Math.ceil(world.spin / (Math.PI * 2) - 0.12) * Math.PI * 2, 1 - Math.exp(-dt * 2.2));
      }
      leave(clamp(-state.where('hero')).toFixed(4));
      part.frame(state);
    },
  });

  return {
    setMotion: scene.setMotion,
    remeasure: scene.remeasure,
    setCall: scene.setCall,
    ...part.api,
    world,
    destroy() { part.destroy?.(); scene.destroy(); hands?.destroy(); film?.destroy(); },
  };
}

/** How much the symbol burns: it comes on after the hands and breathes. */
export const burning = (state, lived) => smooth(0.9, 2.1, lived) * (1 + (state.still ? 0 : 0.12 * Math.sin(state.time * 1.9)) + state.call * 0.7);
