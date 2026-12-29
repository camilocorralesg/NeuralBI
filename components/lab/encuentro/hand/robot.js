import { lerp } from '../../base/clock';
import { add, ARMS, cross, dot, FINGERS, first, HALF_WRIST, HANDS, mul, sub, unit, WRIST } from './skeleton';

const { chains: CHAINS, frames: FRAMES } = HANDS.robot;

/** What a piece of the robot is made of: its white shells, bare metal, the dark mechanics inside, what it touches things with, and light. */
export const [SHELL, METAL, DARK, SOFT, LIGHT] = [1, 2, 3, 4, 5];
/** Numbers to a point: place, normal, bone, material, and where it is on its piece: along it in millimetres and around it. */
export const STRIDE = 10;

const round = (value, power) => Math.sign(value) * Math.abs(value) ** (2 / power);
const place = ({ at, along, back, side }, s, x, y) => add(at, add(mul(along, s), add(mul(side, x), mul(back, y))));

/**
 * A piece turned along a bone. Each ring is `[s, wide, high, kind, { power, lift, tilt, soft }]`: how far along, half its width and half
 * its height, and what the stretch from there to the next ring is made of. An edge is sharp unless the stretch is `soft`; `lift` moves the
 * ring towards the back of the hand, and `tilt` its lower side along the bone.
 */
function turned(out, { bone, frame, rings, around = 24 }) {
  const { along } = frame;
  const point = ([s, wide, high, , { power = 2, lift = 0, tilt = 0 } = {}], a) => place(frame, s + (tilt * (1 - Math.sin(a))) / 2, wide * round(Math.cos(a), power), high * round(Math.sin(a), power) + lift);
  const normal = (one, two, a) => {
    const [ahead, behind] = [a + 0.02, a - 0.02];
    const across = sub(add(point(one, ahead), point(two, ahead)), add(point(one, behind), point(two, behind)));
    const n = unit(cross(across, sub(point(two, a), point(one, a))));
    const middle = place(frame, (one[0] + two[0]) / 2, 0, ((one[4]?.lift || 0) + (two[4]?.lift || 0)) / 2);
    const outward = sub(mul(add(point(one, a), point(two, a)), 0.5), middle);
    return dot(n, outward) + dot(n, along) * Math.sign(one[1] - two[1]) * 0.4 >= 0 ? n : mul(n, -1);
  };
  rings.slice(0, -1).forEach((one, i) => {
    const two = rings[i + 1];
    const start = out.data.length / STRIDE;
    const [before, after] = [i && one[4]?.soft && rings[i - 1][4]?.soft ? rings[i - 1] : null, two[4]?.soft && one[4]?.soft && rings[i + 2] ? rings[i + 2] : null];
    for (let k = 0; k <= around; k += 1) {
      const a = (k / around) * Math.PI * 2 + 0.0001;
      const n = normal(one, two, a);
      const [na, nb] = [before ? unit(add(n, normal(before, one, a))) : n, after ? unit(add(n, normal(two, after, a))) : n];
      out.data.push(...point(one, a), ...na, bone, one[3], one[0], a, ...point(two, a), ...nb, bone, one[3], two[0], a);
      if (k) { const v = start + k * 2; out.index.push(v - 2, v - 1, v, v - 1, v + 1, v); }
    }
  });
}

/** How far apart the rings of an edge are from it, and how round it is, in millimetres. */
const [EDGE, EASED] = [[0, 0.12, 0.5, 1.2, 2.2], 2.2];
/** From 0 to 1, close together at both ends: a stretch `long` millimetres long with an edge at each one. */
const spaced = (long, many) => { const ends = EDGE.map((d) => Math.min(d / long, 0.5)); const [a, b] = [ends.at(-1), 1 - ends.at(-1)]; return [...ends, ...Array.from({ length: many }, (_, i) => a + ((b - a) * (i + 1)) / (many + 1)), ...ends.map((v) => 1 - v).reverse()]; };

/**
 * A plate that lies on a body, `body(s)` being its section `[x, y, wide, high, power]` so far along. It covers `[from, to]` along it and
 * `arc` around it; its corners are round and its edges are eased and go under, so that between two plates there is a dark line.
 */
