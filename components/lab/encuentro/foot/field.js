import { clamp, createClock, smooth } from '../../base/clock';

/** The hill, in its own drawing of 1440 by 140: how high it is at each side, from the middle (0) to the edge (1). The same curve of `HILL`. */
const side = [[720, 1], [920, 1], [1080, 140], [1440, 140]];
const bezier = (t, i) => { const u = 1 - t; return u ** 3 * side[0][i] + 3 * u * u * t * side[1][i] + 3 * u * t * t * side[2][i] + t ** 3 * side[3][i]; };
/** How far down the hill is at `out`, that goes from its top (0) to its edge (1), of a hill that is 1 high. */
export function hillAt(out) {
  let [a, b] = [0, 1];
  const to = 720 + clamp(Math.abs(out)) * 720;
  for (let i = 0; i < 22; i += 1) { const m = (a + b) / 2; if (bezier(m, 0) < to) a = m; else b = m; }
  return bezier((a + b) / 2, 1) / 140;
}

/** How fast the light goes, in pixels a second; how much of it stays behind, and when the mark sends it: at that moment of its loop, in seconds. */
const [PACE, TAIL, SENDS, LOOP] = [640, 190, 1.6, 6];
/** The light at `far` from where it began, `age` seconds ago: it comes at once and goes little by little. */
export function lightAt(far, age) {
  const behind = age * PACE - far;
  if (behind < -26) return 0;
  return (behind < 0 ? smooth(-26, 0, behind) : Math.exp(-behind / TAIL)) * Math.exp(-far / 2600);
}

const [QUIET, VOLT, BONE] = ['#59634f', '#c6ff34', '#f1f4ee'];
const LEVELS = 10;

/**
 * The blocks the footer is printed with: they are thick under the mark, thin out down the hill, and fill the word at the end. Each time the
 * mark is whole, its light goes down the hill and through the letters. The pointer lights what is near it, and a press sends the light from there.
 * `sheet` is the canvas, over all of the `foot`. Null without one.
 */
