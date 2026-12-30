import { createCaptions } from '../../../base/captions';
import { clamp, easeInOut, lerp, smooth } from '../../../base/clock';
import { createWeights, turned, turnTo } from '../../blocks';
import { alive, pinching, POSES } from '../../hand/poses';
import { add, blend, mul, solve, unit } from '../../hand/skeleton';
import { createTelling } from '../../services/telling';
import { createRings, lastLight } from '../../work/boards';
import { LUCK } from '../../work/plan';
import { ORDER, PHASES } from '../phases';
import { clearOf, lying, shareOf, STEP, takenUp } from '../rest';
import { createStory, LONG } from '../story';
import { createFall } from './fall';
import { airOf, arranged, beginsAt, BUILT, COMES, comesAt, EDGE, fingerAt, heldAt, hinged, KEYS, liftedAt, raisedAt, raisingAt, READ, readAt, STANDS, tapAt, TOUCH, WORKS } from './plan';

const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const { point: POINT } = POSES.robot;
/** From one height of its title to another, this section takes the picture from the one before. */
const TAKEN = [1.02, 0.3];
/** How the plans lie, `[turned, tipped back]`. */
const VIEW = [0.22, 1.12];
/** How each hand comes, `[yaw, pitch, roll]`: the robot from the left and the person from the right, both from above. */
const COME = { read: [-0.07, 0.9, 0.1], build: [-0.61, 0.36, -0.15], light: [[0.32, -0.98, 0.12], [0.34, -0.86, 0.12]] };
/** How much wider than a piece its fingers are before they take it, in millimetres, and how far its arm comes from over it and from one side. */
const [WIDER, FROM] = [12, [0.48, 0.16]];
/** Where the three are side by side, the ones that are not being told can still be read. */
const ASIDE = 0.66;

/**
 * «Plano, obra y luz»: three times the same symbol, and in each one a hand takes it a step further. It takes the blocks from the
 * panel, that falls (`fall.js`).
 */
