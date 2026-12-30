import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { seeded } from '../../components/lab/base/clock';
import { spinOf, turned } from '../../components/lab/encuentro/blocks';
import { alive, pinching, POSES, servo } from '../../components/lab/encuentro/hand/poses';
import { AIR, apart, roomOf, seenAt } from '../../components/lab/encuentro/hand/room';
import { buildRobot, STRIDE as ROBOT_STRIDE } from '../../components/lab/encuentro/hand/robot';
import { add, ARMS, ballsOf, blend, BONES, dot, FINGERS, first, HALF_WRIST, HANDS, mul, solve, sub, tipOf } from '../../components/lab/encuentro/hand/skeleton';
import { readHand, STRIDE as SKIN_STRIDE } from '../../components/lab/encuentro/hand/skin';
import { blocks, solid, STRIDE } from '../../components/lab/encuentro/symbol';
import { createJob } from '../../components/lab/encuentro/work/job';
import { apartOn, arrange as workOf, caseOf, cellOf, COUNT, DONE, drawn, fingersAt, GRIPS, homeOf, HOMES, inWeek, liftOf, MOST, NOTE, onBoard, PANEL, panelCell, pastNote, pressAt, RISES, SEAT, SEATS, thrown, TRAY, turnAt, weekOf, WEEKS } from '../../components/lab/encuentro/work/plan';
import { compose, holdOf } from '../../components/lab/encuentro/world';
import { inside, pointsOf } from './hands';

const SCREENS = [[1440, 900], [1920, 1080], [2560, 1080], [1024, 768], [844, 390], [768, 1024], [390, 844], [390, 664], [320, 568]];
/** Where the words of each act of «Manos a la obra» are, as the page puts them: the bigger of the two languages. */
const WORDS = {
  '1440×900': [[884, 342, 1380, 517], [740, 108, 1380, 333]],
  '1920×1080': [[1124, 410, 1620, 586], [980, 130, 1620, 354]],
  '2560×1080': [[1444, 410, 1940, 586], [1300, 130, 1940, 354]],
  '1366×768': [[830, 292, 1326, 464], [698, 92, 1326, 312]],
  '1280×720': [[746, 274, 1242, 442], [653, 86, 1242, 302]],
  '1024×768': [[584, 292, 993, 476], [522, 92, 993, 287]],
  '844×390': [[481, 148, 819, 246], [430, 20, 819, 117]],
  '768×1024': [[23, 92, 745, 194], [23, 92, 745, 233]],
  '540×720': [[20, 65, 520, 206], [20, 65, 520, 245]],
  '390×844': [[20, 76, 370, 223], [20, 76, 370, 227]],
  '390×664': [[20, 60, 370, 207], [20, 60, 370, 211]],
  '320×568': [[20, 34, 300, 161], [20, 34, 300, 187]],
};
/** Where the opening says what it says: its headline, its lead, its button and its products, the bigger of the two languages. */
const OPENING = {
  '1440×900': [[315, 130, 1125, 266], [496, 289, 944, 334], [611, 363, 829, 414], [530, 786, 913, 860]],
  '1920×1080': [[489, 142, 1431, 299], [724, 326, 1196, 373], [851, 405, 1069, 456], [756, 966, 1190, 1039]],
  '2560×1080': [[809, 142, 1751, 299], [1044, 326, 1516, 373], [1171, 405, 1389, 456], [1076, 966, 1510, 1039]],
  '1366×768': [[311, 121, 1055, 246], [464, 266, 901, 311], [574, 335, 792, 386], [518, 660, 851, 733]],
  '1280×720': [[292, 118, 988, 235], [428, 254, 852, 297], [531, 320, 749, 371], [476, 615, 807, 688]],
  '1024×768': [[224, 121, 800, 218], [319, 239, 705, 278], [403, 302, 621, 353], [348, 660, 679, 733]],
  '1000×1000': [[219, 137, 781, 231], [308, 257, 692, 296], [391, 327, 609, 378], [30, 756, 177, 960]],
  '844×390': [[208, 59, 636, 131], [245, 141, 599, 177], [313, 189, 531, 240], [794, 75, 819, 260]],
  '768×1024': [[161, 138, 607, 214], [192, 240, 576, 279], [275, 309, 493, 360], [23, 778, 170, 984]],
  '540×720': [[30, 77, 510, 159], [87, 177, 452, 235], [161, 237, 379, 308], [20, 558, 159, 700]],
  '390×844': [[21, 100, 369, 160], [63, 181, 327, 240], [86, 265, 304, 316], [20, 648, 161, 822]],
  '390×664': [[21, 76, 369, 135], [63, 152, 327, 211], [86, 231, 304, 282], [20, 502, 159, 644]],
  '360×640': [[20, 76, 340, 130], [48, 146, 312, 205], [71, 225, 289, 276], [20, 478, 159, 620]],
  '320×568': [[20, 73, 300, 146], [28, 137, 292, 219], [51, 214, 269, 288], [20, 416, 40, 548]],
};
const finite = (list) => list.every((value) => Number.isFinite(value));
const between = (value, from, to) => value >= from && value <= to;

