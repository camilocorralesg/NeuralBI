import { HASH } from '../../../base/noise';
import { LIGHT } from '../../services/fields/shaders';

/** Everything is said in CSS pixels from the corner of the panel, and `uField` is where that is on the canvas and how big the panel is. */
const AT = `
uniform vec2 uView;
uniform vec4 uField;
vec4 placed(vec2 at) { return vec4((uField.xy + at) / uView * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const BOX = `
uniform vec4 uField;
uniform float uScale, uRound;
float box(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float cover(float d) { return clamp(.5 - d * uScale, 0., 1.); }
float inPanel(vec2 at) { return cover(box(at - uField.zw * .5, uField.zw * .5, uRound)); }`;

/**
 * A place that a way goes into or comes out of: a box (\`uBox\`) and the end of the way (\`uLane\`, another box), joined with a round
 * corner on each side (\`uMelt\`).
 */
const MOUTH = [`#version 300 es
${AT}
uniform vec4 uBox, uLane;
uniform float uMelt;
out vec2 vAt;
void main() {
  vec2 low = uBox.xy, high = uBox.xy + uBox.zw;
  if (min(uLane.z, uLane.w) > 0.) { low = min(low, uLane.xy); high = max(high, uLane.xy + uLane.zw); }
  vAt = mix(low - 2., high + 2., vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = placed(vAt);
}`, `#version 300 es
precision highp float;
${LIGHT}
${BOX}
uniform vec4 uBox, uLane, uLight;
uniform float uCorner, uMelt, uTime, uSeed, uGrain;
uniform vec3 uOwn, uDeep, uPale;
in vec2 vAt;
out vec4 color;
void main() {
  float d = box(vAt - uBox.xy - uBox.zw * .5, uBox.zw * .5, min(uCorner, min(uBox.z, uBox.w) * .5));
  if (min(uLane.z, uLane.w) > 0.) {
    float lane = box(vAt - uLane.xy - uLane.zw * .5, uLane.zw * .5, 0.);
    d = max(uMelt, min(d, lane)) - length(max(uMelt - vec2(d, lane), 0.));
  }
  float seen = cover(d) * inPanel(vAt);
  if (seen < .002) discard;
  color = vec4(light(vAt, uField.w, uSeed, uTime, uLight, uOwn, uDeep, uPale) + grain(vAt, uSeed) * uGrain, 1.) * seen;
}`];

/**
 * What goes along a way. It is a strip that follows it (\`vBand\`: how far along, how far to a side, and half of how wide it is there), with
 * round ends (\`uEnds\`). Threads of light run along it, that come and go where \`uFade\` says.
 */
const BAND = [`#version 300 es
${AT}
layout(location = 0) in vec2 aAt;
layout(location = 1) in vec3 aBand;
out vec2 vAt;
out vec3 vBand;
void main() { vAt = aAt; vBand = aBand; gl_Position = placed(aAt); }`, `#version 300 es
precision highp float;
${LIGHT}
${HASH}
uniform vec4 uField, uLight, uThreads, uFade;
uniform vec3 uOwn, uDeep, uPale;
uniform vec2 uEnds;
uniform float uTime, uSeed, uLoop, uGrain;
in vec2 vAt;
in vec3 vBand;
out vec4 color;
float box(vec2 p, vec2 size, float r) { vec2 q = abs(p) - size + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/** Threads: each one has its own place across, and goes at its own pace. \`uThreads\`: how many, how far apart their pieces are, how much they are seen and which ones they are. */
float threads(float s, float v, float half_) {
  float many = uThreads.x, a = (v / half_ * .5 + .5) * many, one = clamp(floor(a), 0., many - 1.);
  float seed = one * 8. + uThreads.w * 512.;
  float h1 = hash(seed + 1.), h2 = hash(seed + 2.), h3 = hash(seed + 3.), h4 = hash(seed + 4.);
  float px = (a - one - .5 - (h1 - .5) * .56) * 2. * half_ / many;
  float u = (s - uLoop * mix(.8, 1.5, h2)) / (uThreads.y * mix(.55, 1.4, h3)) + h4 * 17.;
  float c = fract(u), body = smoothstep(.12, .62, c) * (1. - smoothstep(.7, .78, c));
  float wide = mix(.5, 1.15, h3);
  return body * exp(-px * px / (wide * wide)) * mix(.3, 1., h2);
}
void main() {
  float s = vBand.x, v = vBand.y, half_ = max(vBand.z, .01);
  float reach = (uEnds.y - uEnds.x) * .5;
  float d = box(vec2(s - uEnds.x - reach, v), vec2(reach, half_), min(half_, max(reach, 0.)));
  float seen = clamp(.5 - d / max(length(vec2(dFdx(d), dFdy(d))), 1e-4), 0., 1.);
  if (seen < .002) discard;
  vec3 c = light(vAt, uField.w, uSeed, uTime, uLight, uOwn, uDeep, uPale);
  if (uThreads.z > 0.) c = mix(c, vec3(1., .996, .973), threads(s, v, half_) * uThreads.z * smoothstep(uFade.x, uFade.y, s) * (1. - smoothstep(uFade.z, uFade.w, s)));
  color = vec4(c + grain(vAt, uSeed) * uGrain, 1.) * seen;
}`];

export const CHANNEL = { mouth: MOUTH, band: BAND };
