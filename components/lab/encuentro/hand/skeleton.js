/**
 * The bones of a hand, in millimetres and at rest: the fingers go down z, the back of the hand looks up −y and the thumb
 * is at +x. It is a right hand; the robot's is one with longer fingers, seen in a mirror.
 *
 * Bones: 0 the palm, 1 the forearm, and then three to a finger, from the palm out: index, middle, ring, little, thumb.
 */
export const FINGERS = ['index', 'middle', 'ring', 'little', 'thumb'];
export const BONES = 35;
/** Of them, the ones that hold the hand up. The rest only carry skin: one half way in the wrist and in every joint, and the metacarpals of the ring and the little finger, along which the palm folds. */
const HOLDS = 17;
/** How much a joint swells as it shuts. */
const SWELLS = 1.6;
const [HALVES, FOLDS] = [18, 33];
/** The one half way in the wrist. */
export const HALF_WRIST = HOLDS;
export const WRIST = [0.4, -0.6, 6];
export const first = (finger) => 2 + FINGERS.indexOf(finger) * 3;

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));

// The person's, measured on the shape: where each joint turns, where the finger ends, its nail and how thick it is.
const PERSON = {
  index: { joints: [[31, -4.3, -94.6], [43.1, -1, -137.7], [49.4, 7.4, -164.5]], tip: [52.7, 12.6, -186.7], nail: [51.6, 7.6, -181.3], radius: [11, 9.9, 7.9, 6.2] },
  middle: { joints: [[9.7, -5.1, -95.5], [13.7, -1.4, -145], [17.1, 8.5, -177.7]], tip: [18.3, 14.7, -202.7], nail: [18, 8.6, -196.7], radius: [11.4, 9.7, 7.9, 6.3] },
  ring: { joints: [[-13.2, -0.1, -96.8], [-16.4, 3.8, -142.8], [-15.6, 15.6, -169.2]], tip: [-14.6, 21.4, -192.9], nail: [-16, 15.6, -187.1], radius: [11, 8.8, 7.5, 5.9] },
  little: { joints: [[-33.9, 6.7, -93.3], [-46.5, 10.9, -127.5], [-51.2, 16.3, -145.6]], tip: [-53.9, 20.4, -165.9], nail: [-54.6, 16.4, -160.3], radius: [10, 7.9, 6.9, 5.3] },
  thumb: { joints: [[25.3, 3.4, -14], [61.6, 11.2, -57.4], [78.9, 17.1, -88.3]], tip: [92.2, 19.4, -110.2], nail: [91.6, 17, -100.8], radius: [18, 12.6, 10.3, 8] },
};

/** The middle of the palm, where something put on an open hand rests. */
const HOLLOW = [2, 15, -60];
/** The middle of each pad the robot holds things with: how far along its last bone and how many millimetres under it. */
const PADS = { index: [0.62, 7.7], thumb: [0.62, 9.9] };

/** The bones of one hand. `stretch` makes each stretch of finger longer, from the palm out, and `slim` thinner. */
function bones({ stretch = [1, 1, 1], thumb = stretch, slim = 1 } = {}) {
  const chains = Object.fromEntries(FINGERS.map((finger) => {
    const { joints, tip, nail, radius } = PERSON[finger];
    const long = finger === 'thumb' ? thumb : stretch;
    const from = [...joints, tip];
    const to = [joints[0]];
    long.forEach((k, i) => to.push(add(to[i], mul(sub(from[i + 1], from[i]), k))));
    return [finger, { joints: to.slice(0, 3), tip: to[3], nail: add(to[3], sub(nail, tip)), radius: radius.map((r) => r * slim) }];
  }));
  /** Each bone at rest: where it turns, where it goes, which way its back looks and which way its side does. */
  const frames = [
    { at: [0, 0, 0], along: [0, 0, -1], back: [0, -1, 0], side: [-1, 0, 0], long: 98 },
    { at: WRIST, along: [0, 0, 1], back: [0, -1, 0], side: [1, 0, 0], long: 72 },
    ...FINGERS.flatMap((finger) => {
      const { joints, tip, nail } = chains[finger];
      const points = [...joints, tip];
      const last = unit(sub(tip, joints[2]));
      const off = sub(nail, joints[2]);
      const up = sub(off, mul(last, dot(off, last)));
      return joints.map((at, i) => {
        const way = sub(points[i + 1], at);
        const along = unit(way);
        const back = unit(sub(up, mul(along, dot(up, along))));
        return { at, along, back, side: cross(along, back), long: Math.hypot(...way) };
      });
    }),
  ];
  // What the rest of the page asks a hand for: its fingertips, the hollow of its palm and the pads it holds things between.
  const pads = Object.entries(PADS).map(([finger, [far, under]]) => { const bone = first(finger) + 2; const { at, along, back, long } = frames[bone]; return [`${finger}Pad`, [bone, sub(add(at, mul(along, long * far)), mul(back, under))]]; });
  const points = { ...Object.fromEntries(FINGERS.map((finger) => [finger, [first(finger) + 2, chains[finger].tip]])), ...Object.fromEntries(pads), palm: [0, HOLLOW] };
  return { chains, frames, points };
}

