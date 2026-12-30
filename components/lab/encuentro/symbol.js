import { PIECES, SIZE } from '../base/mark';

const within = ([x, y], outline) => {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i, i += 1) {
    const [[xi, yi], [xj, yj]] = [outline[i], outline[j]];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

/** NeuralBI's symbol in blocks: which cells of a grid `rows` high it fills, row by row, and which of its five `pieces` each one is of (-1, none). */
export function blocks(rows) {
  const columns = Math.round((SIZE[0] / SIZE[1]) * rows);
  const pieces = Array.from({ length: rows }, (_, r) => Array.from({ length: columns }, (__, c) => {
    const at = [((c + 0.5) / columns) * SIZE[0], ((r + 0.5) / rows) * SIZE[1]];
    return PIECES.findIndex((piece) => within(at, piece.outline));
  }));
  return { rows, columns, pieces, filled: pieces.map((row) => row.map((piece) => piece >= 0)) };
}

/**
 * The symbol this small, with the number of its piece in each place. It is drawn by hand: cut from the big one, the pieces
 * would lose the thin parts that join them. Turned upside down it is itself, as the big one.
 */
export const SMALL = [
  '...33.33...',
  '...33.33...',
  '00...3.3.22',
  '000...33.22',
  '..000.33.2.',
  '11.000...22',
  '11...000.22',
  '.1.44.000..',
  '11.44...000',
  '11.4.4...00',
  '...44.44...',
  '...44.44...',
];

/** Numbers to a corner: its place, which way its face looks, its place on the face, which sides of it are edges, its block. */
export const STRIDE = 14;

/**
 * The blocks as faces, only the ones that can be seen. A block is one cell wide and the symbol is one unit high, with
 * its middle at the origin; it is `depth` thick. Each side of a face says whether the shape ends there, so that only
 * real edges are drawn.
 */
export function solid({ rows, columns, filled }, depth) {
  const full = (r, c) => Boolean(filled[r]?.[c]);
  const corners = [];
  const cell = 1 / rows;
  const place = (r, c) => [(c - columns / 2) * cell, (r - rows / 2) * cell];
  const face = (points, normal, edges, home) => {
    const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    [0, 1, 2, 0, 2, 3].forEach((i) => corners.push(...points[i], ...normal, ...uv[i], ...edges, ...home));
  };
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < columns; c += 1) {
      if (!full(r, c)) continue;
      const [[x0, y0], [x1, y1]] = [place(r, c), place(r + 1, c + 1)];
      const home = [(x0 + x1) / 2, (y0 + y1) / 2];
      const [up, down, left, right] = [full(r - 1, c), full(r + 1, c), full(r, c - 1), full(r, c + 1)].map((there) => (there ? 0 : 1));
      const z = depth / 2;
      // Edges go left, top, right and foot of the face as its corners run.
      face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], [left, up, right, down], home);
      face([[x0, y0, -z], [x1, y0, -z], [x1, y1, -z], [x0, y1, -z]], [0, 0, -1], [left, up, right, down], home);
      // A wall goes on where the next block along has the same wall: there is no edge between the two.
      const goes = (dr, dc, nr, nc) => (full(r + dr, c + dc) && !full(r + dr + nr, c + dc + nc) ? 0 : 1);
      if (up) face([[x0, y0, -z], [x1, y0, -z], [x1, y0, z], [x0, y0, z]], [0, -1, 0], [goes(0, -1, -1, 0), 1, goes(0, 1, -1, 0), 1], home);
      if (down) face([[x0, y1, -z], [x1, y1, -z], [x1, y1, z], [x0, y1, z]], [0, 1, 0], [goes(0, -1, 1, 0), 1, goes(0, 1, 1, 0), 1], home);
      if (left) face([[x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z]], [-1, 0, 0], [1, goes(-1, 0, 0, -1), 1, goes(1, 0, 0, -1)], home);
      if (right) face([[x1, y0, -z], [x1, y0, z], [x1, y1, z], [x1, y1, -z]], [1, 0, 0], [1, goes(-1, 0, 0, 1), 1, goes(1, 0, 0, 1)], home);
    }
  }
  return new Float32Array(corners);
}
