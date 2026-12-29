import { clamp, createClock, lerp } from '../../../base/clock';
import { COLOURS } from './colours';
import { FLIES, leavesAt, OPENS, TILES, tileOf, WHOLE } from './meeting';
import { createPaint } from './paint';
import { between, createPen, inksOf, MOST, STRIDE } from './pen';
import { SCENES } from './scenes/index';
import { back, dice, near, soft, spring } from './scenes/move';

/** How long a piece takes to get from one place to another, and how much later than the first the last one leaves, in seconds. */
const [TRIP, LAST] = [0.72, 0.34];
/** How long each drawing is the cover of its field before the next one takes its place. */
const COVER = 7.5;
/** The half of the least place a drawing is given, in its own units. */
const LEAST = [50, 42];
/** How much ink there is under a card and under the large drawing; the card that the pointer is over lights up instead, with paper. */
const [PLATE, OVER, LARGE] = [0.1, -0.26, 0.07];

/**
 * «Cuatro campos»: the picture of the four fields and of what happens in them. The page says where everything goes (each field, its
 * cover and its four cards) and the picture gets there by itself: the fields grow and shrink, and the drawings go from one place to
 * another piece by piece. `onCover(field, zone)` is told that a field that is shut goes on to another of its drawings. What they are like
 * in each picture is left in `spill`, for the section that begins with them.
 */