export const HANDS = { person: bones(), robot: bones({ stretch: [1.05, 1.2, 1.1], thumb: [1, 1.14, 1.08], slim: 0.95 }) };
const PARENTS = [-1, 0, ...FINGERS.flatMap((finger) => [{ ring: FOLDS, little: FOLDS + 1 }[finger] ?? 0, first(finger), first(finger) + 1])];
/** Where the palm folds, and how much each metacarpal goes when it does. */
const CREASES = [[[-6, 0, -26], 0.45], [[-14, 2, -24], 1]];
/** It folds towards the ball of the thumb, not straight. */
const FOLD = unit([-1, 0.3, 0]);

// Three rows of four, as the shaders read them.
export const turnAbout = (axis, angle, at = [0, 0, 0]) => {
  const [x, y, z] = axis;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const k = 1 - c;
  const m = [x * x * k + c, x * y * k - z * s, x * z * k + y * s, 0, y * x * k + z * s, y * y * k + c, y * z * k - x * s, 0, z * x * k - y * s, z * y * k + x * s, z * z * k + c, 0];
  for (let r = 0; r < 3; r += 1) m[r * 4 + 3] = at[r] - (m[r * 4] * at[0] + m[r * 4 + 1] * at[1] + m[r * 4 + 2] * at[2]);
  return m;
};
export const times = (a, b) => {
  const out = new Array(12);
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 4; c += 1) out[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0);
  }
  return out;
};
const apply = (m, p) => [0, 4, 8].map((r) => m[r] * p[0] + m[r + 1] * p[1] + m[r + 2] * p[2] + m[r + 3]);

/** The same turn, with what is around the joint made larger by as much as it would lose. */
const grown = (m, at, bend) => {
  const k = 1 / Math.cos(Math.min(Math.abs(bend), 2) / 4) ** SWELLS;
  if (k < 1.0005) return m;
  const out = m.slice();
  for (let r = 0; r < 3; r += 1) {
    out[r * 4 + 3] += (1 - k) * (m[r * 4] * at[0] + m[r * 4 + 1] * at[1] + m[r * 4 + 2] * at[2]);
    for (let c = 0; c < 3; c += 1) out[r * 4 + c] *= k;
  }
  return out;
};

/** Mixes two poses. */
export const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map((key) => [key, a[key].map((value, i) => value + ((b[key]?.[i] ?? value) - value) * t)]));

/**
 * Where every bone goes. A pose is, for every finger, how much each joint bends towards the palm and, at the knuckle, how
 * far it opens towards the thumb and turns on itself: `[bend, bend, bend, open, turn]`; `wrist` is `[bend, lean, turn]`.
 * All in radians.
 *
 * `root` is `{ turn: [yaw, pitch, roll], size, at, hold }`. The person's hand is laid with its index pointing to the left
 * of the screen and its back up, the robot's to the right; it turns around a point of its own (`hold`, the tip of the
 * index unless another is named; `pinch` is half way between its two pads) and that point ends exactly at `at`. Screen
 * units: x right, y down, z to the viewer.
 */
