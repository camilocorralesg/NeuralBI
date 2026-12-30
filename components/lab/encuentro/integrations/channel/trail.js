const { cos, sin, sign, PI, acos } = Math;

/**
 * A way made of straight parts and round bends, told as somebody would walk it: `go` so far, `turn` with such a radius and so much
 * (to the right, more than 0). `at(s)` says where one is after `s`, and the side to the right: `[x, y, nx, ny]`.
 */
export function trail([x, y], heading = 0) {
  const parts = [];
  let long = 0;
  const add = (size, r = 0, angle = 0) => {
    if (size <= 1e-6) return;
    parts.push({ from: long, size, x, y, heading, r, side: sign(angle) });
    [x, y] = last(size);
    heading += angle;
    long += size;
  };
  const place = ({ x: px, y: py, heading: h, r, side }, s) => {
    if (!r) return [px + cos(h) * s, py + sin(h) * s, h];
    const to = h + (s / r) * side;
    return [px + side * r * (sin(to) - sin(h)), py - side * r * (cos(to) - cos(h)), to];
  };
  const last = (s) => place(parts.at(-1), s);
  const way = {
    go(size) { add(size); return way; },
    turn(r, angle) { add(r * Math.abs(angle), r, angle); return way; },
    get long() { return long; },
    /** How much of it is straight at the beginning, and at the end. */
    get straight() { return [parts[0], parts.at(-1)].map((part) => (part.r ? 0 : part.size)); },
    at(s) {
      let part = parts[0];
      for (const one of parts) if (one.from <= s) part = one;
      const [px, py, to] = place(part, s - part.from);
      return [px, py, -sin(to), cos(to)];
    },
  };
  return way;
}

/**
 * From one place to another that is ahead and to a side, leaving and arriving straight ahead: a bend, and another one that undoes it.
 * `middle` is how far ahead the change of side is, and `r` how round it is, as much as it can be. `lead` is how much of it is straight at
 * least, at the beginning and at the end.
 */
export function shift([x0, y0], [x1, y1], middle, r, heading = 0, lead = [0, 0]) {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const ahead = dx * cos(heading) + dy * sin(heading);
  const aside = -dx * sin(heading) + dy * cos(heading);
  const off = Math.abs(aside);
  if (off < 0.05) return trail([x0, y0], heading).go(ahead);
  const room = Math.max(Math.min(middle - lead[0], ahead - lead[1] - middle), 4) * 2;
  const run = (q) => (off >= 2 * q ? 2 * q : 2 * q * sin(acos(1 - off / (2 * q))));
  let q = r;
  for (let i = 0; i < 24 && run(q) > room; i += 1) q *= 0.92;
  const angle = off >= 2 * q ? PI / 2 : acos(1 - off / (2 * q));
  const start = middle - run(q) / 2;
  const turns = angle * sign(aside);
  return trail([x0, y0], heading).go(start).turn(q, turns).go(off >= 2 * q ? off - 2 * q : 0).turn(q, -turns).go(ahead - start - run(q));
}
