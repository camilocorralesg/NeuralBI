import { BRANCHES, NODES } from '../../intro/choreography';
import { SYMBOL } from '../../intro/logoGeometry';

const bezier = ([ax, ay], [bx, by], [cx, cy], [dx, dy], t) => {
  const u = 1 - t;
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [a * ax + b * bx + c * cx + d * dx, a * ay + b * by + c * cy + d * dy];
};

/** An SVG path (the commands the logo uses) as points. */
export function flatten(d, steps = 5) {
  const parts = d.match(/[a-zA-Z]|-?(?:\d+\.\d+|\.\d+|\d+)/g);
  const out = [];
  let [x, y] = [0, 0];
  let handle = null;
  let command = '';
  let i = 0;
  const next = () => Number(parts[i++]);
  while (i < parts.length) {
    if (/[a-zA-Z]/.test(parts[i])) command = parts[i++];
    const relative = command === command.toLowerCase();
    const [ox, oy] = relative ? [x, y] : [0, 0];
    const kind = command.toLowerCase();
    if (kind === 'z') continue;
    if (kind === 'c' || kind === 's') {
      const start = [x, y];
      const one = kind === 'c' ? [ox + next(), oy + next()] : handle ? [2 * x - handle[0], 2 * y - handle[1]] : start;
      const two = [ox + next(), oy + next()];
      const end = [ox + next(), oy + next()];
      for (let k = 1; k <= steps; k += 1) out.push(bezier(start, one, two, end, k / steps));
      handle = two;
      [x, y] = end;
    } else {
      if (kind === 'h') x = ox + next();
      else if (kind === 'v') y = oy + next();
      else { x = ox + next(); y = oy + next(); }
      out.push([x, y]);
      handle = null;
      if (command === 'M') command = 'L';
      if (command === 'm') command = 'l';
    }
  }
  return out;
}

const route = (d) => d.match(/-?[\d.]+/g).map(Number).reduce((out, value, i, all) => (i % 2 ? out : [...out, [value, all[i + 1]]]), []);

/**
 * NeuralBI's symbol as the five pieces it is made of, each with its outline, the route a signal takes through it and
 * the nodes it joins. The outlines are the logo's own.
 */
export const PIECES = [[0, 0, [0, 1, 2, 3]], [2, 1, [4, 5]], [1, 2, [6, 7]], [3, 3, [8, 9, 10]], [4, 4, [11, 12, 13]]].map(([shape, branch, nodes]) => ({
  volt: SYMBOL[shape].fill !== '#ffffff',
  outline: flatten(SYMBOL[shape].d),
  route: route(BRANCHES[branch]),
  nodes: nodes.map((i) => NODES[i]),
}));

/** The size of the symbol, in its own units. */
export const SIZE = [161.36, 170.06];
