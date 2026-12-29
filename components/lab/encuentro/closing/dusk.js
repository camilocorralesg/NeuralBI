import { hardwareContext } from '../../../webglContext';
import { clamp, createClock } from '../../base/clock';
import { buildProgram, setter } from '../../base/program';

const CORNERS = `#version 300 es
in vec2 aAt;
void main() { gl_Position = vec4(aAt, 0., 1.); }`;
/** Seconds: what the night takes to fall. */
export const FALLS = 1.7;

/**
 * The night, printed: over the edge of the section, black dots on nothing, that get smaller the higher they are; under it, the paper with holes in it, through
 * which the night is seen. They grow from the middle of the edge outwards until there is no paper left.
 */
export const DUSK = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uDense, uEdge, uDot, uGoes, uSoft;
out vec4 oInk;
const vec3 PAPER = vec3(.9255, .9333, .902), NIGHT = vec3(0.);
void main() {
  vec2 p = gl_FragCoord.xy / uDense;
  p = vec2(p.x - uSize.x * .5, uSize.y - p.y - uEdge);
  // Over the edge, how much of it is left once it is still. It ends before the canvas does.
  float still = p.y < 0. ? clamp(1.02 + p.y / uEdge * 1.08, 0., 1.) : 1.08;
  float tone = still * clamp((uGoes - length(p * vec2(.82, 1.))) / uSoft, 0., 1.);
  vec2 g = mat2(.7071, .7071, -.7071, .7071) * p / uDot * 6.28319;
  float spot = .5 + .25 * (cos(g.x) + cos(g.y));
  float ink = tone < .012 ? 0. : clamp((tone - 1. + spot) * uDot * uDense * .5 + .5, 0., 1.);
  if (tone >= 1.05) ink = 1.;
  oInk = p.y < 0. ? vec4(NIGHT, ink) : vec4(PAPER * (1. - ink), 1. - ink);
}`;

/**
 * The night that falls over the closing. `host` begins `edge()` pixels over the section and, once it is dark, keeps only that strip (`data-done`), as it was
 * printed. `begin()` lets it fall; with `whole` it has already fallen. Nothing is painted before nor after. Null without a graphics card.
 */
export function createDusk({ host, edge, onReady }) {
  const canvas = document.createElement('canvas');
  const gl = hardwareContext(canvas, ['webgl2'], { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const built = buildProgram(gl, CORNERS, DUSK);
  let [set, dead, asked, goes, began, moving, still, told] = [null, false, 0, 0, false, false, false, false];
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%' });
  host.append(canvas);

  function start() {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const place = gl.getAttribLocation(built.program, 'aAt');
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(built.program);
    set = setter(gl, built.program);
  }

  function frame(time, dt) {
    if (dead) return;
    if (!built.ready()) { asked = requestAnimationFrame(() => clock.nudge()); return; }
    if (!set) start();
    if (began) goes = still ? 1 : Math.min(goes + dt / FALLS, 1);
    if (goes >= 1) host.dataset.done = '';
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dense = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (box.width * box.height)));
    const [wide, high] = [Math.round(box.width * dense), Math.round(box.height * dense)];
    if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; gl.viewport(0, 0, wide, high); }
    const [far, soft] = [Math.hypot(box.width * 0.41, box.height), clamp(box.width * 0.26, 170, 380)];
    set({ uSize: [box.width, box.height], uDense: dense, uEdge: edge(), uDot: box.width < 700 ? 13 : 17, uSoft: soft, uGoes: goes >= 1 ? 1e5 : goes * goes * (2 - goes) * (far + soft * 1.1) });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!told) { told = true; onReady?.(); }
    // Only when it ends: to tell the clock anything asks it for one more frame, and it would never be at rest.
    if (moving && goes >= 1) { moving = false; clock.setMoving(false); }
  }

  const clock = createClock(canvas, frame);
  clock.setMoving(false);
  const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => clock.nudge());
  watch?.observe(host);
  return {
    show() {},
    setLanguage() {},
    setMotion({ reduced, paused }) { still = Boolean(reduced || paused); clock.nudge(); },
    begin(whole) { if (began) return; began = true; if (whole) goes = 1; moving = true; clock.setMoving(true); },
    destroy() {
      dead = true;
      cancelAnimationFrame(asked);
      clock.destroy();
      watch?.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
      delete host.dataset.done;
    },
  };
}