function plate(out, { bone, frame, body, span: [from, to], arc: [a0, a1], corner = 9, lift = 0.9, kind = SHELL, many = [40, 18], groove }) {
  const at = (s, a, off) => {
    const [x, y, wide, high, power] = body(s);
    const out_ = Math.hypot(Math.cos(a) / wide, Math.sin(a) / high);
    return place(frame, s, x + wide * round(Math.cos(a), power) + (Math.cos(a) / wide / out_) * off, y + high * round(Math.sin(a), power) + (Math.sin(a) / high / out_) * off);
  };
  const half = (from + to) / 2;
  let wide = 0;
  for (let i = 0; i < 24; i += 1) wide += Math.hypot(...sub(at(half, a0 + ((a1 - a0) * (i + 1)) / 24, 0), at(half, a0 + ((a1 - a0) * i) / 24, 0)));
  const surface = (u, v) => {
    const aside = Math.min(u, 1 - u) * wide;
    const cut = aside < corner ? corner - Math.sqrt(Math.max(corner ** 2 - (corner - aside) ** 2, 0)) : 0;
    const long = to - from - cut * 2;
    const inner = Math.min(aside, Math.min(v, 1 - v) * long);
    const sinks = inner < EASED ? EASED - Math.sqrt(EASED ** 2 - (EASED - inner) ** 2) : 0;
    const s = from + cut + long * v;
    const a = a0 + (a1 - a0) * u;
    return at(s, a, lift - sinks - (groove ? groove(s, at(s, a, 0)) : 0));
  };
  const [us, vs] = [spaced(wide, many[0]), spaced(to - from, many[1])];
  const start = out.data.length / STRIDE;
  const middle = place(frame, half, body(half)[0], body(half)[1]);
  us.forEach((u, i) => vs.forEach((v, j) => {
    const [du, dv] = [0.0015, 0.0015];
    const p = surface(u, v);
    let n = unit(cross(sub(surface(Math.min(u + du, 1), v), surface(Math.max(u - du, 0), v)), sub(surface(u, Math.min(v + dv, 1)), surface(u, Math.max(v - dv, 0)))));
    if (dot(n, sub(p, middle)) < 0) n = mul(n, -1);
    out.data.push(...p, ...n, bone, kind, v * (to - from), u);
    if (i && j) { const b = start + i * vs.length + j; out.index.push(b - vs.length - 1, b - vs.length, b, b - vs.length - 1, b, b - 1); }
  }));
}

/**
 * A white shell between two joints, `a` and `b` round. On the back it gets nearly to the middle of each one, so that a straight finger
 * is one line; underneath it is cut back, for it to bend. Half way it is a little slimmer from side to side and fuller underneath.
 */
const shell = (long, a, b) => {
  const [from, to] = [a * 0.46, long - b * 0.46];
  const ring = (s, r, kind, belly = 0) => { const t = (s - from) / (to - from); const own = (a + (b - a) * t) * r; return [s, own * (1.01 - belly * 0.5), own * (0.99 + belly), kind, { power: 2.15, tilt: lerp(a * 0.66, -b * 0.72, t), lift: -own * belly, soft: kind === SHELL }]; };
  return [
    ring(from + 1.8, 0.6, DARK), ring(from + 0.5, 0.84, SHELL), ring(from + 0.05, 0.9, SHELL), ring(from + 0.35, 0.955, SHELL), ring(from + 1.6, 1, SHELL),
    ring(from + (to - from) * 0.28, 0.995, SHELL, 0.03), ring(from + (to - from) * 0.5, 0.985, SHELL, 0.055), ring(from + (to - from) * 0.72, 0.99, SHELL, 0.03),
    ring(to - 1.6, 1, SHELL), ring(to - 0.35, 0.955, SHELL), ring(to - 0.05, 0.9, SHELL), ring(to - 0.5, 0.84, DARK), ring(to - 1.8, 0.6, DARK),
  ];
};
/** A ball of so many rings. */
const ball = (r, kind, squash = 1, many = 10) => Array.from({ length: many + 1 }, (_, i) => { const a = (i / many) * Math.PI; return [-Math.cos(a) * r * squash, Math.max(Math.sin(a) * r, 0.01), Math.max(Math.sin(a) * r, 0.01), kind, { soft: true }]; });
/** The end of the axle a joint turns on. */
const axle = (r, out_) => [[out_ - 2, r, r, DARK], [out_ - 0.2, r, r, DARK], [out_ - 0.2, r * 0.8, r * 0.8, METAL], [out_ + 0.2, r * 0.66, r * 0.66, METAL], [out_ + 0.2, r * 0.3, r * 0.3, DARK], [out_ - 0.5, 0.01, 0.01, DARK]];

