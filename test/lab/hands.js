import fs from 'fs';
import path from 'path';
import { turned } from '../../components/lab/encuentro/blocks';
import { buildRobot, STRIDE as HARD } from '../../components/lab/encuentro/hand/robot';
import { FINGERS, sub } from '../../components/lab/encuentro/hand/skeleton';
import { readHand, STRIDE as SOFT } from '../../components/lab/encuentro/hand/skin';

/** Both hands point by point, as they are drawn: what a hand goes into can only be told on its own shape. */
const file = fs.readFileSync(path.resolve(__dirname, '../../public/assets/lab/encuentro/hand.bin'));
const [robot, person] = [buildRobot().data, readHand(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)).data];
const rowsOf = (data, stride) => Array.from({ length: data.length / stride }, (_, i) => data.subarray(i * stride, (i + 1) * stride));
const SHAPES = {
  robot: rowsOf(robot, HARD).map((one) => ({ point: [...one.subarray(0, 3)], bones: [[one[6], 1]] })),
  person: rowsOf(person, SOFT).map((one) => ({ point: [...one.subarray(0, 3)], bones: [0, 1, 2, 3].map((k) => [one[6 + k], one[10 + k]]).filter(([, much]) => much > 0.001) })),
};
const NAMES = ['palm', 'arm', ...FINGERS.flatMap((finger) => [1, 2, 3].map((n) => `${finger} ${n}`))];

/** Where one of every so many points of a solved hand is, and the bone that carries most of it. */
export function pointsOf(who, rows, every = 1) {
  return SHAPES[who].filter((_, i) => i % every === 0).map(({ point: [x, y, z], bones }) => {
    const at = [0, 1, 2].map((r) => bones.reduce((sum, [bone, much]) => { const k = bone * 12 + r * 4; return sum + much * (rows[k] * x + rows[k + 1] * y + rows[k + 2] * z + rows[k + 3]); }, 0));
    const [bone] = bones.reduce((most, one) => (one[1] > most[1] ? one : most));
    return { at, bone, name: NAMES[bone] ?? 'joint' };
  });
}

/** A place as a thing that lies `{ at, spin }` has it: across it, down it and out of it. */
export const inside = ({ at, spin: [a, b, c, d] }, place) => turned([-a, -b, -c, d], sub(place, at));

/** How far a place is in a box, by the shortest way out: less than nothing if it is not. A slab has its face where it is, and its back behind it; a block, its middle. */
export function deepIn({ size, ...thing }, place) {
  const [x, y, z] = inside(thing, place);
  if (!Array.isArray(size)) return size / 2 - Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
  return Math.min(size[0] / 2 - Math.abs(x), size[1] / 2 - Math.abs(y), -z, z + size[2]);
}
