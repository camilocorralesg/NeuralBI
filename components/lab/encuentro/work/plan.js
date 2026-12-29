import { clamp, easeInOut, lerp, seeded, smooth } from '../../base/clock';
import { both, spinOf, turned } from '../blocks';
import { pinching, POSES } from '../hand/poses';
import { AIR, apart, CAMERA, roomOf, seenAt } from '../hand/room';
import { add, dot, sub } from '../hand/skeleton';
import { blocks } from '../symbol';
import { ROWS } from '../world';

/**
 * What the two hands build in «Manos a la obra», always with the symbol's own blocks: a tray of data, thirteen weeks and a
 * panel to touch. Everything here is worked out without drawing it, in CSS pixels.
 */
const { filled, pieces, columns } = blocks(ROWS);
/** Where each block is in the symbol, one unit tall and with its middle at the origin. */
export const HOMES = filled.flatMap((row, r) => row.map((full, c) => (full ? [(c - columns / 2 + 0.5) / ROWS, (r - ROWS / 2 + 0.5) / ROWS] : null))).filter(Boolean);
/** Which of its five pieces that place is part of. */
export const PIECE = pieces.flat().filter((piece) => piece >= 0);
export const COUNT = HOMES.length;
export const TRAY = [15, 14];
export const WEEKS = 13;
export const DONE = 8;
const SIDE = 4;
const random = seeded(8);
/** A number of its own for every block, so that they do not all leave at once. */
export const LUCK = HOMES.map(() => random());

/** Three more numbers of their own, for the way they are thrown when the fingers touch. */
const WILD = HOMES.map(() => [random(), random(), random()]);

/**
 * How the touch throws a block, when it is `out` (0 to 1) of the way: fast at first and slower and slower, hot by the contact
 * and colder the farther it gets, turning over as it goes. `way` is how far from its place, across and down as shares of the
 * reach of the burst and towards the eye as a share of the way to it: a few pass close by. The page only says how far along
 * they are, so going up it brings them back by the same way.
 */
export function thrown(block, out) {
  const [x, y] = HOMES[block];
  const [far, side, near] = WILD[block];
  const angle = Math.atan2(y, x) + (side - 0.5) * 1.1;
  const gone = (1 - (1 - out) ** 3) * (0.1 + 0.9 * far ** 0.8);
  const by = near > 0.94;
  const close = by ? 0.42 + side * 0.2 : (near - 0.5) * 0.44;
  return {
    way: [Math.cos(angle) * gone, Math.sin(angle) * gone + out * out * 0.16, close * gone],
    lit: 1.6 * (1 - smooth(0.02, by ? 1.5 : 1.02, gone)) * (1 - 0.35 * out),
    turn: [(side - 0.5) * 9 * gone, (far - 0.5) * 11 * gone, (near - 0.5) * 7 * gone],
    size: 1 + gone * (by ? 2.4 : 0.7 + near * 0.8),
  };
}

/** The order in which the blocks fill the tray: the ones on the left of the symbol go to its left. */
const order = HOMES.map((_, i) => i).sort((a, b) => HOMES[a][0] - HOMES[b][0] || HOMES[a][1] - HOMES[b][1]);
export const SEAT = [];
order.forEach((block, seat) => { SEAT[block] = seat; });

/** A block is as wide as this many millimetres of hand: what its fingers hold. */
export const HELD = 17;
/** The least there is under the tray, on a wide screen and on a tall one, where the pause button is under it too. */
const FOOT = [44, 58];
/**
 * How the robot has its hand over the tray, on a wide screen and on a tall one. It was looked for on the shapes themselves: its pads are
 * on two sides of the block and nothing else of it is as low as the blocks around. `wrist` is how its arm comes down to it, and
 * `FLATTER` how much less where the words leave it little room.
 */
const TAKES = [{ turn: [0.032, 0.259, -0.066], wrist: [0.255, -0.267] }, { turn: [-0.24, 0.198, -0.035], wrist: [0.196, 0.076] }];
const FLATTER = 0.11;
/** How much farther apart than the block its fingers are when they do not have it, in millimetres. */
const WIDER = 20;
/**
 * The block it goes for comes up out of the tray to its fingers, this many blocks, and it lets it go as far over its hole: they never
 * get down to the ones around it. It has it by its upper half, so far over its middle.
 */
