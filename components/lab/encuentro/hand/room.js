import { add, ballsOf, solve } from './skeleton';

/** How far away the camera is and how deep it sees, in CSS pixels. */
export const CAMERA = [2400, 1600];
/** What is written keeps this far from both hands, in CSS pixels. */
export const AIR = 14;

/** Where a place is seen on the screen: what comes nearer grows, as in the picture. */
export const seenAt = ([x, y, z], { width, height }) => {
  const k = CAMERA[0] / (CAMERA[0] - z);
  return [width / 2 + (x - width / 2) * k, height / 2 + (y - height / 2) * k];
};

/** The room a hand takes, held as `{ pose, turn, size, at, hold }` says. Without `at`, around the point it holds. */
export const roomOf = (who, { pose, turn, size, at = [0, 0, 0], hold }) => ballsOf(who, solve(who, pose, { turn, size, at, hold }), size);

/** How far a hand, moved by `off`, is from what is written, a box `[left, top, right, bottom]`. Under 0, it touches it. */
export function apart(room, off, [left, top, right, bottom], view) {
  let least = Infinity;
  room.forEach((ball) => {
    const place = add(ball, off);
    const [x, y] = seenAt(place, view);
    least = Math.min(least, Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) - ball[3] * (CAMERA[0] / (CAMERA[0] - place[2])));
  });
  return least;
}
