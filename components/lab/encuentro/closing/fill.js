import { SQ } from '../../base/noise';
import { blocks } from '../symbol';
import { ROWS } from '../world';

const { rows, columns, filled } = blocks(ROWS);
/** The blocks of the symbol, `[row, column]`, and how far each one is from the middle, in blocks. */
export const CELLS = filled.flatMap((row, r) => row.flatMap((there, c) => (there ? [[r, c]] : [])));
const far = ([r, c]) => Math.hypot(c - (columns - 1) / 2, r - (rows - 1) / 2);
const dice = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** The order they are put in: from the middle, where it always burns, out to its edges, and not in rings. */
export const ORDER = CELLS.map((cell, i) => [i, far(cell) + dice(i) * 2.6]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
/** How wide the symbol is for its height, and how many blocks burn before anything is written. */
export const WIDE = columns / rows;
export const EMBER = 26;
/** How many blocks there are for a `share` of what is asked: the last ones are only put when both hands touch it. */
export const countOf = (share) => Math.round(EMBER + (CELLS.length * 0.94 - EMBER) * share);

/** How thick it is, for its height: as the one of the opening. */
const DEEP = 0.17;
const index = new Map(CELLS.map(([r, c], i) => [r * 100 + c, i]));
const at = (r, c) => index.get(r * 100 + c) ?? -1;
/** For each side of a face, whether an edge is seen there: `[the one beside it, the one that would cover the wall it goes on with]`. */
const SIDES = CELLS.map(([r, c]) => {
  const goes = (dr, dc, nr, nc) => [at(r + dr, c + dc), at(r + dr + nr, c + dc + nc)];
  return {
    face: [at(r, c - 1), at(r - 1, c), at(r, c + 1), at(r + 1, c)],
    walls: [goes(0, -1, -1, 0), goes(0, 1, -1, 0), goes(0, -1, 1, 0), goes(0, 1, 1, 0), goes(-1, 0, 0, -1), goes(1, 0, 0, -1), goes(-1, 0, 0, 1), goes(1, 0, 0, 1)],
  };
});
/** The edges of block `i` in one number, a bit to each: four of its face and two to each of its four walls. `there(j)` says whether a block is in its place. */
export function edgesOf(i, there) {
  const is = (j) => j >= 0 && there(j);
  const { face, walls } = SIDES[i];
  return [...face.map((j) => !is(j)), ...walls.map(([beside, over]) => !(is(beside) && !is(over)))].reduce((sum, edge, bit) => sum + (edge ? 1 << bit : 0), 0);
}

/** A block by itself: six faces of two triangles, `[place, way it looks, place on the face]`, in the order `EDGES` reads them. */
const CUBE = [
  [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]],
  [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [0, 0, -1]],
  [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]],
  [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], [0, 1, 0]],
  [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, 0, 0]],
  [[1, -1, -1], [1, -1, 1], [1, 1, 1], [1, 1, -1], [1, 0, 0]],
].flatMap(([a, b, c, d, way]) => [[a, 0, 0], [b, 1, 0], [c, 1, 1], [a, 0, 0], [c, 1, 1], [d, 0, 1]].flatMap(([point, u, v]) => [...point.map((n) => n / 2), ...way, u, v]));

