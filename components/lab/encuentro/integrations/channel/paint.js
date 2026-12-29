import { createPaint } from '../../services/fields/paint';
import { CHANNEL } from './shaders';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** A strip has this many points across, and at most this many along. */
const [ACROSS, ALONG] = [5, 420];
const NUMBERS = 5;
const DARK = [0, 0, 1, 0];

/** What puts the channel on the screen: the pieces are painted as in the fields, and besides there are ways and places, and whatever else `programs` has. `grain` is how much paper there is to be seen in the colours. */
export function createChannelPaint(host, programs = CHANNEL, grain = 1) {
  const paint = createPaint(host, programs);
  if (!paint) return null;
  const { gl } = paint;
  const points = new Float32Array(ACROSS * ALONG * NUMBERS);
  const faces = new Uint16Array((ACROSS - 1) * (ALONG - 1) * 6);
  for (let i = 0, n = 0; i < ALONG - 1; i += 1) for (let k = 0; k < ACROSS - 1; k += 1) { const a = i * ACROSS + k; faces.set([a, a + 1, a + ACROSS, a + 1, a + ACROSS + 1, a + ACROSS], n); n += 6; }
  const [strip, buffer, order] = [gl.createVertexArray(), gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(strip);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, points.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, NUMBERS * 4, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, NUMBERS * 4, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  const channel = {
    ...paint,
    /** A place, and the end of the way that goes into it or comes out of it. */
    mouth({ box, lane = [0, 0, 0, 0], corner, melt = 14, tone, seed }) {
      paint.run('mouth', { uBox: box, uLane: lane, uCorner: corner, uMelt: melt, uLight: DARK, uGrain: grain, uSeed: seed, uOwn: rgb(tone.own), uDeep: rgb(tone.deep), uPale: rgb(tone.pale) });
    },
    /**
     * What there is of something that goes along `way`, from `ends[0]` to `ends[1]`: `half(s)` is half of how wide it is after `s`, and
     * `fade` where its threads come and where they go.
     */
    band({ way, ends, half, tone, seed, threads = [1, 1, 0, 0], fade = [-2, -1, 1e5, 2e5], loop = 0 }) {
      const [first, last] = [Math.max(ends[0] - 2, 0), Math.min(ends[1] + 2, way.long)];
      if (last - first < 0.5) return;
      const rows = Math.min(Math.ceil((last - first) / 6) + 1, ALONG);
      let o = 0;
      for (let i = 0; i < rows; i += 1) {
        const s = first + ((last - first) * i) / (rows - 1);
        const [x, y, nx, ny] = way.at(s);
        const wide = half(s);
        for (let k = 0; k < ACROSS; k += 1) {
          const v = ((k / (ACROSS - 1)) * 2 - 1) * (wide + 2);
          points[o] = x + nx * v; points[o + 1] = y + ny * v; points[o + 2] = s; points[o + 3] = v; points[o + 4] = wide;
          o += NUMBERS;
        }
      }
      paint.run('band', {
        uEnds: ends, uThreads: threads, uFade: fade, uLoop: loop, uLight: DARK, uGrain: grain, uSeed: seed, uOwn: rgb(tone.own), uDeep: rgb(tone.deep), uPale: rgb(tone.pale),
      }, () => {
        gl.bindVertexArray(strip);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, points, 0, o);
        gl.drawElements(gl.TRIANGLES, (rows - 1) * (ACROSS - 1) * 6, gl.UNSIGNED_SHORT, 0);
      });
    },
    /** Paints once with each program where nobody sees it: some cards do not finish them until then, and the light would stop as it comes out. */
    warm(tone) {
      const [away, seed] = [[-90, -90, 1, 1], 0];
      channel.mouth({ box: away, corner: 0, tone, seed });
      channel.band({ way: { long: 1, at: () => [-90, -90, 1, 0] }, ends: [0, 1], half: () => 0.1, tone, seed });
    },
  };
  return channel;
}