export const [RISES, GRIPS] = [0.9, 0.3];

/** As far as the whole scene leans towards the pointer and with the page, up and down and to its sides, in radians. */
export const TILT = [0.05, 0.085];
/** A turn that also leans: `[x, y]` go from -1 to 1. */
export const leaning = (spin, [x, y]) => both(spin, spinOf(x * TILT[0], y * TILT[1], 0));
const LEANS = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Where the robot may go on the tray: never to the edge, where its hand would hide the block it takes. */
export const cellOf = (seat) => [Math.floor(seat / TRAY[1]), seat % TRAY[1]];
const inside = (seat) => { const [c, r] = cellOf(seat); return c > 1 && c < TRAY[0] - 2 && r > 1 && r < TRAY[1] - 3; };
export const SEATS = Array.from({ length: TRAY[0] * TRAY[1] }, (_, seat) => seat).filter(inside);
/** Nine of them, spread out: when they are all clear of the words, so is everything between them. */
const SPREAD = [2, 7, 12].flatMap((c) => [2, 6, 10].map((r) => c * TRAY[1] + r));

/** How far over the tray the robot's fingers are: where they take a block and let it go (`high` 0) or up in the air (1). */
export const liftOf = ({ spin, cell }, high) => turned(spin, [0, 0, cell * (RISES + GRIPS + high * 1.7)]);

/** Where both index fingers are over the weeks once the light has got to `front`. `met` (0 to 1) brings them together. */
export function fingersAt({ weeks, hand }, front, met) {
  const gap = weeks.cell * 2.9;
  return {
    robot: [front - gap * 0.1, weeks.at[1] - gap - hand * (1 - met) * 3, hand * 34],
    person: [lerp(weeks.at[0] + (DONE - 6.5) * weeks.week + gap, front + gap * 0.1, met), weeks.at[1] + gap + hand * (1 - met) * 5, hand * 34],
  };
}

/**
 * Where each act takes place. The words go beside the scene on a wide screen and over it on a tall one, with nothing in
 * between: the CSS changes at the same place (`max-aspect-ratio: 1/1`). `words` says where they are, a box for each act:
 * the robot only goes to the places of the tray (`reach`) where it does not touch them. Without it there is nothing to
 * keep clear of.
 */