export const FILL = [`#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aHome;                        // its middle in the symbol, its number and its edges
layout(location = 4) in vec4 aWay;                         // how much of its way it has gone, where it comes from on the screen, and how lit it is
uniform vec4 uHeart;
uniform vec2 uView, uTurn;
uniform float uCell, uLift;
out vec3 vSolid;
flat out vec3 vNormal;
flat out vec4 vEdges;
flat out vec2 vLit;
out vec2 vUv;
mat2 spin(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
vec3 turned(vec3 p) { p.xz = spin(-uTurn.x) * p.xz; p.yz = spin(uTurn.y) * p.yz; return p; }
void main() {
  float left = 1. - aWay.x;
  // On its way it is a loose block, as deep as it is wide.
  vec3 own = aAt * vec3(uCell, uCell, mix(${DEEP}, uCell, smoothstep(0., .2, left))) * (1. - .12 * left);
  own.xy = spin(left * (5. + aHome.z * 4.)) * own.xy;
  own.yz = spin(left * 6.) * own.yz;
  vec3 at = turned(vec3(aHome.xy, 0.) + own), home = turned(vec3(aHome.xy, 0.));
  vec2 p = uHeart.xy + at.xy * uHeart.z / (1. - at.z * .42);
  p += (aWay.yz - uHeart.xy - home.xy * uHeart.z / (1. - home.z * .42)) * left;
  p.y -= sin(aWay.x * 3.1416) * uLift;
  vSolid = vec3(aHome.xy, 0.) + aAt * vec3(uCell, uCell, ${DEEP});
  vNormal = aNormal;
  vUv = aUv;
  vLit = vec2(aWay.w, left);
  int bits = int(aHome.w + .5), face = gl_VertexID / 6, wall = 4 + (face - 2) * 2;
  vec2 ends = vec2((bits >> wall) & 1, (bits >> (wall + 1)) & 1);
  vEdges = face < 2 ? vec4(bits & 1, (bits >> 1) & 1, (bits >> 2) & 1, (bits >> 3) & 1) : face < 4 ? vec4(ends.x, 1., ends.y, 1.) : vec4(1., ends.x, 1., ends.y);
  gl_Position = aWay.x > .001 ? vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., clamp(-(at.z + left * .8) * .3 - .0015, -.98, .98), 1.) : vec4(9., 9., 9., 1.);
}`, `#version 300 es
precision highp float;
in vec3 vSolid;
flat in vec3 vNormal;
flat in vec4 vEdges;
flat in vec2 vLit;
in vec2 vUv;
uniform float uHeat, uLine, uTime;
uniform vec3 uDark, uMid, uTint, uWhite, uEdge, uWarm, uCoral;
${SQ}
out vec4 color;
void main() {
  float far = length(vSolid.xy) * 2., heat = exp(-far * far * 17.) * uHeat;
  vec3 c;
  if (abs(vNormal.z) > .5) c = mix(uTint, mix(uMid, uDark, smoothstep(.5, 1.05, far)), smoothstep(.16, .74, far));
  else if (vNormal.y > .5) c = mix(uWarm, mix(uCoral, uMid, .3), smoothstep(.2, 1., far)) * (.7 + .5 * vUv.y);
  else if (vNormal.x < -.5) c = mix(uTint, uMid, smoothstep(.1, .7, far)) * (.55 + .6 * vUv.x);
  else if (vNormal.x > .5) c = mix(uWarm, uCoral, smoothstep(.1, .8, far)) * (.6 + .5 * vUv.x);
  else c = mix(uTint, uMid, smoothstep(.2, .9, far));
  c += uWhite * heat * 2.4;
  float beat = exp(-sq((far - fract(uTime * .42) * 2.2) / .11));
  c += uTint * beat * .7 * uHeat;
  vec2 w = fwidth(vUv) * uLine;
  vec4 near = vec4(vUv, 1. - vUv), edge = vEdges * (1. - smoothstep(vec4(w, w) * .45, vec4(w, w) * 1.35, near));
  float line = max(max(edge.x, edge.y), max(edge.z, edge.w));
  c = mix(c, mix(uEdge * (1.15 + beat), uMid, smoothstep(.3, .8, heat)), line * .9 * (1. - .85 * smoothstep(.85, 1.3, heat)));
  // It comes as a spark, and it is one again while it falls into its place.
  c = c * (.55 + vLit.x * .45) + (uTint * .5 + uWhite * .35) * max(vLit.y * .8, exp(-sq((vLit.x - .5) * 5.)) * .35);
  color = vec4(c, 1.);
}`];

/** The blocks on the graphics card: `put(i, k, from, lit, edges)` says how each one is, and `draw` paints them all. */
export function createFill(gl) {
  const cell = 1 / rows;
  const own = new Float32Array(CELLS.length * 8);
  CELLS.forEach(([r, c], i) => own.set([(c + 0.5 - columns / 2) * cell, (r + 0.5 - rows / 2) * cell, dice(i + 5), 4095, 0, 0, 0, 0], i * 8));
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(CUBE), gl.STATIC_DRAW);
  [[3, 0], [3, 3], [2, 6]].forEach(([size, from], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, 32, from * 4); });
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, own, gl.DYNAMIC_DRAW);
  [3, 4].forEach((i, k) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(i, 1); });
  gl.bindVertexArray(null);
  return {
    cell,
    put(i, k, from, lit, edges) { own[i * 8 + 3] = edges; own[i * 8 + 4] = k; own[i * 8 + 5] = from[0]; own[i * 8 + 6] = from[1]; own[i * 8 + 7] = lit; },
    draw() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, own);
      gl.bindVertexArray(shape);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, CELLS.length);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
