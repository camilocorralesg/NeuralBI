import { clamp } from '../../../base/clock';
import { shift } from './trail';

/** How far over the row of fields the picture goes, besides what there is between them: as much as their round corners. */
const OVER = 30;
const DOWN = Math.PI / 2;

/** Where everything is in the panel. `bottom` is where the row of fields ends on the screen. */
export function read(panel, bottom) {
  const find = (what) => [...panel.querySelectorAll(`[data-${what}]`)];
  const local = (element) => { let [x, y, it] = [0, 0, element]; while (it && it !== panel) { x += it.offsetLeft; y += it.offsetTop; it = it.offsetParent; } return [x, y, element.offsetWidth, element.offsetHeight]; };
  const gap = clamp(bottom === undefined ? 0 : panel.getBoundingClientRect().top - bottom, 0, 60);
  return {
    w: panel.clientWidth, h: panel.clientHeight, gap, over: gap + OVER, round: parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0,
    neck: local(find('neck')[0]), systems: find('system').map(local), ends: find('end').map(local), arts: find('art').map(local),
  };
}

/** What follows from that: `stands` says that the data fall, and if not they go to the right; `wide` is how wide the channel is across them, and `deep` how far it goes. */
export function lay(places) {
  const { neck, systems } = places;
  const stands = systems[1][0] - systems[0][0] > systems[1][1] - systems[0][1];
  const [wide, deep] = stands ? [neck[2], neck[3]] : [neck[3], neck[2]];
  const sun = [neck[0] + neck[2] / 2, neck[1] + neck[3] / 2];
  return {
    ...places, stands, wide, deep, sun, heading: stands ? DOWN : 0,
    out: clamp(wide * 0.115, 13, 30),
    bend: clamp(wide * 0.19, 18, 48),
    symbol: Math.min(neck[3] * (stands ? 0.8 : 0.62), neck[2] * (stands ? 0.62 : 0.86)),
  };
}

/** The middle of a side of a box, or the point `across` it: the side the data come in by, or the one they go out by. */
export const side = ([x, y, w, h], out, stands, across = 0.5) => (stands ? [x + w * across, y + (out ? h : 0)] : [x + (out ? w : 0), y + h * across]);

/** The three ways out. The first and the last one leave along the edge of the channel. */
export function outsOf({ stands, heading, neck, ends, wide, out, bend }) {
  const places = ends.map((box) => side(box, 0, stands)[stands ? 0 : 1]);
  return ends.map((box, k) => {
    const order = places.filter((one) => one < places[k]).length;
    const port = order === 1 ? wide / 2 : order ? wide - out + 0.8 : out - 0.8;
    const [a, b] = [side(neck, 1, stands, port / wide), side(box, 0, stands)];
    const ahead = stands ? b[1] - a[1] : b[0] - a[0];
    const way = shift(a, b, ahead * 0.52, Math.min(bend, ahead * 0.46), heading, [0, 12]);
    return { way, long: way.long };
  });
}

