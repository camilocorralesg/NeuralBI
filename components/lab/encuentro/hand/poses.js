import { clamp, lerp } from '../../base/clock';
import { blend, FINGERS } from './skeleton';

/** The fingers the robot does not hold things with. */
const FOLDED = { middle: [0.55, 0.6, 0.35, 0, 0], ring: [0.62, 0.66, 0.4, 0, 0], little: [0.6, 0.6, 0.36, 0, 0], wrist: [0, 0, 0] };
/** The same, shut into the palm: nothing but the two that hold a thing gets as far as what is around it. */
const TUCKED = { middle: [0.52, 1.4, 0.7, 0.01, 0], ring: [0.64, 1.5, 0.75, 0.06, 0], little: [0.76, 1.46, 0.7, 0.13, 0], wrist: [0, 0, 0] };

/** How each hand holds itself: `[bend, bend, bend, open, turn]` for every finger and `[bend, lean, turn]` for the wrist. */
export const POSES = {
  robot: {
    // Reaching out, the index is the one that goes: each of the others is a little more shut than the one before, and the thumb is apart from them.
    reach: { index: [-0.08, 0.1, 0.11, 0, 0], middle: [0.4, 0.55, 0.32, 0, 0], ring: [0.57, 0.72, 0.4, 0, 0], little: [0.72, 0.8, 0.42, 0, 0], thumb: [0.18, 0.2, 0.2, 0.22, 0], wrist: [0, 0, 0] },
    touch: { index: [-0.06, 0.04, 0.05, 0, 0], middle: [0.6, 0.7, 0.4, 0, 0], ring: [0.78, 0.84, 0.46, 0, 0], little: [0.92, 0.88, 0.46, 0, 0], thumb: [0.26, 0.26, 0.24, 0.16, 0], wrist: [0.05, 0, 0] },
    // With the hand level and the arm coming down to it from the wrist: both fingers get to a thing at once, one to a side.
    over: { ...FOLDED, index: [0.52, 0.44, 0.24, -0.03, 0], thumb: [0, 0.5, 0.44, 0.46, 0.25], wrist: [0.5, 0, 0] },
    grip: { ...FOLDED, index: [0.65, 0.59, 0.32, -0.02, 0], thumb: [0.19, 0.36, 0.38, 0.43, 0.26], wrist: [0.5, 0, 0] },
    // Its pads face to face, 7 and 50 millimetres apart: `pinching` gives any gap between them.
    shut: { ...TUCKED, index: [0.936, 0.516, 0.121, -0.269, 0], thumb: [0.45, 0.076, -0.035, 0.842, -0.352] },
    wide: { ...TUCKED, index: [0.692, 0.412, 0.09, -0.269, 0], thumb: [0.266, 0.076, -0.035, 0.842, -0.352] },
    // The other fingers are shut into the palm with the thumb along them: nothing but the tip of the index gets as far as what it points at.
    point: { index: [0.04, 0.14, 0.1, 0, 0], middle: [1.2, 1.75, 0.9, 0, 0], ring: [1.26, 1.75, 0.95, 0, 0], little: [1.32, 1.7, 0.9, 0, 0], thumb: [0.3, 0.62, 0.6, 0.02, 0.1], wrist: [0, 0, 0] },
  },
  person: {
    reach: { index: [0, 0.22, 0.12, 0.03, 0], middle: [0.28, 0.7, 0.38, 0.06, 0], ring: [0.48, 0.8, 0.4, 0, 0], little: [0.6, 0.76, 0.38, -0.06, 0], thumb: [0.02, 0.2, 0.2, 0.12, 0], wrist: [-0.1, 0, 0], palm: [0.08] },
    touch: { index: [-0.04, 0.12, 0.06, 0.02, 0], middle: [0.32, 0.84, 0.44, 0.08, 0], ring: [0.54, 0.94, 0.48, 0.02, 0], little: [0.7, 0.86, 0.42, -0.04, 0], thumb: [0.04, 0.24, 0.24, 0.1, 0], wrist: [-0.07, 0, 0], palm: [0.1] },
    // On two fingers: the other two are folded into the palm and the thumb rests on them.
    walk: { index: [0.3, 0.5, 0.3, 0, 0], middle: [0.3, 0.5, 0.3, 0, 0], ring: [1.35, 1.35, 0.6, 0, 0], little: [1.4, 1.3, 0.6, 0, 0], thumb: [0.3, 0.7, 0.6, -0.12, 0], wrist: [-0.25, 0, 0] },
    // Open, for something to be left on it: the fingers come up a little around what they get.
    palm: { index: [0.16, 0.24, 0.16, 0.08, 0], middle: [0.2, 0.28, 0.18, 0, 0], ring: [0.26, 0.32, 0.2, -0.06, 0], little: [0.34, 0.36, 0.22, -0.14, 0], thumb: [0.1, 0.2, 0.16, 0.3, 0], wrist: [0.06, 0, 0] },
    tap: { index: [0.16, 0.24, 0.12, 0, 0], middle: [0.95, 1.05, 0.55, 0, 0], ring: [1.1, 1.1, 0.55, 0, 0], little: [1.1, 1.05, 0.5, 0, 0], thumb: [0.1, 0.4, 0.35, 0.05, 0], wrist: [-0.08, 0, 0] },
    // Over something it is going to press, seen from its back: each finger is a little more shut than the one before, and the palm gives way.
    point: { index: [0.1, 0.22, 0.1, 0.02, 0], middle: [0.78, 1.12, 0.5, 0, 0], ring: [0.98, 1.22, 0.55, 0, 0], little: [1.05, 1.15, 0.5, -0.04, 0], thumb: [0.12, 0.4, 0.4, 0.1, 0], wrist: [-0.12, 0, 0], palm: [0.12] },
    push: { index: [0.3, 0.36, -0.14, 0.02, 0], middle: [0.86, 1.18, 0.54, 0, 0], ring: [1.05, 1.27, 0.58, 0, 0], little: [1.12, 1.2, 0.53, -0.04, 0], thumb: [0.16, 0.46, 0.44, 0.06, 0], wrist: [-0.04, 0, 0], palm: [0.15] },
    // About to tap the finger lifts, and as it presses its last joint gives way: the tip bends back and the others shut a little.
    lift: { index: [-0.1, 0.2, 0.16, 0, 0], middle: [0.86, 1, 0.55, 0, 0], ring: [1.02, 1.05, 0.55, 0, 0], little: [1.02, 1, 0.5, 0, 0], thumb: [0.06, 0.34, 0.32, 0.09, 0], wrist: [-0.16, 0, 0] },
    press: { index: [0.26, 0.3, -0.2, 0, 0], middle: [1.02, 1.12, 0.58, 0, 0], ring: [1.16, 1.16, 0.58, 0, 0], little: [1.16, 1.1, 0.52, 0, 0], thumb: [0.12, 0.46, 0.38, 0.02, 0], wrist: [-0.02, 0, 0] },
  },
};