describe('«Encuentro»: the person’s hand', () => {
  const file = fs.readFileSync(path.resolve(__dirname, '../../public/assets/lab/encuentro/hand.bin'));
  const { data, index } = readHand(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  const point = (i) => data.subarray(i * SKIN_STRIDE, (i + 1) * SKIN_STRIDE);
  const count = data.length / SKIN_STRIDE;

  it('is small to download and whole once it is read', () => {
    // A hand with its knuckles, its nails and its tendons in the shape itself: no more than one of the page's photographs.
    expect(file.byteLength).toBeLessThan(96000);
    expect(count).toBeGreaterThan(10000);
    expect(count).toBeLessThan(65536);
    expect(finite([...data])).toBe(true);
    expect(Math.max(...index)).toBe(count - 1);
    for (let i = 0; i < count; i += 1) expect(Math.hypot(...point(i).slice(3, 6))).toBeCloseTo(1, 4);
  });

  it('is closed everywhere but at the arm', () => {
    const sides = new Map();
    for (let i = 0; i < index.length; i += 3) {
      [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => {
        const key = [index[i + a], index[i + b]].sort((x, y) => x - y).join();
        sides.set(key, (sides.get(key) || 0) + 1);
      });
    }
    const open = [...sides].filter(([, faces]) => faces === 1).flatMap(([key]) => key.split(',').map(Number));
    expect([...sides.values()].every((faces) => faces <= 2)).toBe(true);
    expect(open.length).toBeGreaterThan(0);
    // z goes down the fingers: the open end is behind the wrist, as far as the arm goes.
    open.forEach((i) => expect(point(i)[2]).toBeGreaterThan(ARMS.person.long - 10));
  });

  it('is carried by its bones: every point whole, and each fingertip by its own', () => {
    for (let i = 0; i < count; i += 1) {
      const weights = [...point(i).slice(10, 14)];
      expect(weights.reduce((sum, w) => sum + w, 0), `point ${i}`).toBeCloseTo(1, 4);
      expect(Math.min(...weights)).toBeGreaterThanOrEqual(-1e-6);
      expect([...point(i).slice(6, 10)].every((bone) => Number.isInteger(bone) && between(bone, 0, BONES - 1))).toBe(true);
    }
    FINGERS.forEach((finger) => {
      const [bone, tip] = HANDS.person.points[finger];
      let best = 0;
      for (let i = 1; i < count; i += 1) if (Math.hypot(...tip.map((v, k) => v - point(i)[k])) < Math.hypot(...tip.map((v, k) => v - point(best)[k]))) best = i;
      expect(Math.hypot(...tip.map((v, k) => v - point(best)[k])), finger).toBeLessThan(5);
      expect(point(best)[6], finger).toBe(bone);
    });
  });
});

describe('«Encuentro»: how both hands move', () => {
  const root = { turn: [0.12, 0.3, 0.25], size: 2.6, at: [500, 300, 0] };

  it('ends the index finger exactly where it is told, however the hand turns', () => {
    ['robot', 'person'].forEach((who) => Object.values(POSES[who]).forEach((pose) => [[0, 0, 0], [0.4, -0.3, 1]].forEach((turn) => {
      tipOf(who, solve(who, pose, { ...root, turn }), 'index').forEach((value, i) => expect(value, who).toBeCloseTo(root.at[i], 2));
    })));
  });

  it('bends the fingers without stretching a bone', () => {
    ['robot', 'person'].forEach((who) => {
      const rows = solve(who, alive(who, POSES[who].touch, 7.3), root);
      for (let bone = 0; bone < BONES; bone += 1) {
        const m = rows.subarray(bone * 12, bone * 12 + 12);
        const columns = [0, 1, 2].map((c) => [m[c], m[4 + c], m[8 + c]]);
        // The ones that hold it up are rigid. Half way in a joint the skin swells as the joint shuts, the same to every side.
        const long = Math.hypot(...columns[0]);
        if (bone <= HALF_WRIST) expect(long, `${who} ${bone}`).toBeCloseTo(root.size, 3);
        expect(between(long / root.size, 0.9999, 1.16), `${who} ${bone}`).toBe(true);
        columns.forEach((column) => expect(Math.hypot(...column), `${who} ${bone}`).toBeCloseTo(long, 3));
        expect(columns[0].reduce((sum, v, i) => sum + v * columns[1][i], 0)).toBeCloseTo(0, 3);
      }
    });
  });

  it('folds the palm of a hand that shuts: the little finger goes with it, the index stays', () => {
    const tip = (palm, finger) => tipOf('person', solve('person', { ...POSES.person.point, palm: [palm] }, { ...root, turn: [0, 0, 0], hold: 'palm' }), finger);
    const moves = (finger) => Math.hypot(...tip(0.2, finger).map((v, i) => v - tip(0, finger)[i])) / root.size;
    expect(moves('index')).toBeCloseTo(0, 3);
    expect(moves('little')).toBeGreaterThan(4);
    expect(moves('ring')).toBeLessThan(moves('little'));
  });

  it('shuts the robot’s thumb and index around a thing as thick as it is told, pad against pad', () => {
    [7, 20, 35, 50].forEach((gap) => {
      const rows = solve('robot', pinching(gap), { ...root, size: 1, hold: 'pinch' });
      const [index, thumb] = ['indexPad', 'thumbPad'].map((pad) => tipOf('robot', rows, pad));
      expect(Math.abs(Math.hypot(...sub(index, thumb)) - gap), `${gap}`).toBeLessThan(1.5);
      // What it holds is half way between them, and each one looks at the other.
      add(index, thumb).forEach((v, i) => expect(v / 2).toBeCloseTo(root.at[i], 3));
      const looks = (finger) => { const bone = first(finger) + 2; return [0, 1, 2].map((r) => -dot([...rows.subarray(bone * 12 + r * 4, bone * 12 + r * 4 + 3)], HANDS.robot.frames[bone].back)); };
      const way = mul(sub(thumb, index), 1 / Math.hypot(...sub(thumb, index)));
      expect(dot(looks('index'), way), `${gap}`).toBeGreaterThan(0.8);
      expect(dot(looks('thumb'), way), `${gap}`).toBeLessThan(-0.8);
    });
    expect([pinching(20).wrist, pinching(20, [0.4, 0.1]).wrist]).toEqual([[0, 0, 0], [0.4, 0.1, 0]]);
  });

  it('holds a thing without trembling: the two fingers that have it do not move by themselves', () => {
    const pose = pinching(20);
    [0.4, 3.1, 8.6].forEach((t) => {
      const [loose, firm] = [0, 1].map((grip) => alive('robot', pose, t, { calm: 0.9, grip }));
      ['index', 'thumb'].forEach((finger) => expect(firm[finger]).toEqual(pose[finger]));
      expect(loose.thumb).not.toEqual(pose.thumb);
    });
  });

  it('points one hand at the other: the robot’s to the right and the person’s to the left', () => {
    const lean = (who) => { const rows = solve(who, POSES[who].reach, { ...root, turn: [0, 0, 0] }); return tipOf(who, rows, 'index')[0] - rows[3]; };
    expect(lean('robot')).toBeGreaterThan(300);
    expect(lean('person')).toBeLessThan(-300);
  });

  it('shuts the fingers of a hand that reaches out one after another, each of them close to the last', () => {
    ['reach', 'touch'].forEach((name) => ['index', 'middle', 'ring', 'little'].map((finger) => POSES.person[name][finger][0]).reduce((last, bend) => {
      expect(bend, name).toBeGreaterThan(last);
      expect(bend - last, name).toBeLessThan(0.4);
      return bend;
    }));
  });

  it('shuts the robot’s other fingers when it points, so that none gets to what the index does', () => {
    const rows = solve('robot', POSES.robot.point, { ...root, turn: [0, 0, 0] });
    const [index, ...others] = ['index', 'middle', 'ring', 'little', 'thumb'].map((name) => tipOf('robot', rows, name)[0]);
    others.forEach((x) => expect(index - x).toBeGreaterThan(50));
  });

  it('moves the robot by steps, that hold, go and hold, and never jump', () => {
    let [held, moved] = [0, 0];
    for (let t = 0; t < 20; t += 1 / 60) {
      const [now, next] = [servo(3, t, 2.4), servo(3, t + 1 / 60, 2.4)];
      expect(Math.abs(now)).toBeLessThanOrEqual(1);
      expect(Math.abs(next - now)).toBeLessThan(0.18);
      if (next === now) held += 1; else moved += 1;
    }
    expect(held).toBeGreaterThan(moved * 3);
  });

  it('keeps the person’s hand moving a little all the time, and both of them quiet to touch', () => {
    const swing = (who, calm) => { let most = 0; for (let t = 0; t < 12; t += 0.1) most = Math.max(most, Math.abs(alive(who, POSES[who].touch, t, { calm }).index[1] - POSES[who].touch.index[1])); return most; };
    ['robot', 'person'].forEach((who) => {
      expect(swing(who, 0)).toBeGreaterThan(0.02);
      expect(swing(who, 1)).toBeLessThan(swing(who, 0) * 0.3);
    });
    expect(blend(POSES.person.reach, POSES.person.touch, 0)).toEqual(POSES.person.reach);
    blend(POSES.person.reach, POSES.person.touch, 1).index.forEach((v, i) => expect(v).toBeCloseTo(POSES.person.touch.index[i]));
  });

  it('builds the robot of rigid pieces on the same bones', () => {
    const { data, index } = buildRobot();
    const count = data.length / ROBOT_STRIDE;
    expect(count).toBeGreaterThan(6000);
    expect(count).toBeLessThan(65536);
    expect(Math.max(...index)).toBe(count - 1);
    expect(finite([...data])).toBe(true);
    const bones = new Set();
    for (let i = 0; i < count; i += 1) bones.add(data[i * ROBOT_STRIDE + 6]);
    // It has no skin to give way: nothing of it hangs from the bones that only carry skin in the fingers.
    expect([...bones].sort((a, b) => a - b)).toEqual(Array.from({ length: HALF_WRIST + 1 }, (_, i) => i));
  });
});

describe('«Encuentro»: the symbol in blocks', () => {
  it('is a closed solid, with an edge only where the shape ends', () => {
    const shape = blocks(21);
    const cells = shape.filled.flat().filter(Boolean).length;
    expect(cells).toBe(COUNT);
    const corners = solid(shape, 0.17);
    expect(corners.length % (STRIDE * 6)).toBe(0);
    // As much wall looks one way as the other: nothing is left open.
    const facing = [0, 0, 0];
    const faces = corners.length / (STRIDE * 6);
    for (let i = 0; i < faces; i += 1) for (let k = 0; k < 3; k += 1) facing[k] += corners[i * STRIDE * 6 + 3 + k];
    expect(facing).toEqual([0, 0, 0]);
    expect(solid({ rows: 1, columns: 1, filled: [[true]] }, 0.5)).toHaveLength(6 * 6 * STRIDE);
    // Two blocks side by side share a wall that nobody sees, and the line between them is not an edge.
    const pair = solid({ rows: 1, columns: 2, filled: [[true, true]] }, 0.5);
    expect(pair).toHaveLength(10 * 6 * STRIDE);
    expect([...pair.slice(8, 12)]).toEqual([1, 1, 0, 1]);
  });

  it('stays between the fingertips and on the screen, whatever its shape', () => {
    SCREENS.forEach(([width, height]) => {
      const { heart, size, robot, person, grid } = compose(width, height);
      const label = `${width}×${height}`;
      expect(heart[1] + size / 2, label).toBeLessThan(height);
      expect(robot[1], label).toBeLessThan(heart[1]);
      expect(person[1], label).toBeGreaterThan(heart[1]);
      // Side by side on a wide screen, one over the other on a tall one: never on top of the symbol.
      const clear = ([x, y]) => Math.abs(x - heart[0]) > size * 0.45 || Math.abs(y - heart[1]) > size * 0.45;
      expect(clear(robot) && clear(person), label).toBe(true);
      expect(grid.columns * grid.pitch, label).toBeGreaterThanOrEqual(width);
      expect(grid.rows * grid.pitch, label).toBeGreaterThanOrEqual(height);
    });
  });

  it('turns a loose block without changing its size', () => {
    const spin = spinOf(0.4, -1.1, 2.3);
    expect(Math.hypot(...spin)).toBeCloseTo(1);
    expect(Math.hypot(...turned(spin, [3, 4, 12]))).toBeCloseTo(13);
    expect(turned(spinOf(0, 0, Math.PI / 2), [1, 0, 0]).map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0, 1, 0]);
  });
});

