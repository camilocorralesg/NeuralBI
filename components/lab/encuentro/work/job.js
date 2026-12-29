import { clamp, easeInOut, lerp, seeded } from '../../base/clock';
import { add } from '../hand/skeleton';
import { caseOf, cellOf, homeOf, liftOf, onBoard, RISES, SEAT, SEATS, TRAY, turnAt } from './plan';

const CELLS = TRAY[0] * TRAY[1];
/** A block that is not on the tray, nor under it. */
const OUT = CELLS * 2;
/** One round of the robot, in seconds, and when in it the block comes up to its fingers, leaves the tray with them and comes down on it again. */
const ROUND = 3.3;
const OFFERS = 0.1;
const UP = 0.34;
const DOWN = 0.8;
/** With a figure whole there is a round of rest: the hand goes home, the next case comes on, and the hand goes to its first block. */
const HOME = 0.26;
const NEXT = 0.6;
const BACK = 0.76;
/** What a change does to the tray goes over it this many places a second. */
export const SPREAD = 10;

const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const step = (a, b, t) => easeInOut(clamp((t - a) / (b - a)));
const far = (a, b) => { const [[c, r], [x, y]] = [cellOf(a), cellOf(b)]; return Math.hypot(c - x, r - y); };

/**
 * The robot's work at the tray. The lit blocks are the data of one case: they belong together, and three of the nine are
 * missing. The robot finds them, one by one, and puts each one in its hole. Whole, the figure flashes once, rests and hands
 * over to the next case. A hole is a block that has gone down one place, and it is its floor; under every loose block there
 * is another that comes up when it is taken: there are always as many blocks. `bury` hears which one has just been put there.
 */
export function createJob(bury = () => {}) {
  const chance = seeded(31);
  /** Which place each block has. From CELLS on, it is under that place. */
  const seat = SEAT.map((place) => (place < CELLS ? place : OUT));
  let reach = SEATS;
  let home = homeOf(reach);
  let clock = 0;
  let now;                                      // the case: caseOf's, with the blocks that are its own
  let turn = 0;                                 // which of its three blocks the robot is at; 3 is the rest
  let t = 0;
  let old = { blocks: [], middle: 0 };          // the case before
  let done = null;                              // when the figure became whole, and from which place
  let left = 0;                                 // where the hand put its last block

  /** The next case comes on: the floors that nobody sees are free again, and three of them go under its loose blocks. */
  const open = (born) => {
    old = { blocks: now?.blocks ?? [], middle: now?.middle ?? 0 };
    seat.forEach((place, block) => { if (place >= CELLS) seat[block] = OUT; });
    now = { ...(caseOf(chance, reach, home, now?.middle) ?? caseOf(chance, SEATS, home, now?.middle)), born };
    now.holes.forEach((place) => { seat[seat.indexOf(place)] = CELLS + place; });
    now.loose = now.pieces.map((place) => seat.indexOf(place));
    now.blocks = [...now.whole.map((place) => seat.indexOf(place)).filter((block) => block >= 0), ...now.loose];
    now.pieces.forEach((place) => { const block = seat.indexOf(OUT); seat[block] = CELLS + place; bury(block); });
    done = null;
  };
  /** The block of this turn is in its hole, and the place it had is filled from below. */
  const place = () => {
    seat[seat.indexOf(CELLS + now.pieces[turn])] = now.pieces[turn];
    seat[now.loose[turn]] = now.holes[turn];
  };
  /** A case with only its last block to go: whoever arrives sees it become whole. */
  const start = () => {
    open(-99);
    old = { blocks: [], middle: now.middle };
    for (turn = 0; turn < 2; turn += 1) place();
    t = 0;
  };
  start();

  return {
    /** The block it has in its fingers, or is going for. */
    get block() { return turn < 3 ? now.loose[turn] : -1; },
    /** Whether that block is in the air. */
    get carried() { return turn < 3 && t > UP && t < DOWN; },
    get now() { return now; },
    get home() { return home; },
    /** After a change of size it goes on, if it still reaches everything; if not, with another case. */
    keep(next) {
      reach = next;
      home = homeOf(reach);
      if (![...now.whole, ...now.pieces].every((one) => reach.includes(one))) start();
    },
    /** As a still picture shows it: the last block over its hole. */
    pose() { t = 0.71; },
    /**
     * What a block is at: which place it has and how lit and how high (in blocks) it is wanted there. `under` is one that fills
     * nothing: the tray has a hole over it, or another block.
     */
    of(block) {
      if (seat[block] === OUT) return null;
      const [cell, sunk] = [seat[block] % CELLS, seat[block] >= CELLS];
      // The new case comes on as the wave that starts at the old one gets to each place.
      const come = clock - now.born > far(cell, old.middle) / SPREAD;
      if (sunk) { const under = come || !now.holes.includes(cell); return { cell, under, lit: 0, flash: 0, goal: under ? -1 : 0 }; }
      const mine = (come ? now : old).blocks.includes(block);
      const since = done && mine && now.blocks.includes(block) ? clock - done.born - far(cell, done.at) / SPREAD : -1;
      const chosen = turn < 3 && block === now.loose[turn] && t < DOWN;
      return { cell, under: false, lit: chosen && t > 0.24 ? 1.2 : mine ? 0.9 : 0, flash: since > 0 ? 0.62 * Math.exp(-since * 2.6) : 0, goal: chosen && t > OFFERS ? RISES : since > 0 ? 0.36 : mine ? 0.16 : 0 };
    },
    /**
     * Goes on with the work, and says what has just happened: the block has gone `up` or come `down`, the figure is `whole`, or
     * the `next` case comes on.
     */
    step(dt) {
      const before = t;
      const passed = (moment) => before < moment && t >= moment;
      clock += dt;
      t += dt / ROUND;
      let event = null;
      if (turn < 3 && passed(UP)) event = 'up';
      if (turn < 3 && passed(DOWN)) {
        place();
        event = turn === 2 ? 'whole' : 'down';
        left = now.holes[turn];
        if (turn === 2) done = { born: clock, at: left };
      }
      if (turn === 3 && passed(NEXT)) { open(clock); event = 'next'; }
      if (t >= 1) { t -= 1; turn = (turn + 1) % 4; }
      return event;
    },
    /** Where the last thing happened, for its wave: the hole that has been filled, or the middle of the figure that is over. */
    get at() { return turn === 3 ? old.middle : now.holes[turn]; },
    /** Where its fingers are over the tray, and how closed. */
    hand(tray) {
      const spot = (one) => onBoard(tray, cellOf(one));
      if (turn === 3) {
        const waits = mixed(spot(left), spot(home), step(0, HOME, t));
        return { hold: add(t > BACK ? mixed(waits, spot(now.pieces[0]), step(BACK, 1, t)) : waits, liftOf(tray, 1)), grip: 0 };
      }
      const moment = turnAt(t);
      const [from, to] = [now.pieces[turn], now.holes[turn]].map(spot);
      return { hold: add(mixed(mixed(turn ? spot(now.holes[turn - 1]) : from, from, moment.back), to, moment.go), liftOf(tray, moment.high)), grip: moment.grip };
    },
  };
}
