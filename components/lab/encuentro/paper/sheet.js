import { ICONS } from '../icons/paths';

/**
 * What the products of the site are drawn with, on paper: a list of rects, circles, paths, icons, logos and words, in pixels, and of
 * groups and panes that have a list of their own. `put` writes it on an SVG that is there and changes only what has changed. The colours
 * are the page's own (`Paper.module.css`): each thing says its tone.
 */
export const round = (v) => Math.round(v * 100) / 100;
/** A list with others inside, and with what is not there, as one list. */
export const flat = (list) => [list].flat(Infinity).filter(Boolean);

const MARKS = {
  tick: 'M-5.2 .4 -1.6 4.2 5.6 -4.2',
  arrow: 'M0 0V15.2L3.9 11.7 6.7 17.7 9.4 16.4 6.7 10.6H12Z',
};

export const rect = (x, y, w, h, r, tone, alpha = 1) => ({ tag: 'rect', tone, x: round(x), y: round(y), width: round(Math.max(w, 0)), height: round(Math.max(h, 0)), rx: round(Math.max(Math.min(r, w / 2, h / 2), 0)), opacity: round(alpha) });
/** The same, said from its middle and as big as `k` says. */
export const about = (x, y, w, h, r, tone, alpha = 1, k = 1) => rect(x - (w * k) / 2, y - (h * k) / 2, w * k, h * k, r * k, tone, alpha);
/** Only the edge of a rect, inside it. */
export const frame = (x, y, w, h, r, tone, wide = 1.5, alpha = 1, dash = '') => ({ ...rect(x + wide / 2, y + wide / 2, w - wide, h - wide, r - wide / 2, tone, alpha), kind: 'edge', 'stroke-width': round(wide), ...(dash ? { 'stroke-dasharray': dash } : {}) });
export const circle = (cx, cy, r, tone, alpha = 1) => ({ tag: 'circle', tone, cx: round(cx), cy: round(cy), r: round(Math.max(r, 0)), opacity: round(alpha) });
export const ring = (cx, cy, r, tone, wide = 2, alpha = 1) => ({ ...circle(cx, cy, r, tone, alpha), kind: 'edge', 'stroke-width': round(wide) });
export const strokePath = (d, tone, width = 2, alpha = 1, dash = '') => ({ tag: 'path', tone, kind: 'stroke', d, 'stroke-width': round(width), ...(dash ? { 'stroke-dasharray': dash } : {}), opacity: round(alpha) });
/** The first part of a line, as much of it as `v` says, from 0 to 1. */
export const drawn = (d, v, tone, width = 2, alpha = 1) => ({ tag: 'path', tone, kind: 'stroke', d, pathLength: 1, 'stroke-width': round(width), 'stroke-dasharray': `${round(Math.min(Math.max(v, 0), 1) * 1.001)} 2`, opacity: v > 0.002 ? round(alpha) : 0 });
export const fillPath = (d, tone, alpha = 1) => ({ tag: 'path', tone, kind: 'fill', d, opacity: round(alpha) });
export const mark = (name, x, y, k, tone, alpha = 1) => ({ tag: 'path', tone, kind: name, d: MARKS[name], transform: `translate(${round(x)} ${round(y)}) scale(${round(Math.max(k, 0))})`, opacity: round(alpha) });
/** An icon, said from its middle. */
export const icon = (name, x, y, size, tone, alpha = 1) => ({ tag: 'path', tone, kind: 'icon', d: ICONS[name], 'fill-rule': 'evenodd', transform: `translate(${round(x - size / 2)} ${round(y - size / 2)}) scale(${round(size / 24)})`, opacity: round(alpha) });
export const logo = (href, x, y, size, alpha = 1) => ({ tag: 'image', href, x: round(x - size / 2), y: round(y - size / 2), width: round(size), height: round(size), opacity: round(alpha) });
export const word = (text, x, y, size, tone, alpha = 1, anchor = 'start', heavy = false) => ({ tag: 'text', tone, text, x: round(x), y: round(y), 'font-size': round(size), 'text-anchor': anchor, ...(heavy ? { heavy: '' } : {}), opacity: round(alpha) });

