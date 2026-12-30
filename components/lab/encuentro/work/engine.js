import { createCaptions, createTurns } from '../../base/captions';
import { clamp, easeInOut, easeOut, lerp, smooth } from '../../base/clock';
import { join } from '../../base/film';
import { createLate } from '../../base/late';
import { BLOCKS, both, createCrowd, createWeights, spinOf, turnTo } from '../blocks';
import { alive, POSES } from '../hand/poses';
import { CAMERA, seenAt } from '../hand/room';
import { add, blend, mul, solve, tipOf, unit } from '../hand/skeleton';
import { burning, createWorld, INK, ROWS } from '../world';
import { lastLight, panelOf, rolling, trayOf, upOf, weeksOf } from './boards';
import { chained } from './chain';
import { createJob, SPREAD } from './job';
import { arrange, cellOf, COUNT, DONE, fingersAt, HOMES, journey, LAG, leaning, LUCK, NOTE, onBoard, overBoard, PANEL, pastNote, pressAt, RISES, thrown, TRAY, WEEKS } from './plan';

const { point: POINT } = POSES.robot;
const { tap: TAP, lift: LIFT, press: PRESS } = POSES.person;
/**
 * Where the lamp is in each act: behind the robot while it sorts, so that its shade falls on the tray and towards whoever
 * looks; high above both hands in the weeks; and in front of the panel, where the shade of the finger comes to meet it.
 */
const LAMPS = [[0.42, -0.9, -0.12], [0.14, -0.86, 0.5], [0.5, -0.66, 0.56]];
/** The hands themselves are lit from the front in all of them. */
const FRONT = [[0.4, -0.84, 0.36], [0.14, -0.86, 0.5], [0.36, -0.78, 0.5]];

/** How high the blocks go on their way to the tray, to the weeks and to the panel, in screens: each one a little more or less. */
const TOSSED = [0.03, 0.09, 0.07];

/** How long the opening has been there, in seconds, when what comes after the panel is asked for, and how many times in a row that may fail. */
const [REST, TRIES] = [3, 3];

/** What the blocks throw on the hands is greener than their own light: lime on skin is olive. */
const GLOW = [0.22, 0.86, 0.3];

const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/**
 * Two ways of holding a hand, `{ pose, turn, size, at }`, with the tip of the index at `at`, and one between them. The wrist leads
 * and the fingers come after it, as in any arm that moves.
 */
const between = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : { pose: blend(a.pose, b.pose, smooth(0.18, 1, t)), turn: mixed(a.turn, b.turn, smooth(0, 0.86, t)), size: lerp(a.size, b.size, t), at: mixed(a.at, b.at, t) });
/** A thing that changes with the three acts. */
const through = (list, shares) => list.slice(1).reduce((from, to, k) => (shares[k] <= 0 ? from : typeof to === 'number' ? lerp(from, to, shares[k]) : mixed(from, to, shares[k])), list[0]);

/**
 * The engine of «Manos a la obra». `sequels` are what the page goes on with after the panel, if it does, one after another and
 * with the same blocks. They are fetched once the opening is at rest or the page has left it, so each one is a function that
 * brings its engine. That engine, `make(world, lent)`, gives back `{ measure, gone, words, set, block, view }` and, if it needs
 * them, `hands`, `onDown` and `api`: how far it has gone on from what was before (`gone`, 0 to 1), what can be read by then
 * (`words`), where each block is (`block`, that can ask how it was before), how the picture is lit (`view`) and which hands
 * there are in it and what lights them (`hands`, `{ list, shine }`). If the hand of the panel has to go sooner than the blocks,
 * it says how far it has gone (`frees`). One that moves the panel itself says where it is (`board`) and what the finger of the
 * person does on it meanwhile (`push`). What is not a block casts its shade (`cast`) and stands in
 * the same light (`solid`, that is given the lamp and what it sees). One that is flat says how much (`level`, 0 to 1) and paints
 * that itself (`paint`) over the blocks: when it is all there is, there is no scene behind it. One that ends as part of the page
 * says when it covers all of this (`hides`), and then nothing is painted. `make.programs` are its own shaders.
 * The page talks to them through `tell(name, value)`, and what it says before they are there is told to them when they come.
 */
