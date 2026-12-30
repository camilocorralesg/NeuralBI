import { clamp, easeInOut, lerp, smooth } from '../../../base/clock';
import { both, createWeights, spinOf, turned, turnTo } from '../../blocks';
import { add } from '../../hand/skeleton';
import { onBoard, PANEL, panelCell, SEAT } from '../../work/plan';
import { lying, STEP } from '../rest';
import { BROKEN, hinged } from './plan';

/**
 * «El visto bueno»: how the phases take the panel of «Por qué NeuralBI». The person gives the tick its last touch, the board
 * falls on its back around its own foot, and the blow breaks it in three: the three phases that the title is saying. The page
 * makes it fall, so going back stands it up again; the blow and what it shakes go on by themselves.
 */

const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** The drawing that the panel shows then, the tick, and the end of it, where the finger is. */
export const [TICK, SPOT] = [1, [12, 2]];
/** Of the way that the page takes it: the finger has got there, the board begins to fall, the finger lets it go and it is on the floor. */
export const [THERE, FALLS, LETS, LANDS] = [0.12, 0.15, 0.42, 0.76];
/** From the middle of the panel to its foot, in blocks. */
const HALF = PANEL[1] / 2;
/**
 * How it lies in the end, `[turned, tipped back]`, where its middle is, as shares of the screen, and how much of its size is left:
 * beside the title, or under it where the screen is tall, and there a little farther away, so that the three thirds fit.
 */
const LIES = { wide: [[-0.34, 1.02], [0.68, 0.57], 1], tall: [[-0.16, 1.02], [0.5, 0.67], 0.87] };
/**
 * How far each third goes when it breaks, across and down, in blocks, and how much it turns. They come apart first, up to `CLEAR`
 * of the way, and only then move the other way: the teeth of the break would go through one another.
 */
const [OPENS, CLEAR] = [[[-1.3, 0.16, 0.03], [0.04, -0.16, -0.02], [1.3, 0.14, 0.03]], 0.78];
/** The blow: how far its head comes up again, how long that takes and the light that goes over it. */
const [BOUNCE, CALMS, BLOW] = [0.05, 6.5, { push: 0.55, light: 0.32, pace: 1250 }];

/** How far up it stands, from upright (1) to on its back (0): as whatever falls, slowly at first and faster and faster. */
export const standsAt = (share) => 1 - clamp((share - FALLS) / (LANDS - FALLS)) ** 2.3;

/** The floor it falls on and the board itself when it is `stands` up. While it falls, whoever looks goes up a little and round it. `lies` is how its floor ends. */
export function boardAt({ at, spin, cell }, lies, share, stands = standsAt(share)) {
  const goes = easeInOut(clamp((share - 0.04) / 0.88));
  const foot = add(at, turned(spin, [0, HALF * cell * STEP, -cell / 2]));
  const floor = { cell: lerp(cell, lies.cell, goes), at: mixed(foot, lies.at, goes), spin: turnTo(both(spinOf(Math.PI / 2, 0, 0), spin), lies.spin, goes) };
  return { floor, board: { cell: floor.cell, ...hinged(floor, [0, -HALF], stands) } };
}

/** The floor under it at the end, for a panel whose blocks are `across` pixels wide. */
export function floorOf({ width, height }, across, lean) {
  const [view, [x, y], left] = LIES[width > height ? 'wide' : 'tall'];
  const [cell, spin] = [across * left, lying(view, lean)];
  return { cell, spin, at: add([width * x, height * y, 0], turned(spin, [0, HALF * cell * STEP, -cell / 2])) };
}

/** Where each block is on it, in blocks from its middle. The few that the panel has no room for wait inside its foot: they are the base of the last symbol. */
const SPOTS = SEAT.map((seat) => { const left = seat - PANEL[0] * PANEL[1]; const [c, r] = left < 0 ? panelCell(seat) : [PANEL[0] - 1 - left, PANEL[1] - 1]; return { at: [c - (PANEL[0] - 1) / 2, r - (PANEL[1] - 1) / 2], left: left >= 0 }; });
const MIDDLES = [0, 1, 2].map((part) => { const own = SPOTS.filter((_, i) => BROKEN[i].part === part); return [0, 1].map((k) => own.reduce((sum, { at }) => sum + at[k], 0) / own.length); });
/** Where a block goes with its third once the break is `open`: how far, in blocks, and how much it turns. */
export function brokenAt(i, open) {
  const { part } = BROKEN[i];
  const [across, down, turns] = OPENS[part].map((v, k) => v * (k ? Math.max(open - CLEAR, 0) / (1 - CLEAR) : open));
  const [x, y] = SPOTS[i].at.map((v, k) => v - MIDDLES[part][k]);
  const [c, s] = [Math.cos(turns), Math.sin(turns)];
  return { off: [x * c - y * s - x + across, x * s + y * c - y + down], turns };
}
/** Which of the four beside a block break off with it: across the break there is nobody. */
const cells = new Map(SPOTS.map(({ at, left }, i) => [left ? `-${i}` : at.join(), BROKEN[i].part]));
const WITH = SPOTS.map(({ at: [x, y] }, i) => [[-1, 0], [1, 0], [0, -1], [0, 1]].reduce((mask, [c, r], side) => mask | (cells.get([x + c, y + r].join()) === BROKEN[i].part ? 1 << side : 0), 0));

