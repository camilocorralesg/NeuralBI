const at = (n) => n.toFixed(1);

/** The two sides of a way as one shape: `half(s)` is half of how wide it is. */
export function outline(way, half) {
  const [right, left] = [[], []];
  const steps = Math.max(Math.ceil(way.long / 8), 2);
  for (let i = 0; i <= steps; i += 1) {
    const s = (way.long * i) / steps;
    const [x, y, nx, ny] = way.at(s);
    const h = half(s);
    right.push(`${at(x + nx * h)} ${at(y + ny * h)}`);
    left.unshift(`${at(x - nx * h)} ${at(y - ny * h)}`);
  }
  return `M${[...right, ...left].join('L')}Z`;
}