export function createWorkEngine(places, sequels = []) {
  return createWorld({
    ...places,
    print: true,
    programs: BLOCKS,
    make(world) {
      const { film, gl } = world;
      const crowd = film && createCrowd(world, COUNT);
      const lit = new Float32Array(COUNT);
      const high = createWeights(COUNT);            // how far each block stands off its board
      const sway = createWeights(3, 120);           // the block in the air hangs behind, and the hand leans with it
      const job = createJob((block) => { high.at[block] = -1; high.pace[block] = 0; });
      const [tray, weeks, panel] = [trayOf(job, lit), weeksOf(), panelOf()];
      const boards = [tray, weeks, panel];
      let plan = arrange(world.layout);
      let pressed = -1;
      let aim = {};                                 // the block the person is about to press, and the one before
      let joined = false;
      let shone = 0;                                // how lit the blocks were, all together, in the last picture
      let last = null;                              // where the robot's fingers were
      let labels = {};
      let captions = [];
      let title = null;

      const show = (name, x, y, seen) => {
        const label = labels[name];
        if (!label) return;
        label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        label.style.opacity = seen.toFixed(3);
      };

      let next = null;                              // what comes after the panel, once it is there
      let now = null;                               // the page, as it was last measured
      let after;                                    // the piece of page that comes after the panel, if there is one
      let turns = null;                             // its words, while it is not
      let covered = null;                           // whether the page covers all of the picture
      const told = {};
      const late = film && sequels.length ? createLate(sequels, async (makes) => {
        await film.add(makes.reduce((all, { programs = {} }) => join(all, programs), {}));
        next = chained(world, { high, placed }, makes);
        next.measure(now, plan);
        Object.entries(told).forEach(([name, value]) => next.api?.[name]?.(value));
        turns?.destroy();
        delete world.stage.dataset.waits;
        world.nudge();
      }, world.nudge) : null;
      /**
       * The page has got to where the panel goes on and there is nothing to go on with yet: no picture is better than one of another
       * thing behind the words. If it cannot be brought, the page is left as it is without a GPU.
       */
      const wait = (state) => {
        if (world.lived(state) > REST || state.where('title') < 1) late.ask();
        if (state.where(after) >= 1.1) { delete world.stage.dataset.waits; return; }
        world.stage.dataset.waits = '';
        turns ||= createTurns([...world.root.querySelectorAll('section')].slice(-sequels.length));
        turns.update(state.height);
        if (late.fails >= TRIES && places.host.dataset.gone === undefined) { places.host.dataset.gone = ''; places.host.dispatchEvent(new Event('webglcontextlost')); }
      };

      /** How a block flies off when the fingers touch: from its place in the symbol, that was turning. */
      const loose = (layout, turn, cross, { width, height }) => {
        const [cy, sy, cx, sx] = [Math.cos(turn[0]), Math.sin(turn[0]), Math.cos(turn[1]), Math.sin(turn[1])];
        const out = clamp((cross - 0.5) / 0.4);
        const { heart, size } = layout;
        const reach = Math.max(width, height) * 0.36;
        const spin = spinOf(-turn[1], -turn[0], 0);
        return (i) => {
          const [hx, hy] = HOMES[i];
          const [x, z] = [hx * cy, -hx * sy];
          const [y, deep] = [hy * cx - z * sx, hy * sx + z * cx];
          const { way, lit: heat, turn: over, size: big } = thrown(i, out);
          return { at: [heart[0] + x * size + way[0] * reach, heart[1] + y * size + way[1] * reach, deep * size + way[2] * CAMERA[0]], spin: both(spinOf(...over), spin), lit: heat, goal: 0, size: (size / ROWS) * big };
        };
      };

      /** A block in its place on one of the boards, `to`, as the crowd wants it. */
      const placed = (i, to, still, dt) => {
        const off = to.free ? 0 : high.go(i, to.goal, still ? 0 : dt) + to.lift;
        let beside = 0;
        let sum = 0;
        let many = 0;
        to.beside?.forEach((other, side) => { if (other >= 0) { beside |= 1 << side; sum += high.at[other]; many += 1; } });
        return { at: add(to.at, mul(upOf(to.spin), off * to.size)), size: to.size * to.small, spin: to.over ? both(to.over, to.spin) : to.spin, lit: to.lit, next: to.next, face: to.face, gone: to.gone, seen: to.seen, packed: to.beside ? 1 : 0, luck: LUCK[i], rise: many ? off - sum / many : 0, beside };
      };

      return {
        api: { tell(name, value) { told[name] = value; next?.api?.[name]?.(value); } },
        destroy() { late?.destroy(); delete world.stage.dataset.covered; },
        measure(state) {
          now = state;
          // Where the words of each act stay while the page goes by: the hands keep clear of them.
          const edge = world.root.getBoundingClientRect().left;
          const boxes = Object.fromEntries([...world.root.querySelectorAll('[data-act] [data-caption]')].map((words) => {
            const top = parseFloat(getComputedStyle(words).top) || 0;
            const left = words.getBoundingClientRect().left - edge;
            return [words.dataset.caption, [left, top, left + words.offsetWidth, top + words.offsetHeight]];
          }));
          plan = arrange(world.layout, boxes);
          job.keep(plan.reach);
          // On a tall screen the robot crosses the way the words come up: they are read once they are in their place. On a
          // wide one only the second reason has something in its way.
          const late = { from: 0.17, to: 0.08 };
          const pieces = [...world.root.querySelectorAll('[data-mark]')].map((piece) => piece.dataset.mark);
          after = pieces[pieces.indexOf('three') + 1];
          const over = pastNote(plan, boxes.two[3] - boxes.two[1], world.layout.height);
          captions = [
            // On a wide screen the last ones are where the title of what comes next goes: they leave before it is there.
            createCaptions(world.root, { one: ['one', 'two'], ...(!plan.tall && { three: ['three', after] }) }, plan.tall ? late : {}),
            // On a tall one it comes up under them: they go while it is on its way.
            createCaptions(world.root, plan.tall ? { three: ['three', after] } : {}, { ...late, off: 0.66, gone: 0.48 }),
            createCaptions(world.root, { two: ['two', 'three'] }, plan.tall ? late : { from: over, to: over - 0.12 }),
          ];
          // The title comes on once the blocks have gone by: on a tall screen the scene is under it, and on a wide one they fly past.
          title = createCaptions(world.root, { title: ['title'] }, plan.tall ? { from: 0.5, to: 0.38 } : { from: 0.78, to: 0.64 });
          labels = Object.fromEntries([...world.root.querySelectorAll('[data-label]')].map((label) => [label.dataset.label, label]));
          next?.measure(state, plan);
        },
        onDown(at, state) {
          const point = [at.x * state.width, at.y * state.height, 0];
          if (next && next.gone(state) > 0.5) next.onDown?.(point, state);
          else if (state.where('three') < 0.5) panel.tap(point, state.time);
          else if (state.where('two') > 0.6 && state.where('one') < 0.6) tray.rings.add({ at: point, born: state.time });
        },
        frame(state) {
          if (!film) return;
          if (late && !next) wait(state);
          const hides = Boolean(next?.hides?.(state));
          if (hides !== covered) { covered = hides; if (hides) world.stage.dataset.covered = ''; else delete world.stage.dataset.covered; }
          if (hides) {
            captions.forEach((some) => some.update(state));
            next.words(state);
            title?.update(state, plan.tall > 0.5 || !state.still);
            Object.keys(labels).forEach((name) => show(name, 0, 0, 0));
            shone = -1;
            return;
          }
          const { time, dt, width, height, still, call, near, at } = state;
          const { layout } = world;
          let light = 0;
          const lived = world.lived(state);
          const cross = state.through('cross', 1, 0);
          const meet = easeInOut(clamp(cross / 0.46));
          const flash = still ? 0 : Math.exp(-(((cross - 0.5) / 0.055) ** 2));
          const free = cross >= 0.5;
          // As the fingers get to each other the hands take on the light and the body that they have when the blocks come loose.
          const close = smooth(0.3, 0.49, cross);
          // The light of the touch stays a little while where it was, and the blocks and both hands are lit by it.
          const spark = free && !still ? Math.exp(-(cross - 0.5) * 9) * (1 - smooth(0.8, 0.95, cross)) : 0;
          // From the opening to the tray, from there to the weeks and from the weeks to the panel.
          const gones = [still ? cross : clamp((cross - 0.52) / 0.48) * 0.62 + state.through('one', 1.1, 0.35) * 0.38, state.through('two', 1.02, 0.26), state.through('three', 1.02, 0.26)];
          const onwards = next ? next.gone(state) : 0;
          const shares = [...gones, onwards].map(easeInOut);
          const [one, two, three, four] = shares;
          const { hand, tall } = plan;
          const narrow = tall > 0.5;

          // Each board leans towards the pointer and, a little, with the page: that is what shows that it is there.
          const [px, py] = [at.x * width, at.y * height];
          const lean = (mark) => (still ? [0, 0] : [clamp((at.y - 0.5) * -1.6 * near, -1, 1), clamp((at.x - 0.5) * 1.3 * near + lerp(-0.45, 0.45, state.through(mark, 0.7, -0.9)), -1, 1)]);
          const [onTray, onWeeks, onPanel] = [plan.tray, plan.weeks, plan.panel].map((board, k) => ({ ...board, spin: leaning(board.spin, lean(['one', 'two', 'three'][k])) }));
          if (onwards) next.set(state, { panel: onPanel });
          // What comes next may move the panel itself, with the finger on it.
          const stood = (onwards && next.board?.()) || onPanel;
          const push = onwards ? next.push?.() : null;

          // On a phone the title goes by between the words and the tray: the robot waits off the screen until it has gone.
          const [gone, comes] = narrow && !still ? [easeInOut(clamp((cross - 0.52) / 0.4)), easeOut(state.through('one', 0.42, 0.06))] : [one, 1];

          // The hands: first the opening's, then each one at its work.
          const busy = one * (1 - two) * comes;
          if (still) job.pose();
          const event = !still && dt && busy > 0.6 ? job.step(dt) : null;
          const { hold, grip } = job.hand(onTray);
          const pace = dt && last ? mul([hold[0] - last[0], hold[1] - last[1], hold[2] - last[2]], 1 / dt) : [0, 0, 0];
          last = hold;
          const swing = [0, 1].map((k) => sway.go(k, clamp(pace[k] * 0.00055, -0.42, 0.42), still ? 0 : dt));
          if (event === 'down' || event === 'whole') {
            const block = job.block;
            // It lets it go over its hole, and the block goes into it by itself.
            high.at[block] = RISES;
            high.pace[block] = -4;
          }
          // What happens goes over the tray as a wave: a block that comes down, and the next case that comes on.
          if (event && event !== 'up') tray.rings.add({ at: onBoard(onTray, cellOf(job.at)), born: time, pace: SPREAD * onTray.cell, push: event === 'down' ? 0.3 : 0.42, light: event === 'down' ? 0.08 : 0 });
          const start = world.opening(state, { meet });
          const [robot, person] = start.map((held) => ({ tip: tipOf(held.who, held.rows, 'index'), turn: held.who === 'person' ? [0.12, 0.4, 0.3] : [-0.12, 0.24, 0.25] }));

          const front = plan.weeks.at[0] + (lerp(0, DONE, still ? 1 : smooth(0, 1, state.through('two', 0.12, -0.42))) - WEEKS / 2) * plan.weeks.week;
          const met = state.through('two', -0.3, -0.42);
          if (!still && met > 0.92 !== joined) {
            joined = met > 0.92;
            if (joined) weeks.rings.add({ at: [front, plan.weeks.at[1], 0], born: time, pace: 1050, push: 0.5, light: 0.7 });
          }

          const tapping = still ? 0 : time % 2.8;
          const asked = push?.share ?? 0;
          const press = still ? 1 : lerp(smooth(0.5, 0.78, tapping) - smooth(0.95, 1.3, tapping), 1, asked);
          const lift = still ? 0 : smooth(0.1, 0.42, tapping) * (1 - smooth(0.52, 0.74, tapping));
          const beat = still ? 0 : Math.floor(time / 2.8);
          // A new turn, a new block: it goes there in the air, and stays as high over it although the drawing changes.
          if (aim.beat !== beat) { const to = pressAt(panel.shows, beat); const place = [...to, panel.height(to)]; aim = { beat, to: place, from: aim.to ?? place }; }
          const spot = aim.to;
          const aims = mixed(aim.from, spot, still ? 1 : easeInOut(clamp(tapping / 0.55)));
          const [across, down, stands] = push ? mixed(aims, [...push.spot, panel.height(push.spot) + 0.1], asked) : aims;
          const finger = onBoard(push?.board ?? onPanel, [across, down], 0.24 + stands + (1 - press) * 1.7 - press * 0.28, PANEL);
          if (!still && press > 0.97 && pressed !== beat && three > 0.7 && onwards < 0.05) { pressed = beat; panel.tap(onBoard(onPanel, spot, 0, PANEL), time); }
          // The drawing it needs comes from under the finger that is already there.
          if (push && !panel.has(push.shows) && (still || asked > 0.4)) panel.tap(onBoard(stood, [across, down], 0, PANEL), time, push.shows);
          boards.forEach(({ rings }) => rings.forget(time));

          const held = (who, pose, turn, size, place, by) => {
            const rows = solve(who, pose, { turn, size, at: place, hold: by });
            return { pose, turn, size, at: tipOf(who, rows, 'index') };
          };
          const fingers = fingersAt(plan, front, met);
          const leansWith = [plan.turns.sort[0] + swing[0] * 0.1, plan.turns.sort[1] + swing[1] * 0.12, plan.turns.sort[2] - swing[0] * 0.2];
          const robotWork = [
            { pose: POSES.robot.touch, turn: robot.turn, size: layout.mm, at: robot.tip },
            held('robot', plan.takes(grip), leansWith, hand, hold, 'pinch'),
            { pose: POINT, turn: plan.turns.point, size: hand * 1.05, at: fingers.robot },
            { pose: POSES.robot.reach, turn: [-0.2, 0.4, 0.2], size: hand, at: [-width * 0.35, height * 0.3, 0] },
            { pose: POSES.robot.reach, turn: [-0.2, 0.4, 0.2], size: hand, at: [-width * 0.35, height * 0.3, 0] },
          ];
          const personWork = [
            { pose: POSES.person.touch, turn: person.turn, size: layout.mm, at: person.tip },
            { pose: POSES.person.reach, turn: [0.12, 0.5, 0.3], size: layout.mm, at: [width * 1.4, height * 0.95, 0] },
            { pose: POSES.person.touch, turn: [0.2, 0.62, 0.2], size: hand * 1.05, at: fingers.person },
            { pose: blend(blend(TAP, LIFT, lift), PRESS, smooth(0.6, 1, press)), turn: [-0.42 - tall * 0.1, 0.2, 0.18], size: hand * lerp(1.12, 1, tall), at: finger },
            // Its work done, it goes the way it came.
            { pose: POSES.person.reach, turn: [-0.2, 0.3, 0.2], size: hand * lerp(1.12, 1, tall), at: [width * 1.5, height * 0.8, 0] },
          ];
          const off = { at: [-hand * 60, -hand * 40, 0] };
          // How far the hands have left the panel.
          const freed = onwards ? next.frees?.(state) ?? clamp(four * 1.6) : 0;
          const chain = (list, away) => between(between(between(between(away ? { ...list[1], at: off.at } : list[1], list[1], away ? comes : 1), list[2], two), list[3], three), list[4], freed);
          const first = (list, away) => (gone < 1 ? between(list[0], away ? { ...list[1], at: off.at } : list[1], gone) : chain(list, away));
          const level = onwards ? next.level?.() ?? 0 : 0;
          const over = level > 0 ? () => next.paint(level) : undefined;
          if (level >= 1) {
            // Seen from the front there is nothing but tiles: no blocks, no hands and no light.
            captions.forEach((some) => some.update(state));
            next.words(state);
            title?.update(state, narrow || !still);
            Object.keys(labels).forEach((name) => show(name, 0, 0, 0));
            film.draw({ over }, dt);
            // The next picture with depth takes no light from this one.
            shone = -1;
            return;
          }
          const view = onwards ? next.view : null;
          const [lamp, lights] = [LAMPS, FRONT].map((ways) => unit(through(view ? [...ways, view.lamp] : ways, [two, three, four])));
          // Once the page has gone on from the panel, the hands are the ones of what comes next.
          const later = four >= 0.9 ? next.hands?.(state) : null;
          const list = four >= 0.9 ? later?.list ?? [] : ['robot', 'person'].map((who, i) => {
            if (!free) return start[i];
            const way = first(i ? personWork : robotWork, narrow && !still && !i);
            // The person's makes way for the blocks while they go from the weeks to the panel, and comes back to touch it.
            if (i) way.at = add(way.at, [Math.sin(three * Math.PI) * width * 0.2, 0, 0]);
            const pose = alive(who, way.pose, still ? 0.6 : time, { calm: 0.9, grip: i ? 0 : one * (1 - two) });
            return { ...start[i], lamp: unit(mixed(start[i].lamp, lights, one)), rows: solve(who, pose, { ...way }), size: way.size, haze: narrow ? [i ? width * 0.99 : width * 0.01, 0, i ? 0 : Math.PI, width * 0.05] : start[i].haze };
          });

          // The blocks: each one between two boards, or on one of them.
          const turn = [0.46 + 0.2 * Math.sin(time * 0.52) + world.spin, 0.34 + 0.08 * Math.sin(time * 0.39 + 1)];
          const spun = (list) => [...list, view].reduce((from, to, k) => (shares[k] <= 0 ? from : turnTo(from, to.spin, shares[k])), spinOf(-turn[1], -turn[0], 0));
          const [board, rest] = [spun([onTray, onWeeks, stood]), spun([plan.tray, plan.weeks, stood === onPanel ? plan.panel : stood])];
          const cells = [layout.size / ROWS, onTray.cell, onWeeks.cell, onPanel.cell, ...(view ? [view.cell] : [])];
          if (free) {
            tray.set({ board: onTray, time, dt: still ? 0 : dt, height, over: overBoard(onTray, [px, py], state), near: near * one, hold, swing: both(onTray.spin, spinOf(-swing[1] * 0.8, swing[0], swing[0] * 0.3)) });
            weeks.set({ board: onWeeks, front, time, height, over: [px, py], near });
            panel.set({ board: stood, time, moving: !still && dt > 0, over: overBoard(stood, [px, py], state, PANEL), near, press: press * smooth(0.6, 1, three) * (1 - freed), spot: push ? [across, down] : spot });
            const born = loose(layout, turn, cross, state);
            const records = [born, tray.block, weeks.block, panel.block];
            const left = lastLight(state);
            const put = (i, one) => { light += one.lit * (one.seen ?? 1) * (i + 1); crowd.put(i, one); };
            for (let i = 0; i < COUNT; i += 1) {
              if (onwards) { put(i, next.block(i, () => rolling({ size: cells[3], ...panel.block(i) }))); continue; }
              const parts = gones.map((share, act) => journey(share, LAG[act][i]));
              const k = parts[2] > 0 ? 3 : parts[1] > 0 ? 2 : parts[0] > 0 ? 1 : 0;
              const share = k ? parts[k - 1] : 1;
              const to = rolling({ size: cells[k], ...records[k](i) });
              if (share >= 1 || !k) put(i, placed(i, k < 3 ? to : { ...to, lit: to.lit * left(to.at[1]), next: to.next * left(to.at[1]) }, still, dt));
              else {
                const from = rolling({ size: cells[k - 1], ...records[k - 1](i) });
                const goal = high.go(i, lerp(from.goal, to.goal, share), still ? 0 : dt);
                const way = Math.sin(share * Math.PI);
                const place = mixed(from.at, to.at, share);
                const tumble = way * (LUCK[i] - 0.5) * 5;
                // They go in an arc, as what is tossed, and on their way to the next thing they come towards the eye and pass in front of the hands.
                place[1] -= way * height * TOSSED[k - 1] * (0.5 + LUCK[i]);
                if (k > 1) place[2] += way * height * 0.3 * (0.4 + LUCK[i]);
                const size = lerp(from.size, to.size, share);
                const facing = turnTo(from.spin, to.spin, share);
                put(i, { at: add(place, mul(upOf(facing), goal * size)), size, spin: both(spinOf(tumble * (k > 1 ? 0.5 : 2), tumble * (k > 1 ? 0.8 : 3), tumble * 0.6), facing), lit: lerp(from.next, to.next, share), seen: lerp(from.seen ?? 1, to.seen ?? 1, share), packed: Math.max(1 - way * 3, 0) * (share > 0.5 && to.beside ? 1 : 0), luck: LUCK[i], beside: 15 });
              }
            }
          }

          captions.forEach((some) => some.update(state));
          next?.words(state);
          title?.update(state, narrow || !still);
          const heat = burning(state, lived) * (free ? 0 : 1) * (1 + 1.4 * smooth(0.3, 0.5, cross));
          const touch = met * (1 - three);
          const shine = later ? later.shine : free ? (one > 0.5 && two < 0.5 ? { at: hold, heat: 0.55 * grip + 0.15, reach: hand * 34 } : two >= 0.5 && three < 0.5 ? { at: [front, plan.weeks.at[1], 20], heat: 1.1 + touch * 0.7, reach: hand * 50 } : three >= 0.5 ? { at: finger, heat: press * 0.9, reach: hand * 40 } : { heat: spark * 1.5 + 0.35 * (1 - one), reach: layout.size * (0.9 + spark * 0.4) }) : { heat: lerp(heat * 0.5, 1.85, close), reach: layout.size * lerp(0.62, 1.3, close) };
          // The notes come on once the last block has gone by, and go out before the first one leaves. This one is under the lowest corner of the tray.
          const leaves = gones.map((share) => 1 - smooth(0.05, 0.2, share));
          const corner = seenAt(onBoard(plan.tray, [-0.5, TRAY[1] - 0.5], -0.5), state);
          show('data', Math.max(corner[0], 20), Math.min(corner[1] + 12, height - 24), smooth(0.85, 1, one) * leaves[1]);
          show('done', plan.weeks.at[0] - plan.weeks.week * 6.45, plan.weeks.at[1] + plan.weeks.week * 0.78, smooth(0.8, 1, two) * leaves[2]);
          show('quarter', plan.weeks.at[0] + plan.weeks.week * 6.45, plan.weeks.at[1] - plan.weeks.week * NOTE, smooth(0.86, 0.97, gones[1]) * leaves[2]);

          const eye = [width / 2, height / 2, ...CAMERA];
          const more = (list, part) => (view ? [...list, view[part]] : list);
          const middle = through(more([[...layout.heart, 0], onTray.at, onWeeks.at, stood.at], 'at'), shares);
          const reach = through(more([layout.size * 1.6, onTray.cell * 12.5, onWeeks.week * 6.9, onPanel.cell * 12], 'reach'), shares);
          const gloss = through(more([[...layout.heart, 0], onBoard(onTray, [4, 10.5]), onWeeks.at, onBoard(stood, [3.5, 3], 0, PANEL)], 'gloss'), shares);
          const paint = {
            over,
            paint: ({ scene }) => {
              if (list.length) world.light(list, { tone: mixed(INK.uLamp, GLOW, free ? 1 : close), ...shine, pulse: 0.8 + 0.5 * (later ? later.shine.heat : free ? grip : call) });
              if (free) crowd.shade({ to: lamp, at: middle, reach, list, view: [width, height], eye, also: onwards ? next.cast : undefined, apart: Boolean(view?.apart) });
              scene.aim();
              world.back({ heat: free ? 0 : heat, flash: flash * 1.4 });
              gl.clear(gl.DEPTH_BUFFER_BIT);
              if (free) crowd.draw({ view: [width, height], eye, board, rest, at: middle, gloss, pool: [...through(more([[...layout.heart, 0], hold, [front, onWeeks.at[1], 0], finger], 'pool'), shares), through(more([layout.size * 2, onTray.cell * 8, onWeeks.week * 5, onPanel.cell * 10], 'far'), shares)], cell: through(cells, shares), shut: 0.9, floor: view?.floor, ghost: four, spark: [...layout.heart, layout.size * 0.1, spark ** 0.6 * 2.6], sparks: layout.size * 1.2 });
              else world.symbol(state, { heat, apart: Math.max(1 - easeOut(clamp((lived - 0.7) / 1.5)), 0), size: 1 + call * 0.06 + smooth(0.3, 0.5, cross) * 0.08 });
              if (onwards) next.solid?.(crowd.stands);
              if (list.length) world.dots(state, { shown: clamp(lived / 1.9) * 1.1, deep: free ? crowd.stands.pictures.uDeep : null, solid: free ? 1 : close });
            },
            values: world.values(state, { rays: free ? flash : 0.3 * smooth(0.9, 2.1, lived) * (1 + call * 0.8) + flash, soft: free, dotted: list.length > 0 }),
            pictures: free && list.length ? { uDots: world.hands.dots.texture } : {},
          };
          film.draw(paint, dt);
          // What is lit around a block comes from the picture before: a still one is painted again until the light in it is its own.
          if (free && !dt) { for (let i = light === shone ? 1 : 4; i; i -= 1) film.draw(paint, 0); }
          shone = light;
        },
      };
    },
  });
}