/** The robot's hand around something `gap` millimetres thick. `bend` is how far its arm comes from over it, and `lean` from one side. */
export const pinching = (gap, [bend = 0, lean = 0] = []) => ({ ...blend(POSES.robot.shut, POSES.robot.wide, (gap - 7) / 43), wrist: [bend, lean, 0] });

const chance = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** A servo's move: it holds a position, and goes to the next one in a third of a second. */
export function servo(seed, time, every) {
  const beat = time / every + chance(seed) * 7;
  const n = Math.floor(beat);
  const f = clamp(((beat - n) * every) / 0.34);
  return lerp(chance(n - 1 + seed * 13), chance(n + seed * 13), f * f * (3 - 2 * f)) * 2 - 1;
}

const drift = (time, speed, phase) => Math.sin(time * speed + phase) * 0.6 + Math.sin(time * speed * 1.73 + phase * 2.1) * 0.4;

/**
 * The same pose, alive: the robot goes from one position to the next in steps, and the person is never quite still.
 * `calm` (0 to 1) holds the index quiet, and `aim` (-1 to 1) is where it points, up or down. `grip` (0 to 1) is how firmly it
 * has hold of a thing: the two fingers that hold it do not move by themselves, and the others hardly do.
 */
export function alive(who, pose, time, { calm = 0, aim = 0, grip = 0 } = {}) {
  const loose = 1 - calm * 0.75;
  const out = {};
  FINGERS.forEach((finger, f) => {
    const quiet = (finger === 'index' ? loose : 1) * (1 - grip * (finger === 'index' || finger === 'thumb' ? 1 : 0.7));
    out[finger] = pose[finger].map((angle, i) => {
      if (i > 2) return angle;
      const add = who === 'robot'
        ? servo(f * 3 + i + 1, time, 3.4 - i * 0.5 - f * 0.1) * [0.05, 0.08, 0.1][i]
        : drift(time, 0.55 + f * 0.05 + i * 0.2, f * 3 + i) * [0.035, 0.05, 0.05][i];
      return angle + add * quiet + (finger === 'index' ? aim * [0.12, 0.05, 0.03][i] : 0);
    });
  });
  out.wrist = who === 'robot'
    ? [pose.wrist[0] + servo(31, time, 4.1) * 0.03, pose.wrist[1] + servo(32, time, 4.7) * 0.03, pose.wrist[2] + servo(33, time, 5.3) * 0.05]
    : [pose.wrist[0] + drift(time, 0.41, 2) * 0.03, pose.wrist[1] + drift(time, 0.37, 5) * 0.03, pose.wrist[2]];
  if (pose.palm) out.palm = pose.palm;
  return out;
}