/** The palm, `[along, x, y, wide, high, power]`: the person's, a little thinner. */
const PALM = [[0, 0, -2.5, 25, 17, 2.3], [10, 0, -4.5, 31, 19.5, 2.4], [22, -1, -5.5, 34.5, 20, 2.5], [42, -0.5, -5, 38.5, 19, 2.6], [62, -0.5, -2.8, 41, 17, 2.7], [78, -0.5, -1, 41.5, 15.5, 2.8], [88, -0.5, 0, 40.5, 13.5, 2.8], [94, -0.5, 0, 36, 9, 2.8]];
/** The arm from the wrist to where it is thickest, and on from there. */
const ARM = [[10, 0, 0, 25.5, 22.5, 2.2], [30, 1, 0, 27, 24.5, 2.2], [60, 2, 0, 29.5, 28, 2.15], [100, 2, 1, 34.5, 34, 2.1], [140, 1, 2, 39, 39.5, 2.1], [190, 0, 3, 41.5, 42.5, 2.1], [250, 0, 3, 42, 42.5, 2.1], [ARMS.robot.long, 0, 3, 54, 53, 2.1]];
/** A section of a body between the ones that are written down, with no corner at them. */
const between = (table) => (s) => {
  const past = table.findIndex(([at]) => at > s);
  const i = past < 0 ? table.length - 1 : Math.max(past, 1);
  const [a, b, c, d] = [table[Math.max(i - 2, 0)], table[i - 1], table[i], table[Math.min(i + 1, table.length - 1)]];
  const t = (s - b[0]) / (c[0] - b[0]);
  const slope = (p, q, k) => ((q[k] - p[k]) / (q[0] - p[0] || 1)) * (c[0] - b[0]);
  return [1, 2, 3, 4, 5].map((k) => {
    const [m, n] = [slope(a, c, k), slope(b, d, k)];
    return (2 * b[k] - 2 * c[k] + m + n) * t ** 3 + (3 * c[k] - 3 * b[k] - 2 * m - n) * t * t + m * t + b[k];
  });
};
const [palmAt, armAt] = [PALM, ARM].map(between);
/** A closed shell on a body, from one place of it to another, `less` than it all around. */
const sleeve = (body, from, to, kind, { less = 0, steps = 6, edge = true } = {}) => {
  const ring = (s, off, own = kind, more) => { const [, y, wide, high, power] = body(s); return [s, wide - less - off, high - less - off, own, { power, lift: y, ...more }]; };
  const inside = Array.from({ length: steps }, (_, i) => ring(from + 1.8 + ((to - from - 3.6) * i) / (steps - 1), 0, kind, { soft: true }));
  return edge ? [ring(from + 1.6, 6, DARK), ring(from + 0.4, 2.4, kind, { soft: true }), ring(from, 1.5, kind, { soft: true }), ring(from + 0.4, 0.6, kind, { soft: true }), ...inside, ring(to - 0.4, 0.6, kind, { soft: true }), ring(to, 1.5, kind, { soft: true }), ring(to - 0.4, 2.4, DARK), ring(to - 1.6, 6, DARK)] : inside;
};