export function solve(who, pose, root) {
  const { frames, points } = HANDS[who];
  /** How a bone is turned from the one before it, or `share` of the way there. */
  const turned = (i, share = 1) => {
    const { at, along, back, side } = frames[i];
    if (i === 1) {
      const [bend, lean, turn] = pose.wrist.map((angle) => angle * share);
      return times(turnAbout([1, 0, 0], bend, at), times(turnAbout([0, 1, 0], lean, at), turnAbout([0, 0, 1], turn, at)));
    }
    const angles = pose[FINGERS[Math.floor((i - 2) / 3)]];
    const step = (i - 2) % 3;
    const bend = turnAbout(side, -angles[step] * share, at);
    if (step) return bend;
    return times(turnAbout(back, (angles[3] || 0) * share, at), times(turnAbout(along, (angles[4] || 0) * share, at), bend));
  };
  const { turn: [yaw, pitch, roll], size, at, hold = 'index' } = root;
  // From the way it rests to the way it is seen: on its side, its back up and the thumb towards the viewer.
  const lay = who === 'robot' ? [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0] : [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0];
  const world = times(turnAbout([0, 0, 1], pitch), times(turnAbout([0, 1, 0], yaw), times(turnAbout([1, 0, 0], roll), lay)));
  const all = [world];
  CREASES.forEach(([place_, much], i) => { all[FOLDS + i] = times(world, turnAbout(FOLD, -(pose.palm?.[0] || 0) * much, place_)); });
  frames.forEach((_, i) => { if (i) all[i] = times(all[PARENTS[i]], turned(i)); });
  // Half way in each joint the skin has a bone of its own. It grows as the joint shuts: a knuckle does not go flat.
  all[HOLDS] = times(world, turned(1, 0.5));
  frames.forEach(({ at: joint }, i) => { if (i > 1) all[HALVES + i - 2] = times(all[PARENTS[i]], grown(turned(i, 0.5), joint, pose[FINGERS[Math.floor((i - 2) / 3)]][(i - 2) % 3])); });
  const place = (name) => apply(all[points[name][0]], points[name][1]);
  const held = hold === 'pinch' ? mul(add(place('indexPad'), place('thumbPad')), 0.5) : place(hold);
  const rows = new Float32Array(BONES * 12);
  all.forEach((m, i) => {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) rows[i * 12 + r * 4 + c] = m[r * 4 + c] * size;
      rows[i * 12 + r * 4 + 3] = (m[r * 4 + 3] - held[r]) * size + at[r];
    }
  });
  return rows;
}

/** Where a point that a bone carries is, once the hand has been solved. */
const carriedBy = (rows, bone, point) => apply(rows.subarray(bone * 12, bone * 12 + 12), point);

/** Where a fingertip of a hand is once it has been solved. */
export const tipOf = (who, rows, finger) => carriedBy(rows, ...HANDS[who].points[finger]);

/** How far each arm goes behind the wrist, and how thick it is there and at its far end, in millimetres. */
export const ARMS = { person: { long: 380, thick: [24, 42] }, robot: { long: 1000, thick: [28, 65] } };

/** The room a solved hand takes: balls along its bones and its arm, `[x, y, z, radius]`. What is written keeps clear of them. */
export function ballsOf(who, rows, size) {
  const { chains } = HANDS[who];
  const { long, thick } = ARMS[who];
  const balls = [];
  const ball = (bone, point, radius) => balls.push([...carriedBy(rows, bone, point), radius * size]);
  [-10, -45, -84].forEach((z) => [-26, 26].forEach((x) => ball(0, [x, 0, z], 15)));
  for (let s = 20; s <= long; s += 25) ball(1, add(WRIST, [0, 0, s]), thick[0] + ((thick[1] - thick[0]) * s) / long);
  FINGERS.forEach((finger) => {
    const { joints, tip, radius } = chains[finger];
    const points = [...joints, tip];
    joints.forEach((joint, i) => {
      ball(first(finger) + i, joint, radius[i]);
      ball(first(finger) + i, mul(add(joint, points[i + 1]), 0.5), (radius[i] + radius[i + 1]) / 2);
    });
    ball(first(finger) + 2, tip, radius[3] * 0.6);
  });
  return balls;
}