export function arrange({ width, height, mm }, words = {}) {
  const wide = width > height;
  const view = { width, height };
  const spin = spinOf(0.94, wide ? 0.54 : 0.24, 0.04);
  const whole = wide ? Math.min(width * 0.46, height * 0.86) / TRAY[0] : Math.min(width * 0.79, height * 0.5) / TRAY[0];
  // Beside the scene the words are a column of their own, from the top of the screen to its foot.
  const one = words.one && (wide ? [words.one[0], 0, width, height] : words.one);

  /** The tray and the hand over it. `low` (0 to 1) takes the tray down and lays the arm flatter; `size` makes both smaller. */
  const sorting = (low, size) => {
    const cell = whole * size;
    const tray = { at: [width * (wide ? 0.3 : 0.5), height * (wide ? 0.64 : 0.72), 0], cell, spin };
    const free = height - Math.max(...[-0.5, TRAY[0] - 0.5].map((c) => seenAt(onBoard(tray, [c, TRAY[1] - 0.5]), view)[1]));
    // Its name goes under it: on a very wide screen the tray goes up to leave it room.
    tray.at[1] += wide ? Math.min(free - FOOT[0], 0) : Math.max(free - FOOT[1], 0) * low;
    const hand = Math.min(mm * (wide ? 0.86 : 0.92), cell / HELD);
    const { turn, wrist: [bend, lean] } = TAKES[wide ? 0 : 1];
    const takes = (grip) => pinching(cell / hand + WIDER * (1 - grip), [bend - FLATTER * low, lean]);
    const rooms = one ? [0, 1].map((grip) => roomOf('robot', { pose: takes(grip), turn, size: hand, hold: 'pinch' })) : [];
    // However it leans, the hand over it keeps clear of the words.
    const trays = LEANS.map((lean) => ({ ...tray, spin: leaning(tray.spin, lean) }));
    const clear = (seat) => trays.every((leant) => [0, 1].every((high) => {
      const off = add(onBoard(leant, cellOf(seat)), liftOf(leant, high));
      return rooms.every((room) => apart(room, off, one, view) >= AIR);
    }));
    return { tray, hand, turn, takes, clear };
  };
  let act = sorting(0, 1);
  // Over the scene the words take what they need: the tray goes down, the arm lies flatter and, if that is not enough,
  // both get smaller.
  if (!wide) {
    for (let low = 0.2; low < 1.1 && !SPREAD.every(act.clear); low += 0.2) act = sorting(Math.min(low, 1), 1);
    for (let size = 0.95; size > 0.5 && !SPREAD.every(act.clear); size -= 0.05) act = sorting(1, size);
  }
  const { tray, hand, turn, takes, clear } = act;
  const reach = SEATS.filter(clear);

  const week = (wide ? Math.min(width * 0.84, 1240) : width * 0.9) / WEEKS;
  const weeks = { at: [width / 2, height * 0.64, 0], week, cell: week / (SIDE + 0.9), spin: spinOf(0.3, wide ? 0.1 : 0, 0) };
  const point = [-0.2, 0.5, 0.2];
  if (words.two) {
    const room = roomOf('robot', { pose: POSES.robot.point, turn: point, size: hand * 1.05 });
    const free = () => [0, 3, 6, DONE].every((n) => apart(room, fingersAt({ weeks, hand }, weeks.at[0] + (n - 6.5) * week, n === DONE ? 1 : 0).robot, words.two, view) >= AIR);
    while (!free() && weeks.at[1] < height * 0.76) weeks.at[1] += height * 0.01;
  }

  const glass = Math.min((wide ? Math.min(width * 0.36, height * 0.62) : Math.min(width * 0.72, height * 0.44)) / TRAY[1], largest(view));
  return {
    tall: wide ? 0 : 1,
    hand,
    turns: { sort: turn, point },
    /** The robot's hand over the tray, with its fingers apart (0) or around a block (1). */
    takes,
    reach: reach.length > 8 ? reach : SEATS,
    tray,
    weeks,
    panel: { at: [width * (wide ? 0.6 : 0.42), height * (wide ? 0.53 : 0.67), 0], cell: glass, spin: spinOf(0.1, wide ? 0.7 : 0.24, 0.02) },
  };
}

/** How far over the middle of the row its note is written, in weeks. */
export const NOTE = 0.62;
/**
 * How far down the screen the second reason may be, in heights of the screen, once its words (`high` pixels of them) have
 * gone over that note. They come up across the row they talk about, and two things are never read one over the other.
 */
export const pastNote = ({ weeks }, high, height) => clamp((weeks.at[1] - weeks.week * NOTE - 24 - high) / height, 0.12, 0.42);

/** A place on the tray or on the panel: how many blocks across and down, and how far off its surface, in blocks. */
export function onBoard({ at, cell, spin }, [across, down], off = 0, size = TRAY) {
  const p = turned(spin, [(across - (size[0] - 1) / 2) * cell * 1.05, (down - (size[1] - 1) / 2) * cell * 1.05, off * cell]);
  return [at[0] + p[0], at[1] + p[1], at[2] + p[2]];
}

/** The other way round: over which place of a board a point of the screen is, counted as `onBoard` does. */
export function overBoard({ at, cell, spin }, [x, y], { width, height }, size = TRAY) {
  const eye = [width / 2, height / 2, CAMERA[0]];
  const way = sub([x, y, 0], eye);
  const up = turned(spin, [0, 0, 1]);
  const far = dot(sub(at, eye), up) / (dot(way, up) || -1);
  const [a, b, c, d] = spin;
  const p = turned([-a, -b, -c, d], sub(add(eye, way.map((v) => v * far)), at));
  return [p[0] / (cell * 1.05) + (size[0] - 1) / 2, p[1] / (cell * 1.05) + (size[1] - 1) / 2];
}

