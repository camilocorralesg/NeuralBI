/**
 * Which place each one goes to so that no two cross: of any two, the one that is more to a side when they leave is still more
 * to that side when they arrive. `from` and `to` are lists of points, as many in one as in the other; it says, for each one in
 * `from`, which one in `to` is its own.
 */
export function untangled(from, to) {
  const own = from.map((_, i) => i);
  for (let crossed = true; crossed;) {
    crossed = false;
    for (let i = 1; i < own.length; i += 1) {
      for (let j = 0; j < i; j += 1) {
        const [p, q, a, b] = [from[i], from[j], to[own[i]], to[own[j]]];
        if ((p[0] - q[0]) * (a[0] - b[0]) + (p[1] - q[1]) * (a[1] - b[1]) + (p[2] - q[2]) * (a[2] - b[2]) < -1e-6) {
          [own[i], own[j]] = [own[j], own[i]];
          crossed = true;
        }
      }
    }
  }
  return own;
}
