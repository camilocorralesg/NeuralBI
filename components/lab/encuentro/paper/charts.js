import { back, both, clamp, dice, lerp, part, soft } from '../services/fields/scenes/move';
import { arcPath, circle, curvePath, fillPath, pane, rect, round, strokePath } from './sheet';

/** The charts of the products of the site. `v` is how much of each one is there, and nothing in them is somebody's: a drawing that needs a figure writes it itself, and says that it is a sample. */

/** Thin lines across, for the eye to compare. */
export const grid = (x, y, w, h, rows = 3, tone = 'line') => Array.from({ length: rows }, (_, i) => rect(x, y + (h * i) / rows, w, 1, 0, tone));
/** The places of the points of a series that goes from 0 to 1, in a box. */
export const spread = (values, x, y, w, h) => values.map((value, i) => [x + (w * i) / Math.max(values.length - 1, 1), y + h * (1 - value)]);
/** How high a line that goes through `pts` is at `x`. */
export function heightAt(pts, x) {
  const i = clamp(pts.findIndex(([px]) => px >= x), 1, pts.length - 1);
  const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
  // The curve leaves and gets there level: this is it, very nearly.
  return lerp(ay, by, soft((x - ax) / Math.max(bx - ax, 1e-6)));
}
/** A line, with what there is under it: it is seen from the left as far as `v`. */
export function trend(pts, base, v = 1, { tone = 'told', under = 'toldSoft', width = 2.4, end = true, dash = '', alpha = 1 } = {}) {
  const [x0, x1] = [pts[0][0], pts.at(-1)[0]];
  const seen = lerp(x0, x1, clamp(v));
  const top = Math.min(...pts.map(([, y]) => y)) - 12;
  const local = pts.map(([x, y]) => [x - x0 + 6, y - top]);
  const d = curvePath(local);
  return [
    pane(x0 - 6, top, Math.max(seen - x0 + (v >= 1 ? 12 : 6), 0.01), base - top + 8, [under && fillPath(`${d} L${round(local.at(-1)[0])} ${round(base - top)} L${round(local[0][0])} ${round(base - top)} Z`, under), strokePath(d, tone, width, 1, dash)], alpha),
    end && v > 0 && [circle(seen, heightAt(pts, seen), 5.4, 'card', alpha), circle(seen, heightAt(pts, seen), 3.6, tone, alpha)],
  ];
}
/** Columns that grow one after another. `values` go from 0 to 1; `tone(i)` says the one of each. */
export function columns(values, x, base, w, h, v = 1, { tone = () => 'told', gap = 0.42, r = 4, alpha = () => 1 } = {}) {
  const step = w / values.length;
  const thick = Math.min(step * (1 - gap), 34);
  return values.map((value, i) => { const tall = h * value * back(clamp(v * (1 + values.length * 0.09) - i * 0.09), 0.9); return rect(x + step * (i + 0.5) - thick / 2, base - tall, thick, tall, r, tone(i), alpha(i)); });
}
/** A ring that is shared: `shares` add up to 1 at most. */
export function donut(cx, cy, r, thick, shares, tones, v = 1, gap = 0.05) {
  let from = 0;
  return [
    strokePath(arcPath(cx, cy, r, 0, Math.PI * 2), 'g1', thick),
    shares.map((share, i) => { const [a, b] = [from, from + share].map((one) => one * Math.PI * 2 * clamp(v)); from += share; return b - a > gap * 2 ? { ...strokePath(arcPath(cx, cy, r, a + gap / 2, b - gap / 2), tones[i], thick), kind: 'arc' } : null; }),
  ];
}
/** What goes from one place to another, as wide as there is of it: `[x, top, bottom]` at each side. */
export const ribbon = ([x0, a0, b0], [x1, a1, b1], tone, alpha = 1, v = 1) => { const mx = (x0 + x1) / 2; const [y0, y1] = [(a0 + b0) / 2, (a1 + b1) / 2]; const k = both(v); const [p, q, r, s] = [lerp(y0, a0, k), lerp(y1, a1, k), lerp(y1, b1, k), lerp(y0, b0, k)]; return fillPath(`M${round(x0)} ${round(p)} C${round(mx)} ${round(p)} ${round(mx)} ${round(q)} ${round(x1)} ${round(q)} L${round(x1)} ${round(r)} C${round(mx)} ${round(r)} ${round(mx)} ${round(s)} ${round(x0)} ${round(s)} Z`, tone, alpha * soft(v * 2)); };
/** Squares that are more or less full of the colour that is told: `value(c, r)` from 0 to 1. */
export function heat(x, y, w, h, cols, rows, value, v = 1, { gap = 3, r = 4, tone = 'told' } = {}) {
  const [cw, ch] = [(w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows];
  return Array.from({ length: cols * rows }, (_, i) => { const [c, l] = [i % cols, Math.floor(i / cols)]; const seen = clamp(v * 1.7 - (c / cols) * 0.5 - dice(i + 7) * 0.2); const much = clamp(value(c, l)) * soft(seen); return [rect(x + c * (cw + gap), y + l * (ch + gap), cw, ch, r, 'g1', 1 - much), rect(x + c * (cw + gap), y + l * (ch + gap), cw, ch, r, tone, much)]; });
}

export { back, both, clamp, dice, lerp, part, soft };
