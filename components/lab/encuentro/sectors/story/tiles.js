import { clamp } from '../../../base/clock';

/** What a tile shows: what is under the wall, the ink of its back, the two tones of a drawing, and the colour of the product. */
export const [NOTHING, INK, PAPER, GREY, COLOUR] = [0, 1, 2, 3, 4];
/** A drawing is this many tiles wide and high, and it goes through this many pictures. */
export const [WIDE, HIGH, PICTURES] = [16, 12, 4];

const road = (f) => Array.from({ length: WIDE }, (_, x) => ((x + f) % 4 < 3 ? '+' : '.')).join('');
const stripes = (f) => Array.from({ length: WIDE }, (_, x) => ((x + f) % 4 < 2 ? '#' : '+')).join('');
/** A column of the bank is of the other tone when its turn comes. */
const columns = (f) => ['..aa.bb..cc.dd..'].map((row) => row.replace(/[a-d]/g, (one) => ('abcd'[f] === one ? '+' : '#')))[0];
const SMOKE = [['................', '...++...........'], ['....+++.........', '................'], ['......++.+......', '..+.............'], ['.........+......', '..+++...........']];

/** The four industries in tiles, in the order of the section: a truck that goes, a bank, a factory at work and a shop. `#` is the first tone and `+`, the second. */
export const DRAWINGS = [
  (f) => [
    '#########.......', '#########.####..', '#########.#..##.', '#########.#...#.', '#########.######', '#########.######',
    '################', '#....#####....##', '..##..###..##...', '..##.......##...', '................', road(f),
  ],
  (f) => [
    '.......##.......', '.....######.....', '...####..####...', '.##############.', '................', columns(f),
    columns(f), columns(f), columns(f), '................', '.##############.', '################',
  ],
  (f) => [
    ...SMOKE[f], '..##............', '..##...#...#...#', '..##..##..##..##', '..##.###.###.###',
    '################', '################', '##..##..##..####', '##..##..##..####', '################', '################',
  ],
  (f) => [
    '.##############.', '################', stripes(f), stripes(f), '.#............#.', '.#.######.###.#.',
    '.#.#....#.#.#.#.', '.#.#....#.#.#.#.', '.#.#....#.#.#.#.', '.#.######.#.#.#.', '.#........#.#.#.', '################',
  ],
];

/** The wall over a place of this many pixels: how many tiles there are, how big each one is, and which one is the first of each drawing. */
export function wallOf({ width, high, stands }) {
  const cols = stands ? clamp(Math.round(width / 12), 36, 44) : clamp(Math.round(width / 18), 72, 96);
  const side = width / cols;
  const rows = Math.max(Math.round(high / side), stands ? 36 : 18);
  const [across, down] = stands ? [2, 2] : [4, 1];
  const [quarter, tall] = [cols / across, rows / down];
  // Under each drawing there is room for its name.
  const spots = DRAWINGS.map((_, k) => [Math.round((k % across) * quarter + (quarter - WIDE) / 2), Math.round(Math.floor(k / across) * tall + (tall - HIGH) / 2 - (stands ? 2 : 1.4))]);
  return { cols, rows, side, tall: high / rows, across, down, spots, middle: [Math.round((cols - WIDE) / 2), Math.round((rows - HIGH) / 2)] };
}

/** What a tile of a drawing shows: `lit`, the one that is pointed at, is of the colour of its product. */
export function faceOf(k, picture, x, y, lit) {
  if (x < 0 || y < 0 || x >= WIDE || y >= HIGH) return INK;
  const mark = PICTURE[k][lit ? picture : 0][y][x];
  if (mark === '.') return INK;
  if (mark === '#') return lit ? COLOUR : PAPER;
  return lit ? PAPER : GREY;
}
const PICTURE = DRAWINGS.map((draw) => Array.from({ length: PICTURES }, (_, f) => draw(f)));