describe('«Encuentro»: the opening and what it says', () => {
  const openings = Object.entries(OPENING).map(([label, words]) => {
    const [width, height] = label.split('×').map(Number);
    return { label, words, width, height, layout: compose(width, height, words) };
  });
  /** The nearest a hand gets to anything written, wherever the pointer is and whatever the moment. */
  const nearest = ({ layout, words }, who, moments) => Math.min(...moments.flatMap((moment) => {
    const room = roomOf(who, holdOf(layout, who, moment));
    return words.map((box) => apart(room, [0, 0, 0], box, layout));
  }));
  const times = Array.from({ length: 16 }, (_, i) => i * 1.7);

  it('keeps both hands clear of the words while they wait', () => {
    openings.forEach((opening) => ['robot', 'person'].forEach((who) => {
      // On the smallest phone the robot has a button over it and the logos under it: it goes between them.
      expect(nearest(opening, who, times.map((time) => ({ time }))), `${opening.label} ${who}`).toBeGreaterThan(opening.width < 350 ? 0 : AIR / 2);
    }));
  });

  it('keeps them clear when they lean towards a pointer, wherever it is', () => {
    const leaning = times.flatMap((time) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => ({ time, at: { x, y }, near: 1 })));
    openings.filter(({ width }) => width > 760).forEach((opening) => ['robot', 'person'].forEach((who) => {
      expect(nearest(opening, who, leaning), `${opening.label} ${who}`).toBeGreaterThan(0);
    }));
  });

  it('moves a hand only where the words need it, and never over the symbol', () => {
    const [free, taken] = [[768, 1024], [390, 664]].map(([width, height]) => [compose(width, height), compose(width, height, OPENING[`${width}×${height}`])]);
    expect(free[1]).toEqual(free[0]);
    // On a wide screen the person's makes way for the products under it, and no more than that.
    [[1440, 900], [1920, 1080], [1280, 720]].forEach(([width, height]) => {
      const [alone, beside] = [compose(width, height), compose(width, height, OPENING[`${width}×${height}`])];
      expect(beside.robot).toEqual(alone.robot);
      expect(between(beside.person[0] - alone.person[0], 0, width * 0.02), `${width}×${height}`).toBe(true);
    });
    // Under the button of a short phone the robot goes down and its arm lies flatter; the person makes room for the names.
    expect(taken[1].robot[1]).toBeGreaterThan(taken[0].robot[1]);
    expect(taken[1].turns.robot[0][1]).toBeLessThan(taken[0].turns.robot[0][1]);
    expect(taken[1].person[0]).toBeGreaterThan(taken[0].person[0]);
    openings.forEach(({ label, layout: { heart, size, robot, person } }) => [robot, person].forEach(([x, y]) => {
      expect(Math.max(Math.abs(x - heart[0]), Math.abs(y - heart[1])) / size, label).toBeGreaterThan(0.45);
    }));
  });

  it('takes both fingers to the same place, however far they had to wait', () => {
    openings.forEach(({ label, layout }) => {
      const [robot, person] = ['robot', 'person'].map((who) => holdOf(layout, who, { time: 3 }, { meet: 1 }).at);
      expect(Math.hypot(robot[0] - person[0], robot[1] - person[1]), label).toBeLessThan(layout.mm * 3.1);
    });
  });
});