/** The robot's hand on the same bones as the person's, and with its proportions: white shells round and smooth, each one stiff, and a dark line where one ends and the next begins. */
export function buildRobot() {
  const out = { data: [], index: [] };
  const across = ({ at, along, back, side }) => ({ at, along: side, back, side: along });

  FINGERS.forEach((finger) => {
    const { radius } = CHAINS[finger];
    const base = first(finger);
    const thumb = finger === 'thumb';
    [0, 1, 2].forEach((step) => {
      const bone = base + step;
      const frame = FRAMES[bone];
      const { long } = frame;
      const [r, s] = [radius[step] * (thumb && !step ? 0.8 : 1), radius[step + 1]];
      // The joint is a white ball too: a finger that bends goes on being one shape.
      turned(out, { bone, frame: across(frame), around: 20, rings: ball(r * 0.955, thumb && !step ? DARK : SHELL, 0.97) });
      if (step) [-1, 1].forEach((way) => turned(out, { bone, frame: { ...across(frame), along: mul(frame.side, way) }, around: 14, rings: axle(r * 0.4, r * 0.95) }));
      if (step < 2) { turned(out, { bone, frame, rings: shell(long, r, s) }); return; }
      const from = r * 0.46;
      // The last one ends in the soft tip it touches with, and a thin ring of light is where that begins.
      const seam = long * 0.4;
      const [look, tip] = [{ power: 2.1, tilt: 1.4 }, (t, k, lift) => [long * t, s * k * 1.05, s * k * 0.97, SOFT, { power: 2.1, lift: -s * lift, soft: true }]];
      turned(out, { bone, frame, rings: [
        [from + 1.5, r * 0.6, r * 0.6, DARK, { ...look, tilt: r * 0.66 }], [from + 0.45, r * 0.82, r * 0.82, SHELL, { ...look, tilt: r * 0.66, soft: true }], [from + 0.05, r * 0.89, r * 0.89, SHELL, { ...look, tilt: r * 0.66, soft: true }], [from + 0.35, r * 0.95, r * 0.95, SHELL, { ...look, tilt: r * 0.66, soft: true }], [from + 1.7, r, r * 0.99, SHELL, { ...look, tilt: r * 0.6, soft: true }],
        [seam - 1.6, r * 0.985, r * 0.97, SHELL, { ...look, lift: -r * 0.08, soft: true }], [seam - 1, r * 0.95, r * 0.93, DARK, { ...look, lift: -r * 0.08 }], [seam - 0.9, r * 0.88, r * 0.86, LIGHT, { ...look, lift: -r * 0.08 }], [seam + 0.7, r * 0.875, r * 0.855, DARK, { ...look, lift: -r * 0.08 }],
        [seam + 0.8, r * 0.94, r * 0.92, SOFT, { ...look, lift: -r * 0.09, soft: true }], tip(0.5, 1.16, 0.18), tip(0.62, 1.12, 0.22), tip(0.74, 1.01, 0.2), tip(0.84, 0.84, 0.15), tip(0.92, 0.6, 0.09), tip(0.975, 0.32, 0.04), tip(1, 0.01, 0.02),
      ] });
    });
  });

  // The palm: dark inside, a plate all over its back that shows the bones under it, and pads where it holds things.
  const palm = { at: [0, 0, 0], along: [0, 0, -1], back: [0, -1, 0], side: [-1, 0, 0] };
  turned(out, { bone: 0, frame: palm, around: 30, rings: [[-1, 12, 10, DARK, { power: 2.3, lift: -2.5 }], ...sleeve(palmAt, 0, 92, DARK, { less: 1.4, steps: 12, edge: false }), [93.5, 26, 6, DARK, { power: 2.8 }]] });
  // Between one finger and the next the plate sinks a little, less and less towards the wrist.
  const knuckles = ['index', 'middle', 'ring', 'little'].map((finger) => CHAINS[finger].joints[0][0]);
  const valleys = [0, 1, 2].map((i) => (knuckles[i] + knuckles[i + 1]) / 2);
  const groove = (s, [x]) => { const far = s / 94; return valleys.reduce((sum, valley) => sum + Math.exp(-(((x - valley * (0.42 + 0.58 * far)) / 1.7) ** 2)), 0) * 1.5 * Math.min(Math.max((s - 26) / 34, 0), 1); };
  plate(out, { bone: 0, frame: palm, body: palmAt, span: [4, 87], arc: [-0.42, Math.PI + 0.42], corner: 15, many: [58, 20], groove });
  [[[8, 57], [Math.PI * 1.52, Math.PI * 1.9], 11], [[60.5, 88], [Math.PI * 1.1, Math.PI * 1.9], 8], [[24, 57], [Math.PI * 1.16, Math.PI * 1.49], 9]].forEach(([span, arc, corner]) => plate(out, { bone: 0, frame: palm, body: palmAt, span, arc, corner, lift: 1.2, kind: SOFT, many: [18, 8] }));

  // The wrist: four rings that follow it as it bends, and the sleeve of the arm, that goes on until it leaves the screen.
  const arm = { at: WRIST, along: [0, 0, 1], back: [0, -1, 0], side: [1, 0, 0] };
  turned(out, { bone: HALF_WRIST, frame: arm, around: 24, rings: ball(19, DARK) });
  [[0, -7], [HALF_WRIST, -2], [HALF_WRIST, 3], [1, 8]].forEach(([bone, s], i) => turned(out, { bone, frame: arm, around: 28, rings: [[s - 2.1, 19.5, 16.5, DARK, { soft: true }], [s - 1, 22.6 + i * 0.5, 19.2 + i * 0.5, DARK, { soft: true }], [s + 1, 22.6 + i * 0.5, 19.2 + i * 0.5, DARK, { soft: true }], [s + 2.1, 19.5, 16.5, DARK, { soft: true }]] }));
  turned(out, { bone: 1, frame: arm, around: 34, rings: sleeve(armAt, 12, 27, SHELL, { steps: 3 }) });
  // The light of the wrist is shut on its side: when the hand bends, nobody sees it through the gap that opens.
  turned(out, { bone: 1, frame: arm, around: 34, rings: [[13.6, 0.01, 0.01, DARK], [14, 23.2, 20.4, DARK], [25, 24, 21.5, LIGHT, { power: 2.2 }], [31, 24.4, 22, LIGHT, { power: 2.2 }]] });
  turned(out, { bone: 1, frame: arm, around: 34, rings: sleeve(armAt, 29.2, 196, SHELL, { steps: 12 }) });
  turned(out, { bone: 1, frame: arm, around: 34, rings: [[192, 38, 38, DARK, { lift: 3 }], [202, 38, 38, DARK, { lift: 3 }]] });
  turned(out, { bone: 1, frame: arm, around: 34, rings: sleeve(armAt, 198.4, ARMS.robot.long, SHELL, { steps: 10 }) });
  return { data: new Float32Array(out.data), index: new Uint16Array(out.index) };
}