export function createFields({ row, host, meeting, spill, language, onCover }) {
  const paint = createPaint(host);
  if (!paint) return null;
  const pen = createPen();
  const flying = new Float32Array(MOST * STRIDE);
  const fields = [...row.querySelectorAll('[data-field]')].map((element, i) => ({
    element, i,
    box: [0, 1, 2, 3].map(() => spring(0, 150, 21)),
    goal: [0, 0, 1, 1], round: 28, lamp: null, waves: [], inks: inksOf(COLOURS[i].own), covers: 2.6 * i + 3.4, plates: [0, 0, 0, 0].map(() => ({ box: null, much: 0 })),
    acts: SCENES[i].map((scene) => ({ scene, play: null, t: 0, here: false, goes: false, fresh: true, sprouts: false, was: new Float32Array(scene.many * STRIDE), from: new Float32Array(scene.many * STRIDE), kept: null, since: -9, trip: 1, place: null, near: 0, at: [0, 0], tap: 0 })),
  }));
  let view = { open: -1, slots: fields.map(() => [0, 1, 2, 3]) };
  let speaks = language;
  let still = false;
  let size = [0, 0];
  let first = true;
  let pointer = { x: 0, y: 0, on: false };
  let lit = null;
  let now = 0;

  const local = (element, field) => { let [x, y, at] = [0, 0, element]; while (at && at !== field) { x += at.offsetLeft; y += at.offsetTop; at = at.offsetParent; } return [x, y, element.offsetWidth, element.offsetHeight]; };
  /** Whether everything stands still: nobody wants it to move, or for now. */
  const rests = () => still || !clock.live;
  /** Reads from the page where everything goes. */
  function measure() {
    const next = [row.clientWidth, row.clientHeight];
    if (next[0] !== size[0] || next[1] !== size[1]) { size = next; paint.size(...size); }
    fields.forEach((field) => {
      const { element } = field;
      field.goal = [element.offsetLeft, element.offsetTop, element.offsetWidth, element.offsetHeight];
      field.round = parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
      const isOpen = view.open === field.i;
      const zones = [...element.querySelectorAll('[data-zone]')];
      field.plates.forEach((plate, slot) => {
        if (!isOpen) { plate.box = null; return; }
        const zone = zones[view.slots[field.i][slot]];
        plate.box = local(zone.querySelector('[data-art]'), element);
        plate.whole = slot ? local(zone, element) : plate.box;
      });
      field.acts.forEach((act, zone) => {
        const slot = view.slots[field.i].indexOf(zone);
        if (isOpen) act.place = { box: field.plates[slot].box, plate: field.plates[slot].whole, round: 16, slot };
        else if (view.open < 0 && !slot) { const box = local(element.querySelector('[data-cover]'), element); act.place = { box, plate: box, round: 0, slot: 0 }; }
        else act.place = null;
      });
    });
  }

  const wave = (field, x, y, much = 0.75) => { if (still) return; field.waves = [...field.waves.slice(-2), { x, y, since: now, much }]; };
  /** The pieces of a drawing go from how they were in the last picture to where they have to be, or away. */
  const travel = (act, trip = 1) => { act.from.set(act.was); act.sprouts = false; act.since = now; act.trip = trip; };
  /** They come out of where they are going to be: there was nothing there. */
  const sprout = (act) => { act.sprouts = true; act.since = now; act.trip = 1; };
  /** It comes out of another drawing: each of its pieces from one of that one's. If it is its turn, they change into each other; if not, they only leave from there. */
  function outOf(act, other, change) {
    const [many, theirs] = [act.scene.many, other.scene.many];
    travel(act);
    if (change) other.kept = new Uint8Array(theirs);
    for (let i = 0; i < many; i += 1) {
      const k = Math.floor((i * theirs) / many);
      act.from.set(other.was.subarray(k * STRIDE, (k + 1) * STRIDE), i * STRIDE);
      if (change) other.kept[k] = 1;
      else { act.from[i * STRIDE + 2] = 0; act.from[i * STRIDE + 3] = 0; }
    }
  }
  /** Begins a drawing from its first second; for who wants nothing to move, at the one that tells it best. */
  function begin(act) {
    act.play = act.scene.make ? act.scene.make() : act.scene;
    act.t = 0;
    act.fresh = true;
  }

  /** The page has another shape: what was somewhere goes on from there. */
  function show(next) {
    const before = view;
    view = next;
    measure();
    fields.forEach((field) => {
      const { i, acts } = field;
      const cover = acts[before.slots[i][0]];
      const lead = acts[view.slots[i][0]];
      const [was, is] = [before.open === i, view.open === i];
      acts.forEach((act) => {
        if (act.place && !act.here) {
          act.here = true; act.goes = false; act.kept = null;
          // What was not there comes out of the drawing that was.
          if (!act.play || !is || act === lead) begin(act);
          if (cover !== act && cover.here && cover.play) outOf(act, cover, !is && act === lead); else sprout(act);
        } else if (act.place) {
          const moved = act.goes || act.slot !== act.place.slot || was !== is;
          act.goes = false; act.kept = null;
          if (moved) travel(act);
          if (moved && (still || (act === lead && act !== cover))) begin(act);
        } else if (act.here && !act.goes) { act.goes = true; travel(act, 0.6); }
        if (act.place) act.slot = act.place.slot;
      });
      if (is && (!was || cover !== lead)) {
        const [x, y, w, h] = field.goal;
        const from = pointer.on ? [pointer.x - x, pointer.y - y] : [w * 0.4, h * 0.4];
        wave(field, clamp(from[0], 0, w), clamp(from[1], 0, h));
      }
      field.covers = now + COVER + i * 0.4;
    });
    if (first) { first = false; fields.forEach((field) => field.box.forEach((side, k) => side.set(field.goal[k]))); }
    clock.nudge();
  }

  /** How big a unit of the drawing is in its place. */
  const unitOf = ([, , w, h]) => Math.min(w / (2 * LEAST[0]), h / (2 * LEAST[1]));
  function drawn(field, act, dt) {
    const { box, round } = act.place;
    const [x, y, w, h] = box;
    const u = unitOf(box);
    const middle = [x + w / 2, y + h / 2];
    const [fx, fy] = field.box.map((side) => side.at);
    const [px, py] = [pointer.x - fx, pointer.y - fy];
    const [ox, oy, ow, oh] = act.place.plate;
    const over = pointer.on && !still && px > ox && px < ox + ow && py > oy && py < oy + oh && clamp(field.box[2].at / field.goal[2]) > 0.96;
    act.near = near(act.near, over ? 1 : 0, dt, 7);
    if (over) act.at = [clamp((px - middle[0]) / u, -w / 2 / u, w / 2 / u), clamp((py - middle[1]) / u, -h / 2 / u, h / 2 / u)];
    act.over = over;
    const says = { w: w / 2 / u, h: h / 2 / u, u, at: act.at, near: still ? 0 : act.near, tap: act.tap, language: speaks };
    pen.begin(middle, u, field.inks, { frame: [...middle, w / 2, h / 2, round] });
    if (rests() && act.fresh) {
      // Nothing moves: it is taken to its best moment without being seen on its way.
      if (act.scene.make) for (let t = 0; t < act.scene.still; t += 1 / 60) { pen.begin(middle, u, field.inks); act.play.draw(pen, { ...says, t, dt: t ? 1 / 60 : 0 }); }
      act.t = act.scene.still;
      act.fresh = false;
      pen.begin(middle, u, field.inks, { frame: [...middle, w / 2, h / 2, round] });
    } else if (dt && !still) { act.t += dt; act.fresh = false; }
    // While nothing moves what follows something stays where it is.
    act.play.draw(pen, { ...says, t: act.t, dt: rests() ? 1e-6 : dt });
  }

  /** Paints a drawing: where it has to be, or on its way there. */
  function put(field, act, dt) {
    const { many } = act.scene;
    const age = rests() ? 9 : now - act.since;
    const done = age > (TRIP + LAST) * act.trip;
    if (act.goes) {
      if (done) { act.here = false; act.goes = false; act.kept = null; return; }
      // What is not needed any more gets small where it is.
      for (let i = 0; i < many; i += 1) {
        const o = i * STRIDE;
        const k = 1 - soft((age / act.trip - dice(i) * LAST) / (TRIP * 0.6));
        for (let n = 0; n < STRIDE; n += 1) flying[o + n] = act.from[o + n];
        flying[o + 2] *= act.kept?.[i] ? 0 : k; flying[o + 3] *= act.kept?.[i] ? 0 : k;
      }
      act.was.set(flying.subarray(0, many * STRIDE));
      paint.pieces(flying, many);
      return;
    }
    drawn(field, act, dt);
    if (act.sprouts) { act.sprouts = false; act.from.set(pen.data.subarray(0, many * STRIDE)); for (let i = 0; i < many; i += 1) { act.from[i * STRIDE + 2] = 0; act.from[i * STRIDE + 3] = 0; } }
    if (done) { act.was.set(pen.data.subarray(0, many * STRIDE)); paint.pieces(pen.data, many); return; }
    for (let i = 0; i < many; i += 1) {
      const o = i * STRIDE;
      const k = soft(1 - (1 - clamp((age / act.trip - (i / many) * LAST * 0.6 - dice(i) * LAST * 0.4) / TRIP)) ** 1.6);
      between(act.from, pen.data, o, k, flying, o);
      // No two of them go by the same way.
      const aside = Math.sin(k * Math.PI) * (dice(i + 77) - 0.5) * 0.4;
      flying[o] -= (pen.data[o + 1] - act.from[o + 1]) * aside;
      flying[o + 1] += (pen.data[o] - act.from[o]) * aside;
    }
    act.was.set(flying.subarray(0, many * STRIDE));
    paint.pieces(flying, many);
  }

  /** While the blocks come the field is only its tiles: each one opens where its block lands. */
  function tiles(field, box) {
    pen.begin([0, 0], 1, field.inks);
    const stands = box[3] >= box[2];
    for (let n = 0; n < TILES; n += 1) {
      const [x, y, w, h] = tileOf(n, [0, 0, box[2], box[3]]);
      const v = (meeting.at - leavesAt(field.i, n, stands) - FLIES * 0.94) / OPENS;
      const k = v <= 0 ? 0 : lerp(0.36, 1, back(v, 1.1));
      const least = Math.min(w, h) * 0.36;
      pen.box(x + w / 2, y + h / 2, v <= 0 ? 0 : lerp(least, w + 0.8, (k - 0.36) / 0.64), v <= 0 ? 0 : lerp(least, h + 0.8, (k - 0.36) / 0.64), lerp(6, 0, clamp(v)), v < 0.5 ? 'pale' : 'ground');
    }
    paint.pieces(pen.data, TILES);
  }

  function frame(time, dt) {
    now = time;
    if (!paint.ready()) { clock.nudge(); return; }
    if (host.dataset.live === undefined) { host.dataset.live = ''; row.dataset.live = ''; }
    meeting.opens();
    const whole = still ? (meeting.at > WHOLE / 2 ? WHOLE : 0) : meeting.at;
    const reads = whole >= WHOLE - 0.3;
    if (whole >= WHOLE) meeting.seen = true;
    if (reads !== lit) {
      lit = reads;
      if (reads) delete row.dataset.dark; else row.dataset.dark = '';
      fields.forEach((field) => field.acts.forEach((act) => { if (act.here && act.place) { begin(act); sprout(act); } }));
    }
    paint.clear();
    if (spill) { spill.tall = size[1]; if (spill.whole !== whole >= WHOLE) { spill.whole = whole >= WHOLE; spill.wake?.(); } }
    fields.forEach((field) => {
      const { i, acts, element, goal } = field;
      const step = rests() ? 0 : dt;
      const box = field.box.map((side, k) => side.go(goal[k], step));
      box[2] = Math.max(box[2], 1); box[3] = Math.max(box[3], 1);
      // The words are already where they end: what they are in goes there with them, and nothing is read out of it.
      const [dx, dy] = [box[0] - goal[0], box[1] - goal[1]];
      const moves = Math.abs(dx) + Math.abs(dy) + Math.abs(box[2] - goal[2]) + Math.abs(box[3] - goal[3]) > 0.4;
      const style = moves ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : '';
      if (field.style !== style) { field.style = style; element.style.transform = style; }
      const clip = moves ? `inset(0 ${Math.max(goal[2] - box[2], 0).toFixed(1)}px ${Math.max(goal[3] - box[3], 0).toFixed(1)}px 0 round ${field.round}px)` : '';
      if (field.clip !== clip) { field.clip = clip; element.style.clipPath = clip; }

      const here = pointer.on && pointer.x > box[0] && pointer.x < box[0] + box[2] && pointer.y > box[1] && pointer.y < box[1] + box[3];
      const drift = [box[2] * (0.32 + Math.sin(now * 0.31 + i * 1.7) * 0.24), box[3] * (0.2 + Math.cos(now * 0.26 + i) * 0.14)];
      const goes = here && !still ? [pointer.x - box[0], pointer.y - box[1]] : drift;
      field.lamp ??= [...goes, 0];
      field.lamp[0] = near(field.lamp[0], goes[0], step, 4.5);
      field.lamp[1] = near(field.lamp[1], goes[1], step, 4.5);
      field.lamp[2] = near(field.lamp[2], here && !still ? 0.66 : 0.4, step, 4);
      field.waves = field.waves.filter(({ since }) => now - since < 1.5);
      const waves = new Float32Array(12);
      field.waves.forEach(({ x, y, since, much }, k) => { const age = now - since; waves.set([x, y, age * 1050, much * (1 - age / 1.5) ** 2], k * 4); });
      const is = { box, round: Math.min(field.round, box[2] / 2, box[3] / 2), ...COLOURS[i], light: [field.lamp[0], field.lamp[1], Math.min(Math.max(box[2], box[3]) * 0.42, 340), field.lamp[2]], waves, time: now, seed: i * 0.31 + 0.1 };
      paint.field(is);
      if (spill) spill.fields[i] = is;
      if (whole <= 0) return;
      if (whole < WHOLE) tiles(field, box); else paint.plate([0, 0, box[2], box[3]], 0, { ground: true });
      if (!reads) return;

      field.plates.forEach((plate, slot) => {
        const act = acts[view.slots[i][slot]];
        plate.much = near(plate.much, plate.box ? (slot ? (act.over ? OVER : PLATE) : LARGE) : 0, step, plate.box ? 7 : 12);
        if (plate.box) plate.last = plate.whole;
        if (plate.last && Math.abs(plate.much) > 0.004) paint.plate(plate.last, 16, { much: plate.much });
      });
      // The small ones first, and over them the one that is being told.
      [...acts].sort((a, b) => (b.slot ?? 9) - (a.slot ?? 9)).forEach((act) => { if (act.here && act.play) put(field, act, dt); });

      if (view.open < 0 && dt && !rests() && now > field.covers) {
        field.covers = now + COVER;
        // Whoever is looking at one of them goes on looking at it.
        if (!here) onCover?.(i, (view.slots[i][0] + 1) % 4);
      }
    });
  }
  const clock = createClock(row, frame);
  meeting.tell = clock.nudge;
  if (spill) spill.bottom = () => row.getBoundingClientRect().bottom;

  const where = (event) => { const { left, top } = row.getBoundingClientRect(); return { x: event.clientX - left, y: event.clientY - top, on: true }; };
  const onMove = (event) => { if (event.pointerType === 'touch' && !pointer.on) return; pointer = where(event); clock.nudge(); };
  const onDown = (event) => { pointer = where(event); clock.nudge(); };
  /** The drawing in the large place of field `i`, the one that is open. */
  const large = (i) => fields[i].acts.find((act) => act.here && !act.goes && act.place && !act.place.slot);
  /** It is told again: some of them have a way of their own to do it, and the rest go back to how they began, piece by piece. */
  function retell(i, x, y) {
    if (still) return;
    const act = large(i);
    act.tap += 1;
    if (!act.scene.taps) { travel(act); begin(act); }
    wave(fields[i], x, y, 0.5);
    clock.nudge();
  }
  // A press, and not a finger that goes over it, that is another way of asking.
  const onClick = (event) => {
    if (!event.detail || view.open < 0) return;
    const { x, y } = where(event);
    const [left, top] = fields[view.open].goal;
    const [ax, ay, w, h] = large(view.open).place.plate;
    const [px, py] = [x - left, y - top];
    if (px > ax && py > ay && px < ax + w && py < ay + h) retell(view.open, px, py);
  };
  const onLeave = () => { pointer = { ...pointer, on: false }; clock.nudge(); };
  const onUp = (event) => { if (event.pointerType === 'touch') onLeave(); };
  const listeners = [['pointermove', onMove], ['pointerdown', onDown], ['pointerleave', onLeave], ['pointercancel', onLeave], ['pointerup', onUp], ['click', onClick]];
  listeners.forEach(([name, call]) => row.addEventListener(name, call));
  const watch = new ResizeObserver(() => {
    if (!row.clientWidth) return;
    measure();
    // Another size of the screen is not a journey.
    fields.forEach((field) => { field.box.forEach((side, k) => side.set(field.goal[k])); });
    clock.nudge();
  });
  watch.observe(row);

  return {
    show,
    setMotion({ reduced, paused }) { still = reduced; clock.setMoving(!reduced && !paused); },
    setLanguage(value) { speaks = value; measure(); fields.forEach((field) => field.box.forEach((side, k) => side.set(field.goal[k]))); clock.nudge(); },
    /** The drawing in the large place is asked to answer, by who does it without a pointer. */
    tap(i) { const [x, y, w, h] = large(i).place.plate; retell(i, x + w / 2, y + h / 2); },
    nudge: () => clock.nudge(),
    destroy() {
      meeting.tell = null;
      if (spill) { spill.fields = []; spill.whole = true; spill.bottom = null; }
      clock.destroy();
      watch.disconnect();
      listeners.forEach(([name, call]) => row.removeEventListener(name, call));
      fields.forEach(({ element }) => { element.style.transform = ''; element.style.clipPath = ''; });
      delete row.dataset.live; delete row.dataset.dark; delete host.dataset.live;
      paint.destroy();
    },
  };
}