export const PANEL = [TRAY[1], TRAY[0]];
/** The drawing of the panel that lights the most blocks lights these many. */
export const MOST = 82;
/** No more than a tenth of a screen is ever Volt: with that drawing on, a block of the panel is this big at the most. */
export const largest = ({ width, height }) => Math.sqrt((width * height * 0.1) / MOST);
export const panelCell = (seat) => [seat % PANEL[0], Math.floor(seat / PANEL[0])];

/** The week a block belongs to and its place in it; the last few are left over. */
export function weekOf(seat) {
  const week = Math.floor(seat / (SIDE * SIDE));
  return week < WEEKS ? { week, across: Math.floor((seat % 16) / SIDE), down: seat % SIDE } : null;
}
export function inWeek({ at, week: wide, cell, spin }, { week, across, down }, off = 0) {
  const p = turned(spin, [(week - (WEEKS - 1) / 2) * wide + (across - (SIDE - 1) / 2) * cell * 1.06, (down - (SIDE - 1) / 2) * cell * 1.06, off * cell]);
  return [at[0] + p[0], at[1] + p[1], at[2] + p[2]];
}

/** Which place each one has on its left, on its right, over it and under it; -1 where there is none. */
const beside = (count, cell, seat) => Array.from({ length: count }, (_, i) => { const [c, r] = cell(i); return [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => seat(c + x, r + y, i)); });
export const BESIDE = {
  tray: beside(TRAY[0] * TRAY[1], cellOf, (c, r) => (c < 0 || r < 0 || c >= TRAY[0] || r >= TRAY[1] ? -1 : c * TRAY[1] + r)),
  weeks: beside(COUNT, (seat) => [Math.floor((seat % 16) / SIDE), seat % SIDE], (c, r, i) => (c < 0 || r < 0 || c >= SIDE || r >= SIDE || i >= WEEKS * 16 ? -1 : i - (i % 16) + c * SIDE + r)),
  panel: beside(COUNT, (seat) => panelCell(seat), (c, r) => (c < 0 || r < 0 || c >= PANEL[0] || r >= PANEL[1] ? -1 : r * PANEL[0] + c)),
};

/**
 * Who leaves first in each of the three journeys, from 0 to 1: the tray fills up from its left, the weeks one after another
 * and the panel from its foot, as things are built. A little chance keeps them from marching.
 */
const turnsOf = (order, chance) => LUCK.map((luck, block) => clamp(order(SEAT[block])) * (1 - chance) + luck * chance);
export const LAG = [
  turnsOf((seat) => cellOf(seat % (TRAY[0] * TRAY[1]))[0] / (TRAY[0] - 1), 0.6),
  turnsOf((seat) => Math.floor(seat / 16) / (WEEKS - 1), 0.3),
  turnsOf((seat) => 1 - panelCell(seat % (PANEL[0] * PANEL[1]))[1] / (PANEL[1] - 1), 0.35),
];
/** How far a block has got when its whole journey is at `share`: each one takes a little over half of it. */
export const journey = (share, lag) => easeInOut(clamp(share * 1.75 - lag * 0.75));

/** What the panel shows, one drawing after another: a tap brings the next. Fourteen blocks across, fifteen down. */
const DRAWINGS = [
  ['..............', '..............', '...........##.', '...........##.', '.......##..##.', '.......##..##.', '...##..##..##.', '...##..##..##.', '...##..##..##.', '.#.##..##..##.', '.#.##..##..##.', '.#.##..##..##.', '..............', '.############.', '..............'],
  ['..............', '..............', '............#.', '...........##.', '..........##..', '..........#...', '.........##...', '.#......##....', '.##.....#.....', '..##...##.....', '...##.##......', '....###.......', '.....#........', '..............', '..............'],
  ['..............', '..............', '..##########..', '.############.', '.############.', '.##.##.##.###.', '.############.', '.############.', '..##########..', '...##.........', '..##..........', '..#...........', '..............', '..............', '..............'],
  ['..............', '..##..........', '.####..#####..', '.####..###....', '..##..........', '..............', '..##..........', '.####..######.', '.####..####...', '..##..........', '..............', '..##..........', '.####..####...', '.####..#####..', '..##..........'],
].map((rows) => rows.map((row) => [...row].map((cell) => (cell === '#' ? 1 : 0))));
/** How many drawings there are. */
export const DRAWN = DRAWINGS.length;
export const drawn = (which, [across, down]) => DRAWINGS[((which % DRAWINGS.length) + DRAWINGS.length) % DRAWINGS.length][down]?.[across] || 0;