describe('«Manos a la obra»: the same blocks, three times', () => {
  const layout = (width, height) => workOf(compose(width, height));

  it('gives every block of the symbol a seat of its own in the tray and another on the panel', () => {
    expect(new Set(SEAT).size).toBe(COUNT);
    expect([Math.min(...SEAT), Math.max(...SEAT)]).toEqual([0, COUNT - 1]);
    expect(TRAY[0] * TRAY[1]).toBeLessThanOrEqual(COUNT);
    for (let seat = 0; seat < TRAY[0] * TRAY[1]; seat += 1) {
      const [[c, r], [pc, pr]] = [cellOf(seat), panelCell(seat)];
      expect(between(c, 0, TRAY[0] - 1) && between(r, 0, TRAY[1] - 1) && between(pc, 0, PANEL[0] - 1) && between(pr, 0, PANEL[1] - 1)).toBe(true);
    }
    // The ones on the left of the symbol go to the left: they cross as little as they can.
    const [first, last] = [SEAT.indexOf(0), SEAT.indexOf(COUNT - 1)];
    expect(HOMES[first][0]).toBeLessThan(HOMES[last][0]);
  });

  it('counts thirteen weeks of sixteen blocks, with the eighth where both hands meet', () => {
    const weeks = Array.from({ length: COUNT }, (_, seat) => weekOf(seat)).filter(Boolean);
    expect(weeks).toHaveLength(WEEKS * 16);
    expect(new Set(weeks.map(({ week, across, down }) => `${week} ${across} ${down}`)).size).toBe(WEEKS * 16);
    expect(DONE).toBe(8);
    // What the site promises, «de 2 a 8 semanas», against a quarter.
    const plan = layout(1440, 900).weeks;
    const places = Array.from({ length: WEEKS }, (_, week) => inWeek(plan, { week, across: 1.5, down: 1.5 })[0]);
    places.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(places[i]));
  });

  it('keeps the tray, the weeks and the panel on every screen', () => {
    SCREENS.forEach(([width, height]) => {
      const { tray, weeks, panel } = layout(width, height);
      const label = `${width}×${height}`;
      const corners = [
        ...[[0, 0], [TRAY[0] - 1, 0], [0, TRAY[1] - 1], [TRAY[0] - 1, TRAY[1] - 1]].map((seat) => onBoard(tray, seat)),
        ...[[0, 0], [PANEL[0] - 1, 0], [0, PANEL[1] - 1], [PANEL[0] - 1, PANEL[1] - 1]].map((seat) => onBoard(panel, seat, 0, PANEL)),
        ...[0, WEEKS - 1].map((week) => inWeek(weeks, { week, across: 1.5, down: 1.5 })),
      ].map((place) => seenAt(place, { width, height }));
      corners.forEach(([x, y]) => {
        expect(between(x, 0, width), `${label} x ${x.toFixed(0)}`).toBe(true);
        expect(between(y, 0, height), `${label} y ${y.toFixed(0)}`).toBe(true);
      });
    });
  });

  it('draws whole pictures on the panel and goes round them', () => {
    [0, 1, 2, 3].forEach((which) => {
      let lit = 0;
      for (let down = 0; down < PANEL[1]; down += 1) for (let across = 0; across < PANEL[0]; across += 1) lit += drawn(which, [across, down]);
      expect(lit, `drawing ${which}`).toBeGreaterThan(20);
      expect(lit, `drawing ${which}`).toBeLessThanOrEqual(MOST);
      expect(drawn(which + 4, [4, 8])).toBe(drawn(which, [4, 8]));
    });
    expect(drawn(-1, [3, 1])).toBe(drawn(3, [3, 1]));
    expect(drawn(0, [99, 99])).toBe(0);
  });

  it('lights a tenth of any screen at the most, on the panel and when it faces whoever looks', () => {
    [...SCREENS, [360, 640], [1280, 720], [2560, 1440]].forEach(([width, height]) => {
      const { cell } = layout(width, height).panel;
      expect((MOST * cell * cell) / (width * height), `${width}×${height}`).toBeLessThan(0.1001);
    });
  });

  it('presses only what is drawn, near the middle, and never the same block twice in a row', () => {
    for (let which = 0; which < 4; which += 1) {
      for (let beat = -1; beat < 12; beat += 1) {
        const [across, down] = pressAt(which, beat);
        expect(drawn(which, [across, down]), `drawing ${which}, turn ${beat}`).toBe(1);
        expect(Math.hypot(across + 0.5 - PANEL[0] / 2, down + 0.5 - PANEL[1] / 2)).toBeLessThan(4);
        if (beat > 0) expect(pressAt(which, beat)).not.toEqual(pressAt(which, beat - 1));
      }
    }
  });

  it('takes a block, carries it and lets it go in its place', () => {
    const [start, taken, high, left, end] = [0, 0.345, 0.45, 0.88, 1].map(turnAt);
    expect([start.grip, end.grip]).toEqual([0, 0]);
    expect(taken.grip).toBe(1);
    expect(taken.high).toBeLessThan(0.05);
    // It only moves sideways up in the air.
    for (let t = 0; t <= 1; t += 0.01) { const { go, high: up } = turnAt(t); if (go > 0.03 && go < 0.97) expect(up, `at ${t.toFixed(2)}`).toBeGreaterThan(0.9); }
    expect(high.high).toBeCloseTo(1);
    expect(left.go).toBe(1);
  });

  it('makes a case of a whole figure, three holes in it and three loose blocks, all of it where the robot reaches', () => {
    const chance = seeded(3);
    // On every screen, and where the words take a good part of the tray.
    const some = Object.entries(WORDS).map(([label, [one, two]]) => { const [width, height] = label.split('×').map(Number); return workOf(compose(width, height), { one, two }).reach; });
    [SEATS, SEATS.filter((place) => cellOf(place)[0] < 9), ...some].forEach((reach) => {
      const home = homeOf(reach);
      expect(reach).toContain(home);
      let last;
      for (let i = 0; i < 60; i += 1) {
        const { middle, whole, holes, pieces } = caseOf(chance, reach, home, last);
        [...whole, ...holes, ...pieces].forEach((place) => expect(reach).toContain(place));
        expect([whole.length, new Set(whole).size, new Set(pieces).size]).toEqual([9, 9, 3]);
        whole.forEach((place) => expect(apartOn(place, middle)).toBeLessThan(2));
        // One is missing in each row and in each column, so no hole is beside another.
        [0, 1].forEach((side) => expect(new Set(holes.map((place) => cellOf(place)[side])).size).toBe(3));
        holes.forEach((place) => expect(whole).toContain(place));
        // The loose ones stand alone, and nothing is under the hand that waits.
        pieces.forEach((place, k) => { expect(apartOn(place, middle)).toBeGreaterThan(3); pieces.slice(k + 1).forEach((other) => expect(apartOn(place, other)).toBeGreaterThan(2)); });
        expect([...whole, ...pieces]).not.toContain(home);
        if (last !== undefined) expect(apartOn(middle, last)).toBeGreaterThan(3);
        last = middle;
      }
    });
    expect(caseOf(chance, SEATS.slice(0, 5), SEATS[0])).toBe(null);
  });

  it('completes every figure, one block after another, and always with the same blocks', () => {
    const job = createJob();
    const seen = [];
    let [taken, before] = [null, null];
    const at = () => Array.from({ length: COUNT }, (_, block) => job.of(block));
    for (let t = 0; t < 80; t += 1 / 30) {
      const event = job.step(1 / 30);
      const now = at();
      // No place has two blocks on it, and every hole and every loose block has one under it.
      const [on, under] = [false, true].map((side) => now.map((one, block) => ({ ...one, block })).filter((one) => one.cell !== undefined && one.under === side).map(({ cell }) => cell));
      expect(new Set(on).size).toBe(on.length);
      expect(new Set([...on, ...under]).size).toBe(TRAY[0] * TRAY[1]);
      if (event === 'up') { expect(job.block).not.toBe(before); expect(SEATS).toContain(now[job.block].cell); taken = job.block; }
      if (event === 'down' || event === 'whole') { expect(job.block).toBe(taken); before = taken; expect(job.now.holes).toContain(now[taken].cell); }
      if (event && event !== 'up') seen.push(event);
      if (event === 'whole') {
        // The nine of them are lit and in their places, and nothing else is.
        const lit = now.filter((one) => one?.lit > 0).map(({ cell }) => cell).sort((a, b) => a - b);
        expect(lit).toEqual([...job.now.whole].sort((a, b) => a - b));
      }
    }
    // Whoever arrives sees the last block of the first one go in; from there on they go by whole.
    expect(seen.slice(0, 10)).toEqual(['whole', 'next', 'down', 'down', 'whole', 'next', 'down', 'down', 'whole', 'next']);
  });

  it('goes on after a change of size, or starts a case that it reaches', () => {
    const job = createJob();
    const { now } = job;
    job.keep(SEATS);
    expect(job.now).toBe(now);
    const few = SEATS.filter((place) => cellOf(place)[0] < 9);
    for (let i = 0; i < 12; i += 1) {
      job.keep(i % 2 ? SEATS : few);
      for (let t = 0; t < 17; t += 0.05) { job.step(0.05); if (!(i % 2)) [...job.now.whole, ...job.now.pieces, job.home].forEach((place) => expect(few).toContain(place)); }
    }
  });

  it('throws the blocks out hot and cools them as they go, the same way back', () => {
    for (let block = 0; block < COUNT; block += 1) {
      const [start, some, end] = [0, 0.4, 1].map((out) => thrown(block, out));
      expect(start.way.every((value) => value === 0) && start.size === 1).toBe(true);
      expect(start.lit).toBeCloseTo(1.6);
      expect(some.lit).toBeLessThan(start.lit);
      expect(end.lit).toBeLessThan(some.lit);
      expect(Math.abs(end.way[0])).toBeGreaterThanOrEqual(Math.abs(some.way[0]));
      // None of them gets to the eye.
      expect(end.way[2]).toBeLessThan(0.7);
      expect(finite([...end.way, ...end.turn, end.lit, end.size])).toBe(true);
    }
    const near = Array.from({ length: COUNT }, (_, block) => thrown(block, 1)).filter(({ size, way }) => way[2] > 0.2 && size > 1.6);
    expect(between(near.length, 3, 20)).toBe(true);
  });
});

