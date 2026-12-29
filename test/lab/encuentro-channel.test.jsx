import { describe, expect, it } from 'vitest';
import { outline } from '../../components/lab/encuentro/integrations/channel/outline';
import { SYSTEM_TONES, VOLT } from '../../components/lab/encuentro/integrations/channel/tones';
import { shift, trail } from '../../components/lab/encuentro/integrations/channel/trail';

describe('The ways the data go', () => {
  it('go on without a jump from one part to the next, and their side is always to the right', () => {
    const way = trail([10, 20], 0).go(40).turn(15, Math.PI / 2).go(30).turn(12, -Math.PI / 2).go(9);
    let last = way.at(0);
    for (let s = 0.5; s <= way.long; s += 0.5) {
      const [x, y, nx, ny] = way.at(s);
      expect(Math.hypot(x - last[0], y - last[1])).toBeCloseTo(0.5, 1);
      expect(Math.hypot(nx, ny)).toBeCloseTo(1, 6);
      expect((x - last[0]) * nx + (y - last[1]) * ny).toBeCloseTo(0, 1);
      last = [x, y];
    }
    expect(way.straight).toEqual([40, 9]);
  });

  it('get to where they go, straight ahead, however little room there is', () => {
    [[0, 40], [0, -40], [0, 0.01], [0, 260], [0, -5]].forEach(([, off]) => [60, 200, 420].forEach((ahead) => {
      const way = shift([5, 7], [5 + ahead, 7 + off], ahead / 2, 40, 0, [8, 4]);
      const [x, y, nx, ny] = way.at(way.long);
      expect([x, y].map((v) => +v.toFixed(2))).toEqual([5 + ahead, Math.abs(off) < 0.05 ? 7 : 7 + off].map((v) => +v.toFixed(2)));
      expect([nx, ny].map((v) => Math.round(v * 1e4) / 1e4 + 0)).toEqual([0, 1]);
      expect(way.straight[0]).toBeGreaterThanOrEqual(7.9);
    }));
  });

  it('gives a way its two sides as one shape', () => {
    expect(outline(trail([0, 0]).go(10), () => 2)).toBe('M0.0 2.0L5.0 2.0L10.0 2.0L10.0 -2.0L5.0 -2.0L0.0 -2.0Z');
  });
});

describe('The colours of the systems', () => {
  const light = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [low, high] = [light(a), light(b)].sort((x, y) => x - y); return (high + 0.05) / (low + 0.05); };

  it('let the ink be read on every one of them', () => {
    [...SYSTEM_TONES, VOLT].forEach(({ own, deep, pale }) => [own, deep, pale].forEach((tone) => expect(contrast('#0a0a0a', tone), tone).toBeGreaterThan(4.5)));
  });
});
