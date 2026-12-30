import { clamp, part, soft } from '../../paper/parts';
import { flat, group } from '../../paper/sheet';
import { APPS } from './apps';
import { BOARDS } from './boards';
import { FLOWS } from './flows';
import { CHANGES } from './turn';

/**
 * What is made with the data of the system that is told: a board, an app and an agent of its own for each one. Each drawing is laid out in
 * units of about a pixel: `K` says how many of them there are, for its words to be read at any size, and the rest is room.
 */
const K = [0.9, 1.7];
export const unitsOf = (w, h) => clamp(Math.min(w / 470, h / 172), ...K);

const drawing = (all, kind) => ({ w, h, t, told, was = told, before = CHANGES.rests, over, words }) => {
  const k = unitsOf(w, h);
  const one = (i, at, alpha) => group(flat(all[i]({ w: w / k, h: h / k, t: at, c: words[kind][i], over: over ? { x: over.x / k, y: over.y / k } : null })), { k, alpha });
  // The one before is still there for a moment, as it was; and one that is told again begins again without a jump.
  const goes = 1 - soft(t / CHANGES.leaves);
  return [one(told, t, (was === told ? 0.35 + 0.65 * soft(t / 0.3) : 1) * (1 - 0.65 * part(t, CHANGES.rests, CHANGES.rests + 0.3))), was !== told && goes > 0 && one(was, before, goes)].filter(Boolean);
};

export const report = drawing(BOARDS, 'boards');
export const app = drawing(APPS, 'apps');
export const agent = drawing(FLOWS, 'flows');
/** In the order of the three ends. */
export const DRAWINGS = [report, app, agent];