export function createField({ foot, sheet, hill, seat, letters }) {
  const pen = sheet.getContext?.('2d');
  if (!pen) return null;
  const rest = document.createElement('canvas');
  let [plan, dots, waves, moving, bornAt, clear] = [null, [], [], true, null, false];
  let lens = { x: 0, y: 0, tx: 0, ty: 0, on: 0, near: false };
  let phase = null;

  /** The blocks that are whole inside the letters. */
  function word(home, density) {
    const svg = letters.ownerSVGElement;
    const box = svg.getBoundingClientRect();
    if (!box.width || !letters.getStartPositionOfChar) return [];
    const scale = box.width / 1000;
    const [left, top] = [box.left - home.left, box.top - home.top];
    const [w, h] = [Math.ceil(box.width), Math.ceil(Math.min(box.height, home.height - top))];
    const mask = document.createElement('canvas');
    [mask.width, mask.height] = [w, h];
    const ink = mask.getContext('2d', { willReadFrequently: true });
    const look = getComputedStyle(letters);
    ink.font = `${look.fontWeight} ${292 * scale}px ${look.fontFamily}`;
    const text = letters.textContent;
    const starts = [...text].map((_, i) => letters.getStartPositionOfChar(i));
    [...text].forEach((letter, i) => ink.fillText(letter, starts[i].x * scale, starts[i].y * scale));
    const { data } = ink.getImageData(0, 0, w, h);
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 120;
    const step = clamp(scale * 6.5, 4.6, 11);
    const reach = step * 0.4;
    const found = [];
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
      if (inside(x - reach, y - reach) && inside(x + reach, y - reach) && inside(x - reach, y + reach) && inside(x + reach, y + reach)) found.push({ x: left + x, y: top + y, step, base: 0.2, tone: x / scale >= starts[6].x - 4 ? VOLT : BONE });
    }
    return found.map((one) => ({ ...one, rests: one.tone, x: Math.round(one.x * density) / density, y: Math.round(one.y * density) / density }));
  }
  function measure() {
    const home = foot.getBoundingClientRect();
    if (!home.width) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const [width, height] = [home.width, home.height];
    [sheet, rest].forEach((one) => { one.width = Math.round(width * density); one.height = Math.round(height * density); });
    const tall = hill.offsetHeight;
    const mark = { x: width / 2, y: seat.offsetHeight * 0.02 };
    // Under the hill they are as thick as its light: they go before the first word.
    const step = clamp(width / 104, 9, 14);
    const down = tall + clamp(width * 0.06, 34, 92);
    const half = width / 2;
    dots = [];
    for (let j = 0; j * step < down; j += 1) for (let i = -Math.ceil(half / step); i <= half / step; i += 1) {
      const [x, y] = [half + i * step, j * step + step / 2];
      const under = y - hillAt((x - half) / half) * tall;
      if (under < step * 0.7) continue;
      const base = (1 - smooth(0, down * 0.96, y)) * (1 - smooth(half * 0.2, half * 0.98, Math.abs(x - half)));
      if (base > 0.03) dots.push({ x, y, step, base: 0.12 + base * 0.6, tone: VOLT, rests: QUIET, thin: base });
    }
    dots.push(...word(home, density));
    dots.forEach((one) => { one.far = Math.hypot(one.x - mark.x, one.y - mark.y); });
    const rim = Array.from({ length: 97 }, (_, i) => { const out = i / 48 - 1; const x = half + out * half; const y = hillAt(out) * tall; return { x, y, far: Math.hypot(x - mark.x, y - mark.y) }; });
    plan = { width, height, density, mark, tall, rim, reach: Math.hypot(half, height) };
    const dry = rest.getContext('2d');
    dry.setTransform(density, 0, 0, density, 0, 0);
    dots.forEach(({ x, y, step: each, base, rests, thin = 0 }) => { const s = each * (0.2 + thin * 0.16 + (thin ? 0 : 0.18)); dry.globalAlpha = base; dry.fillStyle = rests; dry.fillRect(x - s / 2, y - s / 2, s, s); });
    clear = false;
  }

  /** When the mark is whole again its light goes: its own loop says so, that rests when the mark does. */
  function hears() {
    const loop = seat.querySelector('[data-loop]')?.getAnimations?.({ subtree: true })[0];
    const now = typeof loop?.currentTime === 'number' ? (loop.currentTime / 1000) % LOOP : null;
    if (now !== null && phase !== null && phase < SENDS && now >= SENDS && now - phase < 1) send();
    phase = now;
  }
  const send = (x = plan?.mark.x, y = plan?.mark.y) => { if (!plan || !moving) return; waves = [...waves.slice(-3), { x, y, age: 0, own: x === plan.mark.x && y === plan.mark.y }]; clock.nudge(); };

  function paint() {
    const { density, rim, reach } = plan;
    const lit = waves.length || lens.on > 0.01;
    if (!lit && clear) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, sheet.width, sheet.height);
    if (bornAt === null) { clear = true; return; }
    pen.save();
    // The first light leaves them there as it goes by.
    const seen = moving ? bornAt * PACE : Infinity;
    if (seen < reach) { pen.beginPath(); pen.arc(plan.mark.x * density, plan.mark.y * density, seen * density, 0, 7); pen.clip(); }
    pen.drawImage(rest, 0, 0);
    pen.restore();
    clear = !lit && seen >= reach;
    if (!lit) return;
    pen.setTransform(density, 0, 0, density, 0, 0);
    const levels = { [VOLT]: Array.from({ length: LEVELS + 1 }, () => []), [BONE]: Array.from({ length: LEVELS + 1 }, () => []) };
    for (const one of dots) {
      let light = 0;
      for (const { x, y, age, own } of waves) light = Math.max(light, lightAt(own ? one.far : Math.hypot(one.x - x, one.y - y), age) * (own ? 1 : 0.8));
      if (lens.on > 0.01) { const [dx, dy] = [one.x - lens.x, one.y - lens.y]; const far = dx * dx + dy * dy; if (far < 60000) light = Math.max(light, lens.on * Math.exp(-far / 8200)); }
      // Down the hill it goes out little by little, so that what is read is not on it.
      if (one.thin) light *= clamp(one.thin * 1.9) ** 1.4;
      if (light > 0.04) levels[one.tone][Math.min(Math.round(light * LEVELS), LEVELS)].push(one, light);
    }
    Object.entries(levels).forEach(([tone, list]) => {
      pen.fillStyle = tone;
      list.forEach((ones, level) => {
        if (!ones.length) return;
        pen.globalAlpha = clamp(level / LEVELS + 0.08);
        pen.beginPath();
        for (let i = 0; i < ones.length; i += 2) { const { x, y, step, thin = 1 } = ones[i]; const s = step * (0.24 + 0.14 * thin + 0.42 * ones[i + 1]); pen.rect(x - s / 2, y - s / 2, s, s); }
        pen.fill();
      });
    });
    // It goes along the edge of the hill too.
    pen.lineWidth = 2.5; pen.lineCap = 'round'; pen.strokeStyle = VOLT;
    for (const { age, own } of waves) for (let i = 1; own && i < rim.length; i += 1) {
      const light = lightAt(rim[i].far, age);
      if (light < 0.05) continue;
      pen.globalAlpha = light;
      pen.beginPath(); pen.moveTo(rim[i - 1].x, rim[i - 1].y); pen.lineTo(rim[i].x, rim[i].y); pen.stroke();
    }
    pen.globalAlpha = 1;
  }
  const clock = createClock(foot, (time, dt) => {
    if (!plan) measure();
    if (!plan) return;
    if (dt) {
      hears();
      waves.forEach((one) => { one.age += dt; });
      waves = waves.filter((one) => one.age * PACE < plan.reach + TAIL * 4);
      if (bornAt !== null) bornAt += dt;
    }
    const ease = dt ? 1 - Math.exp(-dt * 11) : 1;
    lens.x += (lens.tx - lens.x) * ease; lens.y += (lens.ty - lens.y) * ease;
    lens.on += ((lens.near ? 1 : 0) - lens.on) * (dt ? 1 - Math.exp(-dt * 7) : 1);
    paint();
  });

  const where = (event) => { const box = foot.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  const move = (event) => {
    if (event.pointerType !== 'mouse') return;
    const [x, y] = where(event);
    lens = { ...lens, tx: x, ty: y, near: true, ...(lens.on < 0.02 && { x, y }) };
    if (!clock.live) clock.nudge();
  };
  const leave = () => { lens = { ...lens, near: false }; if (!clock.live) clock.nudge(); };
  const press = (event) => { if (!event.target.closest('a')) send(...where(event)); };
  foot.addEventListener('pointermove', move, { passive: true });
  foot.addEventListener('pointerleave', leave);
  foot.addEventListener('pointerdown', press, { passive: true });
  const again = () => { measure(); clock.nudge(); };
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(again);
  watch?.observe(foot);
  let gone = false;
  document.fonts?.load?.(`500 40px ${getComputedStyle(letters).fontFamily}`).then(() => { if (!gone) again(); }).catch(() => {});

  return {
    /** The hill is up: from here on there are blocks, that the first light leaves as it goes by. `whole`, all of them at once. */
    rise(whole) { bornAt = whole || !moving ? 99 : 0; clear = false; if (!whole) send(); clock.nudge(); },
    /** The hill is still under: there is nothing on it. */
    sink() { bornAt = null; waves = []; clear = false; clock.nudge(); },
    /** The word is traced: its light comes from under it. */
    trace() { if (plan) send(plan.width / 2, plan.height); },
    setMotion({ reduced, paused }) { moving = !reduced && !paused; if (!moving) { waves = []; clear = false; } clock.setMoving(moving); },
    destroy() {
      gone = true;
      clock.destroy();
      watch?.disconnect();
      foot.removeEventListener('pointermove', move);
      foot.removeEventListener('pointerleave', leave);
      foot.removeEventListener('pointerdown', press);
    },
  };
}
