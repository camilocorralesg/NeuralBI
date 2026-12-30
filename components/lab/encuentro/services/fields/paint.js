import { clamp } from '../../../base/clock';
import { buildProgram, setter } from '../../../base/program';
import { hardwareContext } from '../../../../webglContext';
import { KIND, MELTS, MOST, STRIDE } from './pen';
import { FIELDS } from './shaders';

/** The most points the picture has: past it, it is a little less sharp. */
const POINTS = 4.6e6;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** What puts the fields and their drawings on the screen, and `more` programs if it is given them. Null where there is no graphics card to do it. */
export function createPaint(host, more = {}) {
  const canvas = document.createElement('canvas');
  const gl = hardwareContext(canvas, ['webgl2'], { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true });
  if (!gl) return null;
  const inks = Object.fromEntries(Object.entries({ ...FIELDS, ...more }).map(([name, [vertex, fragment]]) => {
    const built = buildProgram(gl, vertex, fragment);
    return [name, { ready: built.ready, program: built.program, set: setter(gl, built.program) }];
  }));
  const [plain, pieces, buffer] = [gl.createVertexArray(), gl.createVertexArray(), gl.createBuffer()];
  gl.bindVertexArray(pieces);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, MOST * STRIDE * 4, gl.DYNAMIC_DRAW);
  for (let i = 0; i < STRIDE / 4; i += 1) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, i * 16);
    gl.vertexAttribDivisor(i, 1);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  host.append(canvas);

  const drops = new Float32Array(MELTS * 3);
  let view = [1, 1];
  let scale = 1;
  let now = {};
  const load = (name, values) => { gl.useProgram(inks[name].program); inks[name].set({ ...now, ...values }); };

  const paint = {
    canvas,
    gl,
    /** Paints with one of the other programs: `draw` says what with, and with nothing it is a box. */
    run(name, values, draw) { if (!draw) gl.bindVertexArray(plain); load(name, values); if (draw) draw(); else gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
    ready: () => Object.values(inks).every((one) => one.ready()),
    size(width, height) {
      scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(POINTS / Math.max(width * height, 1)));
      view = [width, height];
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    },
    clear() { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    /** Everything after this is in this field: where it is, its colours, its light and what goes over it. */
    field({ box, round, own, deep, pale, light, waves, time, seed }) {
      now = { uView: view, uScale: scale, uField: box, uRound: round, uOwn: rgb(own), uDeep: rgb(deep), uPale: rgb(pale), uLight: light, uWaves: { of: 4, list: waves }, uTime: time, uSeed: seed };
    },
    plate(box, round, { much = 1, ground = false } = {}) {
      gl.bindVertexArray(plain);
      load('plate', { uBox: box, uPlate: [round, much, ground ? 1 : 0] });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    /** The pieces of a drawing, in their order; the ones that melt are painted where the first of them is. */
    pieces(data, count) {
      let from = 0;
      const some = (to) => {
        if (to <= from) return;
        gl.bindVertexArray(pieces);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, from * STRIDE, (to - from) * STRIDE);
        load('piece', {});
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from);
      };
      for (let i = 0; i < count; i += 1) {
        if (data[i * STRIDE + 5] !== KIND.melt) continue;
        some(i);
        let many = 0;
        let edge = [1e5, 1e5, -1e5, -1e5];
        const first = i * STRIDE;
        for (; i < count && data[i * STRIDE + 5] === KIND.melt; i += 1) {
          const o = i * STRIDE;
          const [x, y, r] = [data[o], data[o + 1], data[o + 2]];
          if (r <= 0.01 || many >= MELTS) continue;
          drops.set([x, y, r], many * 3);
          many += 1;
          edge = [Math.min(edge[0], x - r), Math.min(edge[1], y - r), Math.max(edge[2], x + r), Math.max(edge[3], y + r)];
        }
        from = i;
        if (many) {
          const soft = Math.max(data[first + 18], 0.5);
          gl.bindVertexArray(plain);
          load('melt', { uBox: [edge[0] - soft * 5, edge[1] - soft * 5, edge[2] + soft * 5, edge[3] + soft * 5], uDrops: { of: 3, list: drops }, uTone: [...data.subarray(first + 8, first + 11), clamp(data[first + 11])], uMany: many, uSoft: soft });
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        i -= 1;
      }
      some(count);
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); canvas.remove(); },
  };
  return paint;
}
