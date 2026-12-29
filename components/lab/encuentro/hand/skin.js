import { add, cross, dot, FINGERS, first, HANDS, mul, sub, unit } from './skeleton';

const { chains: CHAINS, frames: FRAMES } = HANDS.person;

/**
 * The person's hand. Its shape comes from the two realistic bodies of Blender Studio's Human Base Meshes, which are in the
 * public domain (CC0): half of each one's right hand and forearm, in one same pose. The file holds the net of big faces, how far
 * every point of the two finer nets is from the middle of what it splits, and which bones carry the skin. Everything else
 * (triangles, normals and what kind of skin each point is) is worked out here.
 */
export const HAND_FILE = '/NeuralBI/assets/lab/encuentro/hand.bin';

/** Numbers to a point: place, normal, four bones, their weights, and what kind of skin it is. */
export const STRIDE = 18;

/** What a face of the big net is: palm, a piece of the finger so many from the first one, arm, or the nail of a finger. */
export const [ARM, NAILS] = [6, 11];

/**
 * Splits every face in four: its corner, the middles of the two edges that meet there and its own middle. The new points come after the
 * `count` there were, first one for each edge, as they are found, and then one for each face.
 */
export function split(faces, count) {
  const found = new Map();
  const edges = [];
  const middle = (a, b) => {
    const key = a < b ? a * 65536 + b : b * 65536 + a;
    if (!found.has(key)) { found.set(key, edges.length); edges.push([a, b]); }
    return count + found.get(key);
  };
  const around = faces.map((face) => face.map((a, i) => middle(a, face[(i + 1) % 4])));
  return { edges, faces: faces.flatMap((face, f) => face.map((a, i) => [a, around[f][i], count + edges.length + f, around[f][(i + 3) % 4]])) };
}

/** The bones of a point that is between others: what carries them, in the same measure. The four that do most stay. */
function shared(list) {
  const all = new Map();
  list.forEach((one) => one.forEach(([bone, weight]) => all.set(bone, (all.get(bone) || 0) + weight)));
  const most = [...all].filter(([, weight]) => weight).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = most.reduce((sum, [, weight]) => sum + weight, 0);
  return most.map(([bone, weight]) => [bone, weight / total]);
}

export function readHand(buffer) {
  const [count, faceCount, scale, fine, near, far] = new Uint16Array(buffer, 0, 6);
  let at = 12;
  const take = (Kind, long) => { const list = new Kind(buffer, at, long); at += list.byteLength; return list; };
  const net = take(Uint16Array, faceCount * 4);
  const place = take(Int16Array, count * 3);
  const kinds = take(Uint8Array, faceCount);
  const off = take(Int8Array, (near + far) * 3);
  const carries = take(Uint8Array, (count + near) * 8);

  const big = Array.from({ length: faceCount }, (_, f) => [...net.subarray(f * 4, f * 4 + 4)]);
  const points = Array.from({ length: count }, (_, i) => [0, 1, 2].map((k) => place[i * 3 + k] / scale));
  const bones = Array.from({ length: count + near }, (_, i) => [0, 1, 2, 3].map((k) => [carries[i * 8 + k], carries[i * 8 + 4 + k] / 255]));
  let faces = big;
  for (let step = 0; step < 2; step += 1) {
    const from = points.length;
    const next = split(faces, from);
    [...next.edges, ...faces].forEach((parents, i) => {
      const n = (from - count + i) * 3;
      points.push([0, 1, 2].map((k) => parents.reduce((sum, p) => sum + points[p][k], 0) / parents.length + off[n + k] / fine));
      if (step) bones.push(shared(parents.map((p) => bones[p])));
    });
    ({ faces } = next);
  }

  const normals = points.map(() => [0, 0, 0]);
  const owner = new Uint8Array(points.length);
  const [nail, touches] = [new Uint8Array(points.length), new Uint8Array(points.length)];
  faces.forEach((face, f) => {
    const [a, b, c, d] = face.map((p) => points[p]);
    const n = cross(sub(c, a), sub(d, b));
    const kind = kinds[f >> 4];
    const finger = kind >= NAILS ? kind - NAILS + 1 : kind < ARM ? kind : 0;
    face.forEach((p) => {
      normals[p] = add(normals[p], n);
      touches[p] += 1;
      if (finger) owner[p] = finger;
      if (kind >= NAILS) nail[p] += 1;
    });
  });

  const data = new Float32Array(points.length * STRIDE);
  points.forEach((p, i) => {
    const n = unit(normals[i]);
    const held = [0, 1, 2, 3].map((k) => bones[i][k] ?? [0, 0]);
    const { along, side, back } = lies(p, owner[i]);
    data.set([...p, ...n, ...held.map(([bone]) => bone), ...held.map(([, weight]) => weight), along, side, dot(n, back), nail[i] / touches[i]], i * STRIDE);
  });
  const index = new Uint16Array(faces.length * 6);
  faces.forEach(([a, b, c, d], i) => index.set([a, b, c, a, c, d], i * 6));
  return { data, index };
}

/**
 * Where on the hand a point is. `along` runs 0 to 3 from the knuckle to the tip of its finger, and goes under 0 in the palm and the
 * arm; `side` is where it is across, and `back` is the way the back of that piece looks.
 */
function lies(p, owner) {
  if (!owner) return { along: p[2] > 0 ? -1 - p[2] / 100 : -1 - Math.max(p[2], -100) * 0.009, side: p[0] / 40, back: [0, -1, 0] };
  const finger = FINGERS[owner - 1];
  const { joints, tip, radius } = CHAINS[finger];
  const base = first(finger);
  const past = (i) => dot(sub(p, joints[i]), unit(add(FRAMES[base + i - 1].along, FRAMES[base + i].along))) > 0;
  const step = past(2) ? 2 : past(1) ? 1 : 0;
  const from = joints[step];
  const way = sub(step < 2 ? joints[step + 1] : tip, from);
  const t = dot(sub(p, from), way) / dot(way, way);
  const { side, back } = FRAMES[base + step];
  return { along: step + Math.min(Math.max(t, -0.6), 1.2), side: dot(sub(p, add(from, mul(way, t))), side) / radius[step + 1], back };
}
