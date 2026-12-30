import { NOISE, SQ } from '../../../base/noise';
import { MELTS } from './pen';

/** Everything is said in CSS pixels from the corner of its field; `uField` is where that is on the canvas, and how big the field is now. */
const PLACE = `
uniform vec2 uView;
uniform vec4 uField;
vec4 placed(vec2 at) { return vec4((uField.xy + at) / uView * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;

/**
 * The light on a colour: it goes slowly from a deeper tone to a paler one, and is brighter where a lamp is (`lamp`: where, how far it
 * gets and how strong). `at` is said from the top of something `tall`. With a grain of paper over it (`grain`).
 */
export const LIGHT = `
${SQ}
${NOISE}
float speck(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float grain(vec2 at, float seed) { return (speck(floor(at) + seed * 91.) - .5) * .05; }
vec3 light(vec2 at, float tall, float seed, float time, vec4 lamp, vec3 own, vec3 deep, vec3 pale) {
  vec2 p = at / 620. + seed * 7.;
  float slow = time * .05;
  vec2 bent = p + .34 * vec2(noise(vec3(p * 1.7, slow)), noise(vec3(p * 1.7 + 11., slow + 4.)));
  float tide = noise(vec3(bent * 1.25 + vec2(slow * .8, -slow * .5), slow * .7 + 9.));
  float low = clamp(at.y / max(tall, 1.), 0., 1.);
  vec3 c = mix(own, deep, smoothstep(-.06, .52, tide + (low - .62) * .42));
  float near = exp(-dot(at - lamp.xy, at - lamp.xy) / sq(lamp.z));
  return mix(c, pale, clamp(smoothstep(.1, .5, -tide + (.34 - low) * .3) * .62 + near * lamp.w, 0., .92));
}`;

/** The ground of a field: its colour and its light, with waves (`uWaves`: where, how far it has got and how strong) that go over it when something happens. */
const GROUND = `
uniform vec4 uField;
uniform vec3 uOwn, uDeep, uPale;
uniform vec4 uLight, uWaves[3];
uniform float uTime, uSeed;
${LIGHT}
vec3 ground(vec2 at) {
  vec3 c = light(at, uField.w, uSeed, uTime, uLight, uOwn, uDeep, uPale);
  for (int i = 0; i < 3; i++) {
    float off = (distance(at, uWaves[i].xy) - uWaves[i].z) / 46.;
    c = mix(c, uPale, uWaves[i].w * exp(-off * off * (off > 0. ? 5. : .8)));
  }
  return c + grain(at, uSeed);
}`;

/** A box with round corners, seen from its middle: under 0 inside. */
const BOX = `
float box(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
uniform float uScale, uRound;
float cover(float d) { return clamp(.5 - d * uScale, 0., 1.); }
float inField(vec2 at) { return cover(box(at - uField.zw * .5, uField.zw * .5, uRound)); }`;

/** The field itself, and the plate of each of its cards: `uPlate` is how round it is, how much is seen of it (less than nothing is paper, and not ink) and whether it is the ground. */
const PLATE = [`#version 300 es
${PLACE}
uniform vec4 uBox;
out vec2 vAt;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vAt = mix(uBox.xy - 1., uBox.xy + uBox.zw + 1., corner);
  gl_Position = placed(vAt);
}`, `#version 300 es
precision highp float;
${GROUND}
${BOX}
uniform vec4 uBox;
uniform vec3 uPlate;
in vec2 vAt;
out vec4 color;
void main() {
  float seen = inField(vAt) * cover(box(vAt - uBox.xy - uBox.zw * .5, uBox.zw * .5, uPlate.x));
  vec3 c = uPlate.z > .5 ? ground(vAt) : uPlate.y < 0. ? vec3(1., .996, .973) : vec3(.047, .067, .051);
  color = vec4(c, 1.) * seen * abs(uPlate.y);
}`];

const PIECE = [`#version 300 es
${PLACE}
layout(location = 0) in vec4 aBox;
layout(location = 1) in vec4 aShape;
layout(location = 2) in vec4 aTone;
layout(location = 3) in vec4 aCut;
layout(location = 4) in vec4 aMore;
out vec2 vFrom, vAt;
flat out vec4 vBox, vShape, vTone, vCut, vMore;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  bool gone = aBox.z <= 0. || aBox.w <= 0. || aShape.y > 7.5;
  vFrom = corner * (aBox.zw + 1.5);
  float c = cos(aShape.x), s = sin(aShape.x);
  vAt = aBox.xy + vec2(c * vFrom.x - s * vFrom.y, s * vFrom.x + c * vFrom.y);
  vBox = aBox; vShape = aShape; vTone = aTone; vCut = aCut; vMore = aMore;
  gl_Position = gone ? vec4(2., 2., 2., 1.) : placed(vAt);
}`, `#version 300 es
precision highp float;
${GROUND}
${BOX}
in vec2 vFrom, vAt;
flat in vec4 vBox, vShape, vTone, vCut, vMore;
out vec4 color;
float stroke(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, w = b - a; return length(q - w * clamp(dot(q, w) / dot(w, w), 0., 1.)); }
float triangle(vec2 p, float size, float r) {
  size -= r * 2.;
  float d = -1e5;
  for (int i = 0; i < 3; i++) { float t = 1.5707963 + 2.0943951 * float(i); d = max(d, dot(p, vec2(cos(t), sin(t))) - size * .5); }
  if (d <= 0.) return d - r;
  vec2 a = vec2(0., -size), b = vec2(size * .8660254, size * .5), c = vec2(-size * .8660254, size * .5);
  return min(stroke(p, a, b), min(stroke(p, b, c), stroke(p, c, a))) - r;
}
float arrow(vec2 p, float size, float r) {
  p /= size;
  vec2 a = vec2(-.52, -.78), b = vec2(-.52, .62), c = vec2(-.16, .3), e = vec2(.5, .24);
  float side = max(max(-(p.x - a.x), dot(p - a, normalize(vec2(1.02, -1.02)))), min(dot(p - b, normalize(vec2(.32, .36))), dot(p - c, normalize(vec2(.06, .66)))));
  float edge = min(min(stroke(p, a, b), stroke(p, b, c)), min(stroke(p, c, e), stroke(p, e, a)));
  float tail = stroke(p, vec2(-.1, .34), vec2(.1, .76)) - .1;
  return min((side < 0. ? -edge : edge) * size - r, tail * size - r);
}
void main() {
  vec2 p = vFrom, size = vBox.zw;
  float kind = vShape.y, r = vShape.z, hollow = vShape.w, d;
  if (kind < .5) d = box(p, size, min(r, min(size.x, size.y)));
  else if (kind < 1.5) d = triangle(p, size.x, r);
  else if (kind < 2.5) d = max(length(p + size) - size.x * 2., box(p, size, 0.));
  else if (kind < 3.5) {
    float open = vMore.z, middle = size.y - hollow * .5;
    vec2 q = vec2(p.x, abs(p.y));
    d = (atan(q.y, q.x) < open ? abs(length(q) - middle) : distance(q, middle * vec2(cos(open), sin(open)))) - hollow * .5;
    hollow = 0.;
  }
  else if (kind < 4.5) d = arrow(p, size.x, r);
  else if (kind < 5.5) { vec2 q = abs(p); float o = size.x * .47; d = min(min(length(q - vec2(o, 0.)), length(q - vec2(0., o))) - size.x * .53, length(q) - size.x * .6); }
  else if (kind < 6.5) { d = min(stroke(p, size.x * vec2(-.62, .06), size.x * vec2(-.18, .5)), stroke(p, size.x * vec2(-.18, .5), size.x * vec2(.62, -.44))) - hollow * .5; hollow = 0.; }
  else d = max(box(p, size, r), vMore.z - length(p + size));
  if (hollow > 0.) d = abs(d + hollow * .5) - hollow * .5;
  float seen = vTone.a * cover(d) * inField(vAt) * cover(box(vAt - vCut.xy, vCut.zw, vMore.x));
  if (seen < .002) discard;
  vec3 c = vMore.y > .001 ? mix(vTone.rgb, ground(vAt), vMore.y) : vTone.rgb;
  color = vec4(c, 1.) * seen;
}`];

/** The drops that melt into one another: what they are is the sum of how near each one is. */
const MELT = [`#version 300 es
${PLACE}
uniform vec4 uBox;
out vec2 vAt;
void main() {
  vAt = mix(uBox.xy, uBox.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = placed(vAt);
}`, `#version 300 es
precision highp float;
uniform vec4 uField;
uniform vec3 uDrops[${MELTS}];
uniform vec4 uTone;
uniform float uMany, uSoft;
${BOX}
in vec2 vAt;
out vec4 color;
void main() {
  float sum = 0.;
  for (int i = 0; i < ${MELTS}; i++) {
    if (float(i) >= uMany) break;
    if (uDrops[i].z > .01) sum += exp2(-(distance(vAt, uDrops[i].xy) - uDrops[i].z) / uSoft);
  }
  float seen = cover(-uSoft * log2(max(sum, 1e-20))) * inField(vAt) * uTone.a;
  if (seen < .002) discard;
  color = vec4(uTone.rgb, 1.) * seen;
}`];

export const FIELDS = { plate: PLATE, piece: PIECE, melt: MELT };
