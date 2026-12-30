import { clamp, easeInOut } from '../../../base/clock';

/**
 * What happens once the way in has brought the ground, in seconds from when it is `ready`: the symbol is made, thin lines go out of it to both
 * sides, the systems are plugged in and the places of what is made with them open. There it waits until who looks has the symbol in front.
 * Then the data go: each line swells, the channel fills up with NeuralBI's colour, and so do the ways out.
 */
const PARTS = { WORDS: [0, 0], BLOCKS: [0, 0.6], LINES: [0.12, 0.6], CARDS: [0.3, 0.55], PLUGS: [0.36, 0.42], GATE: [1.05, 0], FLOWS: [1.05, 0.8], FILLS: [1.62, 0.34], OPENS: [1.86, 0.44], FOLLOWS: [2.05, 0.6] };
/** All of it is there this long after the ground is. */
const REST = 2.7;
export const storyOf = ({ ready }) => ({ ...Object.fromEntries(Object.entries(PARTS).map(([name, [from, long]]) => [name, [ready + from, long]])), WHOLE: ready + REST });

export const done = (at, [from, long], late = 0, how = easeInOut) => how(clamp((at - from - late) / long));

/**
 * What keeps the time: `at` goes on by itself, and back at more than twice that pace. `wanted` says whether it goes or comes back, `jumps`
 * that there is no way, and `waits` are the seconds it does not go past until each one may: `[when, may]`.
 */
export function step(at, dt, { wanted, jumps, waits, whole }) {
  if (jumps) return wanted ? whole : 0;
  if (!wanted) return Math.max(at - dt * 2.4, 0);
  const next = Math.min(at + dt, whole);
  const [stop] = waits.find(([when, may]) => !may && at <= when && next > when) ?? [next];
  return stop;
}