/** Several things that move, grow or fade together. They grow and turn about `ox` and `oy`. */
export function group(list, { x = 0, y = 0, k = 1, turn = 0, ox = 0, oy = 0, alpha = 1 } = {}) {
  const moves = [x || y ? `translate(${round(x)} ${round(y)})` : '', turn ? `rotate(${round(turn)} ${round(ox)} ${round(oy)})` : '', k === 1 ? '' : `translate(${round(ox)} ${round(oy)}) scale(${Math.round(Math.max(k, 0) * 1000) / 1000}) translate(${round(-ox)} ${round(-oy)})`];
  return { tag: 'g', list: flat(list), transform: moves.filter(Boolean).join(' ') || 'translate(0 0)', opacity: round(alpha) };
}
/** A window on a list: what goes out of it is not seen. Its corner is 0 0. */
export const pane = (x, y, w, h, list, alpha = 1) => { const [wide, high] = [Math.max(w, 0.01), Math.max(h, 0.01)].map(round); return { tag: 'svg', list: flat(list), x: round(x), y: round(y), width: wide, height: high, viewBox: `0 0 ${wide} ${high}`, opacity: round(alpha) }; };

/** Smooth horizontal-tangent cubic curve through `[x, y]` points. */
export function curvePath(pts) {
  if (!pts.length) return '';
  return pts.reduce((d, [x, y], i) => {
    if (!i) return `M${round(x)} ${round(y)}`;
    const [px, py] = pts[i - 1];
    const h = (x - px) * 0.45;
    return `${d} C${round(px + h)} ${round(py)} ${round(x - h)} ${round(y)} ${round(x)} ${round(y)}`;
  }, '');
}

/** Circular arc path from `a0` to `a1` radians (0 = top 12 o'clock, clockwise). */
export function arcPath(cx, cy, r, a0, a1) {
  const span = Math.max(Math.min(a1 - a0, Math.PI * 1.999), 0.002);
  const s = a0 - Math.PI / 2;
  const e = s + span;
  const x0 = cx + Math.cos(s) * r;
  const y0 = cy + Math.sin(s) * r;
  const x1 = cx + Math.cos(e) * r;
  const y1 = cy + Math.sin(e) * r;
  const large = span > Math.PI ? 1 : 0;
  return `M${round(x0)} ${round(y0)} A${round(r)} ${round(r)} 0 ${large} 1 ${round(x1)} ${round(y1)}`;
}

const NAMES = { tone: 'data-tone', kind: 'data-kind', heavy: 'data-heavy' };
const SVG = 'http://www.w3.org/2000/svg';
export function put(svg, list) {
  svg.has ??= [];
  list.forEach((one, i) => {
    let has = svg.has[i];
    if (!has || has.tag !== one.tag) {
      const node = document.createElementNS(SVG, one.tag);
      if (has) has.node.replaceWith(node); else svg.append(node);
      has = { tag: one.tag, node, was: {} };
      svg.has[i] = has;
    }
    for (const prev in has.was) {
      if (!(prev in one)) {
        delete has.was[prev];
        if (prev === 'text') has.node.textContent = '';
        else has.node.removeAttribute(NAMES[prev] ?? prev);
      }
    }
    for (const name in one) {
      if (name === 'tag' || name === 'list' || has.was[name] === one[name]) continue;
      has.was[name] = one[name];
      if (name === 'text') has.node.textContent = one.text; else has.node.setAttribute(NAMES[name] ?? name, one[name]);
    }
    // What nobody sees does not need its inside brought up to date.
    if (one.list && one.opacity > 0) put(has.node, one.list);
  });
  svg.has.splice(list.length).forEach(({ node }) => node.remove());
}
