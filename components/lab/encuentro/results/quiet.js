import { hardwareContext } from '../../../webglContext';
import { createClock } from '../../base/clock';
import { buildProgram, setter } from '../../base/program';
import { near } from '../services/fields/scenes/move';

const CORNERS = `#version 300 es
in vec2 aAt;
void main() { gl_Position = vec4(aAt, 0., 1.); }`;
/** What it begins with: how big it is, where its six cells and the place of each picture are, in pixels of the page from the top left, and how much each one is the one somebody is on. */
export const QUIET = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uDense;
uniform vec4 uCells[6], uPictures[6];
uniform float uHot[6];
out vec4 oInk;
vec2 here() { vec2 p = gl_FragCoord.xy / uDense; return vec2(p.x, uSize.y - p.y); }
`;
/** The most points it paints: over that it is painted a little smaller. */
const MOST = 3.4e6;
/** What is this near its end is there. */
export const THERE = 0.003;

/**
 * A picture over the whole of `host` that is still until somebody does something, and paints nothing meanwhile. `cells()` gives back its six cells, each
 * with the place of its picture in `[data-picture]`; `start(gl)` leaves its textures ready once `ready()` says so; and `more(state, dt)`, what the program asks
 * for besides, with `busy` while something of it still moves. With `parts` it paints only the cells that `more` says that change (`changes`, one for each),
 * and leaves the others as they are. Null without a graphics card.
 */
export function createQuiet({ host, fragment, cells, ready, start, more, parts = false }) {
  const canvas = document.createElement('canvas');
  const gl = hardwareContext(canvas, ['webgl2'], { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: parts });
  if (!gl) return null;
  const built = buildProgram(gl, CORNERS, fragment);
  let laid = '';
  const state = { width: 0, height: 0, dense: 1, at: new Float32Array(24), places: new Float32Array(24), hot: new Float32Array(6), view: { hot: -1 }, still: false };
  let [set, dead, running, asked] = [null, false, true, 0];
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' });
  host.append(canvas);

  function begin() {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const place = gl.getAttribLocation(built.program, 'aAt');
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(built.program);
    set = setter(gl, built.program);
    start(gl);
    host.dataset.ready = '';
  }

  function frame(time, dt) {
    if (dead) return;
    if (!ready() || !built.ready()) { asked = requestAnimationFrame(() => clock.nudge()); return; }
    if (!set) begin();
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dense = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST / (box.width * box.height)));
    const [wide, high] = [Math.round(box.width * dense), Math.round(box.height * dense)];
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; gl.viewport(0, 0, wide, high); }
    Object.assign(state, { width: box.width, height: box.height, left: box.left, top: box.top, dense });
    let busy = false;
    cells().forEach((cell, i) => {
      const [one, two] = [cell, cell.querySelector('[data-picture]')].map((element) => element.getBoundingClientRect());
      state.at.set([one.left - box.left, one.top - box.top, one.width, one.height], i * 4);
      state.places.set([two.left - box.left, two.top - box.top, two.width, two.height], i * 4);
      const goal = state.view.hot === i ? 1 : 0;
      state.hot[i] = near(state.hot[i], goal, state.still ? 0 : dt, 8);
      if (Math.abs(state.hot[i] - goal) < THERE) state.hot[i] = goal; else busy = true;
    });
    const { busy: also, changes, ...values } = more(state, state.still ? 0 : dt);
    set({ uSize: [box.width, box.height], uDense: dense, uCells: { of: 4, list: state.at }, uPictures: { of: 4, list: state.places }, uHot: { of: 1, list: state.hot }, ...values });
    const now = parts ? [wide, high, ...state.places].join() : '';
    if (parts && now === laid) {
      gl.enable(gl.SCISSOR_TEST);
      changes.forEach((yes, i) => {
        if (!yes) return;
        const [x, y, w, h] = state.places.subarray(i * 4, i * 4 + 4);
        gl.scissor(Math.floor(x * dense), Math.floor(high - (y + h) * dense), Math.ceil(w * dense) + 1, Math.ceil(h * dense) + 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
      gl.disable(gl.SCISSOR_TEST);
    } else gl.drawArrays(gl.TRIANGLES, 0, 3);
    laid = now;
    const goes = (busy || also) && !state.still;
    if (goes !== running) { running = goes; clock.setMoving(goes); }
  }

  const clock = createClock(canvas, frame);
  const wake = () => { if (!running && !state.still) { running = true; clock.setMoving(true); } else clock.nudge(); };
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(wake);
  watch?.observe(host);
  return {
    state,
    wake,
    setMotion({ reduced }) { state.still = reduced; running = !reduced; clock.setMoving(running); },
    show(view) { state.view = view; wake(); },
    setLanguage: wake,
    destroy() {
      dead = true;
      cancelAnimationFrame(asked);
      clock.destroy();
      watch?.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
      delete host.dataset.ready;
    },
  };
}
