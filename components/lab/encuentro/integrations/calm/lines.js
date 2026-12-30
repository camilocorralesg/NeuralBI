import { SYSTEMS } from '../channel/flow';
import { side } from '../channel/layout';
import { shift } from '../channel/trail';

/** How much of its share of the plate each system's way fills, and the least there is between one way and the next one. */
const [FILLS, APART] = [{ stands: 0.66, lies: 0.86 }, 5];

/** How much of the plate is for the system that is told, in parts of what each one would have. */
const WIDER = 1.7;
export const sharesOf = (told) => Array.from({ length: SYSTEMS }, (_, i) => (i === told ? WIDER : (SYSTEMS - WIDER) / (SYSTEMS - 1)) / SYSTEMS);
/** How far from the corners of its plate the ways get to the symbol, and how far under it they go. */
const [PORTS, UNDER] = [18, 8];
/** The plan with the plate of the symbol as the ways see it: they get to it and leave it between its corners. */
export function ported(plan) {
  const [x, y, w, h] = plan.neck;
  return { ...plan, ...(plan.stands ? { neck: [x + PORTS, y + UNDER, w - PORTS * 2, h - UNDER * 2], wide: w - PORTS * 2 } : { neck: [x + UNDER, y + PORTS, w - UNDER * 2, h - PORTS * 2], wide: h - PORTS * 2 }) };
}

/**
 * The ways of the six systems to the plate of the symbol. The one that is told is wider, so the ones that bend to the same side do it as far
 * apart as they are wide: first the ones that are nearer to where they go, and none of them touches another. Where there is no room for
 * that, all of them are thinner.
 */
export function linesOf({ stands, heading, neck, systems, wide, bend }, shares) {
  const along = stands ? 0 : 1;
  const starts = systems.map((box) => side(box, 1, stands)[along]);
  let from = 0;
  const ports = shares.map((share) => { from += share; return neck[along] + (from - share / 2) * wide; });
  const goes = starts.map((start, i) => Math.sign(ports[i] - start) || 1);
  const much = stands ? FILLS.stands : FILLS.lies;
  const spans = shares.map((share) => share * wide * much);
  const ahead = stands ? neck[1] - systems[0][1] - systems[0][3] : neck[0] - systems[0][0] - systems[0][2];
  // Those of one side, from the first that bends to the last one.
  const sides = [1, -1].map((way) => Array.from({ length: SYSTEMS }, (_, i) => (way > 0 ? SYSTEMS - 1 - i : i)).filter((i) => goes[i] === way));
  const needs = sides.map((all) => all.reduce((sum, i) => sum + spans[i] + APART, 0));
  const fits = Math.min(1, Math.max(ahead - bend * 1.1, 12) / Math.max(...needs, 1));
  const middles = Array(SYSTEMS).fill(ahead / 2);
  sides.forEach((all, k) => { let at = (ahead - needs[k] * fits) / 2; all.forEach((i) => { const span = (spans[i] + APART) * fits; middles[i] = at + span / 2; at += span; }); });
  return systems.map((box, i) => {
    const [a, b] = [side(box, 1, stands), stands ? [ports[i], neck[1]] : [neck[0], ports[i]]];
    const way = shift(a, b, middles[i], bend, heading, [6, 4]);
    return { way, long: way.long, half: (spans[i] * fits) / 2 };
  });
}