/** The board of the panel while the phases take it, as the engine asks for it. `rings` are the blows that go over the blocks. */
export function createFall({ placed }, rings) {
  const opens = createWeights(1, 150, 13);
  let was = null;                                   // how far the page had it in the last picture
  let since = null;                                 // since when it is on the floor
  let now = null;
  return {
    PLACE: BROKEN,
    /** The title comes once the words of the panel are gone: on a wide screen it goes where they were. */
    reads: [0.72, 0.52],
    /** How high on the screen the board gets once it lies, in CSS pixels. */
    topOf(view, { cell }) {
      const { board } = boardAt({ at: [0, 0, 0], spin: spinOf(0, 0, 0), cell }, floorOf(view, cell), 1);
      return Math.min(...[0, PANEL[0] - 1].map((c) => onBoard(board, [c, 0], 0, PANEL)[1])) - board.cell * 2;
    },
    set({ time, dt, still, width, height, at: pointer, near }, share, panel) {
      const lands = share >= LANDS;
      const fell = !still && dt && was !== null && was < LANDS && lands;
      if (!lands) since = null;
      else if (since === null) since = fell ? time : -99;
      was = share;
      const age = lands && !still ? time - since : 99;
      const lean = still ? [0, 0] : [(pointer.y - 0.5) * -0.04 * near, (pointer.x - 0.5) * 0.05 * near];
      const lies = floorOf({ width, height }, panel.cell, lean);
      const stands = lands ? Math.abs(Math.sin(age * 12)) * Math.exp(-age * CALMS) * BOUNCE : standsAt(share);
      const { floor, board } = boardAt(panel, lies, share, stands);
      if (fell) rings.add({ at: board.at, born: time, ...BLOW });
      // It is whole for as long as it stands, however fast the page goes back.
      const open = opens.go(0, lands ? 1 : 0, still ? 0 : dt) * smooth(LANDS - 0.1, LANDS, share);
      now = { share, board, floor, open, still, dt, dims: smooth(LANDS, 1, share), up: turned(board.spin, [0, 0, 1]), holds: boardAt(panel, lies, share, standsAt(Math.min(share, LETS))).board };
    },
    /** How the picture is lit and looked at while the board is whole or only broken. */
    get rest() { const { board, floor } = now; return { ...board, up: turned(floor.spin, [0, 0, 1]), on: floor.at }; },
    board: () => now.board,
    /** What the finger does: it goes to the end of the tick, and stays on the board until it lets it go. */
    push: () => ({ shows: TICK, spot: SPOT, share: smooth(0, THERE, now.share), board: now.holds }),
    /** How far the hand has gone by then. */
    frees: (share) => smooth(LETS - 0.03, LETS + 0.3, share),
    /** A block of it, as the panel has it: with its drawing, whole until the blow and in three after it. */
    lay(i, before) {
      const { board, open, still, dt, dims, up } = now;
      const { at: [x, y], left } = SPOTS[i];
      const one = placed(i, { ...before(), size: board.cell }, still, dt);
      if (left) Object.assign(one, { at: onBoard(board, [x + (PANEL[0] - 1) / 2, y + (PANEL[1] - 1) / 2], 0, PANEL), seen: 0, lit: 0, next: 0 });
      else [one.lit, one.next] = [one.lit, one.next].map((lit) => lit * lerp(1, 0.7, dims));
      if (Math.abs(open) < 0.001) return { ...one, up };
      const { off, turns } = brokenAt(i, open);
      return { ...one, up, at: add(one.at, turned(board.spin, [...off.map((v) => v * board.cell * STEP), 0])), spin: both(spinOf(0, 0, turns), one.spin), beside: one.beside & WITH[i] };
    },
  };
}
