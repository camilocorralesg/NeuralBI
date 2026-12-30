import { SCREEN } from '../../base/film';
import { buildRobot, STRIDE as HARD } from './robot';
import { CASTS, PAINTS, RESOLVE } from './shaders';
import { cross, solve, unit } from './skeleton';
import { HAND_FILE, readHand, STRIDE as SOFT } from './skin';

export const HAND_PROGRAMS = { ...CASTS, ...PAINTS, resolve: [SCREEN, RESOLVE] };

/** How many samples the light is worked out at along each dot. */
const SHADE = 768;

/**
 * The two hands, lit in the picture they are later broken into dots from. `draw` leaves in `dots` one texel to a dot:
 * the light on it and how much of it the hand covers.
 */
export function createHands(film, { onReady, fine = 4 } = {}) {
  const { gl } = film;
  const lit = film.target({ nearest: true, deep: true });
  const dots = film.target({ nearest: true });
  const shapes = {};
  const shade = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shade);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
  [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
  const cast = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, cast);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const shape = ({ data, index }, stride, sizes) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    let at = 0;
    sizes.forEach((size, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, at * 4); at += size; });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { array, count: index.length };
  };
  shapes.robot = shape(buildRobot(), HARD, [3, 3, 4]);
  let gone = false;
  fetch(HAND_FILE).then((answer) => (answer.ok ? answer.arrayBuffer() : Promise.reject(new Error(`${answer.status}`)))).then((buffer) => {
    if (gone) return;
    shapes.person = shape(readHand(buffer), SOFT, [3, 3, 4, 4, 4]);
    onReady?.();
  }).catch(() => { onReady?.(); });

  let grid = { columns: 1, rows: 1, pitch: 6, line: 1, start: [0, 0] };
  return {
    dots,
    lit,
    get ready() { return Boolean(shapes.person); },
    fit(next) {
      grid = next;
      lit.fit(grid.columns * fine, grid.rows * fine);
      dots.fit(grid.columns, grid.rows);
    },
    /**
     * `hands` is a list of `{ who, rows, size, lamp, side, haze, shadow }`: whose hand it is, its bones already solved,
     * pixels to a millimetre, the way to its lamp, where the light from behind comes from and where its arm goes dark.
     * `unit` is the millimetre that how near each one is gets written down in: all of them share it.
     */
    draw({ hands, eye, heart, lamp, glow, pulse = 1, unit: mm = hands[0]?.size || 1 }) {
      const box = [...grid.start, grid.columns * grid.pitch, grid.rows * grid.pitch * grid.line];
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      lit.aim();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      hands.forEach(({ who, rows, size, lamp: way, side, haze }) => {
        const body = shapes[who];
        if (!body) return;
        const to = unit(way);
        const across = unit(cross(to, [0, 0, 1]));
        const up = cross(to, across);
        const middle = [0, 1, 2].map((r) => rows[r * 4] * 6 + rows[r * 4 + 1] * 2 + rows[r * 4 + 2] * -72 + rows[r * 4 + 3]);
        const shared = {
          uBones: { of: 4, list: rows },
          uBox: box,
          uEye: eye,
          uSun: { matrix: 3, list: [...across, ...up, ...to] },
          uFold: [...[across, up, to].map((axis) => axis[0] * middle[0] + axis[1] * middle[1] + axis[2] * middle[2]), size * 150],
        };
        gl.bindFramebuffer(gl.FRAMEBUFFER, cast);
        gl.viewport(0, 0, SHADE, SHADE);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        film.ink[who === 'person' ? 'castPerson' : 'castRobot'].use(shared);
        gl.bindVertexArray(body.array);
        gl.drawElements(gl.TRIANGLES, body.count, gl.UNSIGNED_SHORT, 0);
        lit.aim();
        film.ink[who].use({ ...shared, uHeart: heart, uLamp: lamp, uSide: [side, 0, 0], uHaze: haze, uUnit: mm, uPulse: pulse, ...(who === 'robot' ? { uGlow: glow } : {}) }, { uShade: shade });
        gl.bindVertexArray(body.array);
        gl.drawElements(gl.TRIANGLES, body.count, gl.UNSIGNED_SHORT, 0);
      });
      gl.disable(gl.DEPTH_TEST);
      dots.aim();
      film.ink.resolve.use({ uFine: fine, uAside: grid.line < 1 ? fine / 2 : 0, uReach: grid.pitch / fine / mm, uShadow: [0.34, 0.2, 0.18] }, { uHands: lit.texture });
      film.cover();
    },
    /** The hands as another lamp sees them, `uSun` and `uFold`, into whatever is being painted on: the shade they throw. */
    cast(list, light) {
      list.forEach(({ who, rows }) => {
        const body = shapes[who];
        if (!body) return;
        film.ink[who === 'person' ? 'castPerson' : 'castRobot'].use({ ...light, uBones: { of: 4, list: rows } });
        gl.bindVertexArray(body.array);
        gl.drawElements(gl.TRIANGLES, body.count, gl.UNSIGNED_SHORT, 0);
      });
    },
    destroy() { gone = true; },
  };
}
export { solve };