export function createLight(world, { placed }) {
  const telling = createTelling(PHASES);
  const rings = createRings();
  const start = createFall({ placed }, rings);
  const focus = createWeights(3, 46, 13);
  const stories = [READ - 0.2, LONG, LONG].map((tells) => createStory(tells));
  let place = null;
  let ends = 0;                                     // where the words end while they are still
  let captions = [];
  let frame = {};
  let on = 0;                                       // the phase that is being told
  let robotAt = 0;                                  // 0 at the plan and 1 at the one it builds
  let picked = false;
  let over = { k: -1, since: 0 };                   // the one the pointer is over
  let touched = false;
  /** Tells a phase from its beginning. */
  const pick = (k) => {
    if (!frame.formed) return;
    on = k;
    picked = true;
    stories[k].again([READ, BUILT, WORKS][k], [0, 0, COMES][k]);
  };

  const next = {
    view: null,
    api: { pick },
    measure(state, { hand, panel }) {
      const { width, height } = state;
      const row = world.root.querySelector('[data-row]');
      const edge = world.root.getBoundingClientRect().left;
      const boxes = [...row.children].map((one) => one.getBoundingClientRect());
      const alone = boxes[0].left === boxes[1].left;
      const under = parseFloat(getComputedStyle(row).top);
      ends = under + row.offsetHeight;
      place = arranged({ width, height, hand }, { under, columns: boxes.map((box) => box.left - edge + box.width / 2), wide: alone ? width : boxes[0].width, alone });
      // With nothing that moves the title comes with its picture, and at once: what was there is still whole until then.
      const [from, to] = start.reads;
      const clear = clearOf(state, start.topOf(state, panel));
      captions = [createCaptions(world.root, { phases: ['phases', 'scene'] }, width > height ? { from, to, off: 0.92, gone: 0.76 } : { from: clear + 0.1, to: clear, off: 0.84, gone: 0.68 }), createCaptions(world.root, Object.fromEntries(PHASES.map((id) => [id, []])))];
      telling.read(world.root);
    },
    gone: (state) => state.through('phases', ...TAKEN),
    along: (state) => Math.max(TAKEN[0] - state.where('phases'), 0),
    set(state, lends) {
      const { time, dt, still, width, height, at: pointer, near, goal } = state;
      const { alone, beside, cell, apart, middles, hand } = place;
      const foot = place.foot - takenUp(state, 'scene', ends);
      const way = state.through('scene', 0.9, 0.42);
      const parts = smooth(0, 1, way);
      const formed = parts > 0.94;
      // One at a time, the page takes the row from one to the next and stops at each.
      const share = shareOf(state, 'scene', 0.3, -1.1);
      const turnsTo = smooth(0.24, 0.46, share) + smooth(0.64, 0.86, share);
      const at = alone ? (still ? Math.round(turnsTo) : turnsTo) : 0;

      // Each one goes on from the one before, unless somebody asks for one.
      if (alone) on = Math.round(at);
      else if (!picked) on = still || stories[2].t > 0 ? 2 : stories[1].t > 0 ? 1 : 0;
      const there = stories[1].t > 0 || robotAt > 0.7;
      const runs = alone ? stories.map((_, k) => formed && Math.abs(at - k) < 0.3 && (k !== 1 || there)) : [formed, there && (stories[1].t > 0 || stories[0].t > READ), stories[2].t > 0 || stories[1].t > beginsAt(4)];
      const [reading, building, giving] = stories.map((story, k) => story.go(state, runs[k], way < 0.02));
      if (way < 0.02) picked = false;
      const goesTo = (alone ? on > 0 : on > 0 || (!still && reading > READ)) ? 1 : 0;
      robotAt = still || !dt ? goesTo : clamp(robotAt + Math.sign(goesTo - robotAt) * Math.min(dt / 0.9, Math.abs(goesTo - robotAt)));
      // Where one is over the other it would go through the plan it has read: it leaves with it, over the screen, and comes in again to the next.
      const past = beside ? Math.min(at, 1) : 0;
      const moves = beside ? Math.round(past) : smooth(0, 1, robotAt);
      if (!alone && !still) {
        const under = goal && goal.y * height > foot - cell * 16 ? middles.reduce((best, x, k) => (Math.abs(x - goal.x * width) < Math.abs(middles[best] - goal.x * width) ? k : best), 0) : -1;
        if (under !== over.k) over = { k: under, since: 0, told: giving < WORKS };
        else over.since += dt;
        if (under >= 0 && !over.told && over.since > 0.14) { over.told = true; if (under !== on) pick(under); }
      }
      const lights = PHASES.map((_, k) => focus.go(k, alone || k === on ? 1 : 0, still ? 0 : dt));

      const lean = still ? [0, 0] : [(pointer.y - 0.5) * -0.04 * near, 0];
      const spin = lying([VIEW[0] + (still ? 0 : (pointer.x - 0.5) * -0.12 * near), VIEW[1]], lean);
      const up = turned(spin, [0, 0, 1]);
      const grounds = middles.map((x, k) => ({ at: beside ? [x, foot + (k - at) * apart, 0] : [x + (k - at) * apart, foot, 0], spin, cell }));

      // The robot: over the plan, and then with each piece of the second one.
      const finger = fingerAt(reading);
      const reads = hinged(grounds[0], finger.at, 0, { off: 1.02 + finger.high }).at;
      if (!still && dt) for (let n = 0; n < 5; n += 1) if (reading >= tapAt(n) && reading - dt < tapAt(n) && !stories[0].back) rings.add({ at: reads, born: time, push: 0.25, light: 0.2, pace: 340 });
      const job = raisingAt(building);
      const [pulled, risen] = [raisedAt, comesAt].map((far) => KEYS.map((_, piece) => far(piece, building) * (piece === ORDER[4] ? smooth(0.8, 1, robotAt) : 1)));
      const holdOf = (piece) => heldAt(grounds[1], piece, pulled[piece]);
      const before = job.n ? holdOf(ORDER[job.n - 1]) : hinged(grounds[1], [-3, -8], 0, { off: 6 }).at;
      const breath = still ? 0 : Math.sin(time * 1.5) * 0.02;
      const builds = add(mixed(before, holdOf(ORDER[job.n]), job.goes), mul(up, job.over * cell * 2.6));
      const enters = still ? Math.round(way) : smooth(0.5, 0.96, way);
      const robot = {
        // Of each piece it holds the two blocks at its top, one finger to a side.
        pose: blend(POINT, pinching(((1 + STEP) * cell) / hand + WIDER * (1 - job.grip), FROM), smooth(0.2, 0.8, moves)),
        turn: mixed(COME.read, COME.build, moves),
        at: add(add(mixed(reads, builds, moves), mul(up, Math.sin(moves * Math.PI) * cell * 3)), [-width * 0.36 * (1 - enters), -height * (0.8 * (1 - enters) + Math.sin(past * Math.PI)), 0]),
        by: moves > 0.5 ? 'pinch' : 'index',
      };

      // The person, who stands up the third one by its top.
      const lifted = liftedAt(giving);
      const sways = still ? -0.12 : Math.sin(Math.max(giving - STANDS, 0) * 0.7) * -0.34 * smooth(0, 1, giving - STANDS);
      const crown = hinged(grounds[2], EDGE, lifted, { round: sways, on: lifted }).at;
      const comes = still ? Math.round(way) : easeInOut(clamp(giving / COMES));
      const person = {
        // From above only the index gets down to it: the other fingers shut as it touches.
        pose: blend(POSES.person.reach, POSES.person.point, smooth(COMES - 0.3, TOUCH, giving)),
        turn: COME.light[alone ? 1 : 0],
        at: add(crown, [width * 0.3 * (1 - comes), -height * 0.7 * (1 - comes) - (1 - smooth(COMES - 0.25, TOUCH, giving)) * cell * 1.4, 0]),
        by: 'index',
      };
      const touches = giving > TOUCH;
      if (!still && dt && touches && !touched) rings.add({ at: crown, born: time, push: 0, light: 0.6, pace: 420 });
      touched = touches;
      rings.forget(time);

      const left = lastLight(state);
      const lit = smooth(TOUCH + 0.3, STANDS + 0.5, giving);
      start.set(state, next.gone(state), lends.panel);
      const { rest } = start;
      frame = { time, still, way, formed, reading, building, giving, pulled, risen, lifted, sways, lit, left, grounds, lights };
      const top = [0, height * 0.12, Math.PI * 1.5, height * 0.12];
      const heart = add(grounds[2].at, [0, -cell * 6 * lifted, 0]);
      const size = hand;
      frame.hands = {
        list: [
          ...(enters > 0 ? [{ who: 'robot', held: robot, lamp: [0.3, -0.84, 0.4], side: -1 }] : []),
          ...(comes > 0 ? [{ who: 'person', held: person, lamp: [-0.34, -0.8, 0.46], side: 1 }] : []),
        ].map(({ who, held, lamp, ...one }) => ({ ...one, who, size, haze: top, lamp: unit(lamp), rows: solve(who, alive(who, held.pose, still ? 0.6 : time, { calm: 0.92, grip: who === 'robot' ? moves : 0 }), { turn: [held.turn[0], held.turn[1] + breath, held.turn[2]], size, at: held.at, hold: held.by }) })),
        shine: { at: mixed(robot.at, heart, smooth(0, 0.6, lit)), heat: lerp(0.4, 0.9, lit) * left(grounds[on].at[1]), reach: cell * 13 },
      };

      const now = grounds[on].at;
      const middle = alone ? [width / 2, foot - cell * 5, 0] : [lerp(middles[0], middles[2], 0.5), foot - cell * 5, 0];
      const lamp = alone ? now[0] : focus.at.reduce((sum, v, k) => sum + v * middles[k], 0) / Math.max(focus.at.reduce((sum, v) => sum + v, 0), 0.1);
      next.view = {
        spin: turnTo(rest.spin, spin, parts),
        cell: lerp(rest.cell, cell, parts),
        lamp: unit(mixed([-0.5, -0.82, 0.14], [-0.3, -0.72, 0.62], parts)),
        at: mixed(rest.at, middle, parts),
        reach: lerp(rest.cell * 13, alone ? cell * 18 : (middles[2] - middles[0]) / 2 + cell * 10, parts),
        gloss: mixed(rest.at, [lamp, foot - cell * 6, 0], parts),
        pool: mixed(rest.at, [lamp, foot - cell * 3, 0], parts),
        far: lerp(rest.cell * 14, alone ? cell * 18 : cell * 26, parts),
        floor: { up: unit(mixed(rest.up, up, parts)), at: mixed(rest.on, [width / 2, now[1], 0], parts), fade: cell * 0.8, much: 0.34 * (beside ? 1 - smooth(0.02, 0.2, Math.abs(at - on)) : 1) },
      };
      telling.show(parts > 0.6 ? on : -1);
      if (parts > 0.6) telling.say(on, [
        [reading > tapAt(0), reading > tapAt(2), reading > READ - 0.1],
        [building > beginsAt(0), building > beginsAt(2) - 0.3, building > beginsAt(3) + 0.1],
        [giving > TOUCH, giving > STANDS, giving > WORKS],
      ][on]);
      frame.told = alone ? PHASES.map((_, k) => 1 - smooth(0.2, 0.46, Math.abs(at - k))) : lights.map((v) => lerp(ASIDE, 1, clamp(v)));
    },
    words(state) {
      captions[0].update(state);
      const seen = smooth(0, 1, state.through('scene', 0.6, 0.42));
      PHASES.forEach((id, k) => captions[1].set(id, seen * (frame.told?.[k] ?? 0)));
    },
    block(i, before) {
      const { time, still, way, reading, building, giving, pulled, risen, lifted, sways, lit, left, grounds, lights } = frame;
      const mine = start.PLACE[i];
      const { part, piece, x, y, base } = mine;
      const ground = grounds[part];
      const share = base ? 0 : [0, pulled[piece], lifted][part];
      const over = base || part !== 1 ? 0 : risen[piece] * airOf(share);
      const spot = hinged(ground, [x, y], share, base ? { round: sways * lifted } : { round: part === 2 ? sways : 0, on: part === 2 ? lifted : over });
      const light = still ? 0 : rings.felt(spot.at, time, ground.cell)[1];
      const quiet = 0.1;
      let [shines, pale] = [quiet, 0];
      if (!base && part === 0) shines = Math.max(quiet, readAt(mine, reading));
      if (!base && part === 1) {
        // Each piece flashes as it fits, and the one in its fingers is the one that is lit.
        const n = ORDER.indexOf(piece);
        const since = building - beginsAt(n) - 0.86;
        const held = smooth(beginsAt(n) + 0.3, beginsAt(n) + 0.5, building);
        shines = n === 4 ? lerp(quiet, 0.86, held) : lerp(quiet, 0.36 + 0.5 * (still ? 0 : Math.exp(-Math.max(since, 0) * 2.4)), held);
      }
      if (part === 2) {
        // Its light goes up from its base, and then what it does goes from piece to piece.
        const climbs = smooth(0, 0.22, lit * 1.22 - (base ? 0 : -y / 12));
        const beat = (giving * 0.5 + piece * 0.2 + (x + y) * 0.03) % 1;
        const busy = !base && giving > WORKS && !still ? 0.2 * Math.exp(-(((beat - 0.5) / 0.13) ** 2)) : 0;
        shines = lerp(quiet, base ? 0.3 : 0.9 + busy, climbs);
        pale = piece > 2 ? 0.75 * climbs : 0;
      }
      const stands = smooth(0, 0.25, share + over);
      const own = {
        at: spot.at, spin: spot.spin, size: ground.cell, luck: LUCK[i], seen: 1, packed: 1 - stands, beside: 0, rise: 0, long: 0, dark: 0, pale,
        lit: (shines * lerp(0.62, 1, clamp(lights[part])) + light * 0.6) * left(ground.at[1]),
      };
      if (way >= 1) return own;
      const lay = start.lay(i, before);
      if (lay.up && !still) {
        // The blow goes over the board, and what it passes hops and lights up.
        const [push, shine] = rings.felt(lay.at, time, lay.size);
        [lay.at, lay.lit, lay.next] = [add(lay.at, mul(lay.up, push * lay.size)), lay.lit + shine, lay.next + shine];
      }
      if (lay.up) [lay.lit, lay.next] = [lay.lit, lay.next].map((lit) => lit * left(lay.at[1]));
      // It leaves from the side it goes to, so that nobody has anybody in front.
      const k = smooth(0, 1, way * 1.6 - LUCK[i] * 0.2 - (part === 1 ? 0.4 : 0));
      if (!k) return lay;
      const at = mixed(lay.at, own.at, k);
      at[1] -= Math.sin(k * Math.PI) * ground.cell * 1.5;
      return {
        ...own, at, spin: turnTo(lay.spin, own.spin, k),
        ...Object.fromEntries(['size', 'lit', 'seen', 'dark', 'long', 'rise', 'pale'].map((name) => [name, lerp(lay[name] ?? 0, own[name] ?? 0, k)])),
        // On its way there is nobody beside it.
        packed: k < 0.5 ? (lay.packed ?? 0) * (1 - 2 * k) : own.packed * (2 * k - 1),
        beside: k < 0.5 ? lay.beside : own.beside,
      };
    },
    // What the page asks of the panel while it takes it: where the board is, what the finger does and how far the hand has gone.
    board: () => start.board(),
    push: () => start.push(),
    frees: (state) => start.frees(next.gone(state)),
    hands: () => frame.hands,
    onDown(point, { width }) { if (!place.alone) pick(place.middles.reduce((best, x, k) => (Math.abs(x - point.x * width) < Math.abs(place.middles[best] - point.x * width) ? k : best), 0)); else pick(on); },
  };
  return next;
}