describe('«Manos a la obra»: the hands and what is written', () => {
  const shapeOf = (who, pose, turn, size, hold) => ballsOf(who, solve(who, POSES[who][pose], { turn, size, at: [0, 0, 0], hold }), size);
  const each = (check) => Object.entries(WORDS).forEach(([label, [one, two]]) => {
    const [width, height] = label.split('×').map(Number);
    check({ label, one, two, view: { width, height }, plan: workOf(compose(width, height), { one, two }) });
  });

  it('never touch, wherever the robot goes on the tray', () => {
    each(({ label, one, view, plan }) => {
      const { tray, hand, turns, reach, takes } = plan;
      [0, 1].forEach((grip) => [0, 0.5, 1].forEach((high) => {
        const room = ballsOf('robot', solve('robot', takes(grip), { turn: turns.sort, size: hand, at: [0, 0, 0], hold: 'pinch' }), hand);
        const least = Math.min(...reach.map((seat) => apart(room, add(onBoard(tray, cellOf(seat)), liftOf(tray, high)), one, view)));
        expect(least, `${label} ${grip} ${high}`).toBeGreaterThanOrEqual(AIR - 1);
      }));
      // And it still goes nearly everywhere.
      expect(reach.length / SEATS.length, label).toBeGreaterThan(0.8);
      expect(tray.cell * TRAY[0], label).toBeGreaterThan(Math.min(view.width, view.height) * 0.4);
    });
  });

  it('take a block by two of its sides, with nothing of the hand as low as the ones around it', () => {
    each(({ label, plan }) => {
      const { tray, hand, turns, takes } = plan;
      // The block has come up to its fingers: they have it by its upper half, and the others are under it.
      const block = { at: turned(tray.spin, [0, 0, -GRIPS * tray.cell]), spin: tray.spin };
      const under = (0.5 - RISES) * tray.cell;
      const [open, shut] = [0, 1].map((grip) => solve('robot', takes(grip), { turn: turns.sort, size: hand, at: [0, 0, 0], hold: 'pinch' }));
      [open, shut].forEach((rows) => pointsOf('robot', rows, 3).forEach(({ at, name }) => {
        const [x, y, z] = inside(block, at);
        // Farther than the tray goes from any block it takes, its arm may be lower than it.
        if (Math.abs(x) < tray.cell * (TRAY[0] - 2.5) && Math.abs(y) < tray.cell * (TRAY[1] - 3.5)) expect(z, `${label} ${name}`).toBeGreaterThan(under);
        expect((tray.cell / 2 - Math.max(Math.abs(x), Math.abs(y), Math.abs(z))) / hand, `${label} ${name}`).toBeLessThan(1.5);
      }));
      const [index, thumb] = ['indexPad', 'thumbPad'].map((pad) => inside(block, tipOf('robot', shut, pad)));
      [index, thumb].forEach(([x, y]) => { expect(Math.abs(Math.abs(x) - tray.cell / 2) / hand, label).toBeLessThan(1.5); expect(Math.abs(y), label).toBeLessThan(tray.cell / 2); });
      expect(index[0] * thumb[0], label).toBeLessThan(0);
    });
  });

  it('never touch over the weeks either, while the robot goes along them', () => {
    each(({ label, two, view, plan }) => {
      const { weeks, hand, turns } = plan;
      const [robot, person] = [shapeOf('robot', 'point', turns.point, hand * 1.05), shapeOf('person', 'touch', [0.2, 0.62, 0.2], hand * 1.05)];
      for (let week = 0; week <= DONE; week += 0.5) {
        const at = fingersAt(plan, weeks.at[0] + (week - 6.5) * weeks.week, week === DONE ? 1 : 0);
        expect(apart(robot, at.robot, two, view), `${label} week ${week}`).toBeGreaterThanOrEqual(AIR - 2);
        expect(apart(person, at.person, two, view), `${label} week ${week}`).toBeGreaterThan(AIR);
      }
    });
  });

  it('keep the second reason unseen until it has gone over the note of its row', () => {
    each(({ label, two, view, plan }) => {
      if (plan.tall) return;
      const high = two[3] - two[1];
      const past = pastNote(plan, high, view.height);
      expect(past * view.height + high, label).toBeLessThan(plan.weeks.at[1] - plan.weeks.week * NOTE - 18);
      // And it is read before the light goes along the weeks.
      expect(past, label).toBeGreaterThan(0.12);
    });
  });

  it('make room for a longer text instead of running into it', () => {
    const [width, height] = [390, 664];
    const [short, long] = [150, 260].map((end) => workOf(compose(width, height), { one: [20, 60, 370, end], two: [20, 60, 370, end] }));
    expect(long.tray.at[1]).toBeGreaterThanOrEqual(short.tray.at[1]);
    expect(long.takes(1).wrist[0]).toBeLessThan(short.takes(1).wrist[0]);
    expect(long.weeks.at[1]).toBeGreaterThan(short.weeks.at[1]);
    // With nothing written, nothing moves.
    expect(workOf(compose(width, height)).reach).toEqual(SEATS);
  });

  it('come from outside the screen: nobody sees where an arm ends', () => {
    [...SCREENS, [3440, 1440]].forEach(([width, height]) => {
      const layout = compose(width, height);
      const label = `${width}×${height}`;
      const plan = workOf(layout);
      const outside = (who, balls, name) => {
        // The arm's balls are the ones after the palm's six; the last of them is where it ends.
        const [x, y, z, radius] = balls[6 + Math.floor((ARMS[who].long - 20) / 25)];
        const [sx, sy] = seenAt([x, y, z], { width, height });
        const gone = Math.max(-sx, sx - width, -sy, sy - height) - radius * 0.4;
        expect(gone, `${label} ${who} ${name}`).toBeGreaterThan(0);
      };
      const { hand, tray, turns, weeks, panel, tall } = plan;
      const solved = (who, pose, turn, size, at) => ballsOf(who, solve(who, POSES[who][pose], { turn, size, at }), size);
      plan.reach.forEach((seat) => outside('robot', ballsOf('robot', solve('robot', plan.takes(1), { turn: turns.sort, size: hand, at: add(onBoard(tray, cellOf(seat)), liftOf(tray, 1)), hold: 'pinch' }), hand), `at ${seat}`));
      const meet = fingersAt(plan, weeks.at[0] + 1.5 * weeks.week, 1);
      outside('robot', solved('robot', 'point', turns.point, hand * 1.05, meet.robot), 'at the weeks');
      outside('person', solved('person', 'touch', [0.2, 0.62, 0.2], hand * 1.05, meet.person), 'at the weeks');
      [[5, 6], [8, 9]].forEach((spot) => outside('person', solved('person', 'tap', [-0.42 - tall * 0.1, 0.2, 0.18], hand * (tall ? 1 : 1.12), onBoard(panel, spot, 0.55, PANEL)), 'at the panel'));
      outside('robot', solved('robot', 'reach', [-0.12, 0.3, 0.25], layout.mm, [...layout.robot, 0]), 'in the opening');
      outside('person', solved('person', 'reach', [0.12, 0.46, 0.3], layout.mm, [...layout.person, 0]), 'in the opening');
    });
  });
});