/**
 * Which block of a drawing the person presses in turn `beat`: one of the middle of the panel, and always one that is part of the
 * drawing. What is drawn stands out: beside it, the finger would go through it on its way down.
 */
const MIDDLE = [6, 7, 8, 9].flatMap((down) => [5, 6, 7, 8].map((across) => [across, down]));
export const pressAt = (which, beat) => { const list = MIDDLE.filter((cell) => drawn(which, cell)); return list[(Math.max(beat, 0) * 3) % list.length]; };

/**
 * The robot's turn at the tray: it takes a block from where it was left and puts it in the hole that waits for it. `at` says,
 * for a moment of the turn (0 to 1), where the hand is between the block (0) and the hole (1), how high and how closed.
 */
export function turnAt(t) {
  const step = (a, b) => easeInOut(clamp((t - a) / (b - a)));
  return {
    go: step(0.42, 0.7),
    // It comes down on the block, goes up with it, and comes down again on the hole.
    high: 1 - step(0.16, 0.27) + step(0.35, 0.45) - step(0.68, 0.79) + step(0.89, 1),
    grip: smooth(0.27, 0.34, t) - smooth(0.8, 0.87, t),
    back: step(0, 0.2),
  };
}

/** How many places there are between two, the way a king goes. */
export const apartOn = (a, b) => { const [[c, r], [x, y]] = [cellOf(a), cellOf(b)]; return Math.max(Math.abs(c - x), Math.abs(r - y)); };
/** Where the robot waits: at the back and by its own arm, where it hides the least of the tray. */
export const homeOf = (reach) => reach.reduce((best, seat) => { const [far, most] = [seat, best].map((one) => { const [c, r] = cellOf(one); return c - r + c / 100; }); return far > most ? seat : best; });

/** What can be missing from a figure of three by three: one place in each row and in each column. */
const MISSING = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
/** Around the middle of a figure, its nine places, row after row. */
const figureOf = (middle) => [-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => middle + c * TRAY[1] + r));

/**
 * What one case is made of: nine data that belong together (`whole`, around `middle`), of which three are missing (`holes`) and
 * have been left somewhere else on the tray (`pieces`). All of it where the robot reaches, nothing under the hand that waits
 * at `home`, and far from the case before. The last hole is the one at the back: the hand that fills it does not hide the rest.
 * Null where there is no room for it.
 */
export function caseOf(chance, reach, home, last) {
  const can = new Set(reach);
  const any = (list) => list[Math.floor(chance() * list.length)];
  const middles = reach.filter((seat) => figureOf(seat).every((place) => can.has(place)) && apartOn(seat, home) > 3);
  const pieces = [];
  let middle;
  for (let tries = 0; middles.length && pieces.length < 3 && tries < 40; tries += 1) {
    const far = middles.filter((seat) => last === undefined || apartOn(seat, last) > 3);
    middle = any(far.length ? far : middles);
    pieces.length = 0;
    // None of them beside the figure, nor beside each other: they are read one by one.
    for (let k = 0; k < 3; k += 1) {
      const free = reach.filter((seat) => apartOn(seat, middle) > 3 && seat !== home && (last === undefined || apartOn(seat, last) > 1) && pieces.every((other) => apartOn(seat, other) > 2));
      if (free.length) pieces.push(any(free));
    }
  }
  if (pieces.length < 3) return null;
  const whole = figureOf(middle);
  const holes = any(MISSING).map((c, r) => middle + (c - 1) * TRAY[1] + r - 1);
  const depth = (seat) => { const [c, r] = cellOf(seat); return c - r; };
  return { middle, whole, holes: holes.sort((a, b) => depth(a) - depth(b)), pieces };
}
