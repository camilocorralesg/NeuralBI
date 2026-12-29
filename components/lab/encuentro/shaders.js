import { SQ } from '../base/noise';

export const GRID = `
uniform vec4 uGrid;                                        // dots across, dots down, CSS pixels from one to the next and, as a part of them, from one row to the next
uniform vec2 uStart;                                       // where the first one's cell begins
// Where the rows are closer than the dots, every other one is half a dot aside, as in print.
float aside(int row) { return uGrid.w < .99 ? .5 * float(row & 1) : 0.; }
vec2 centre(ivec2 cell) { return uStart + vec2(float(cell.x) + .5 + aside(cell.y), (float(cell.y) + .5) * uGrid.w) * uGrid.z; }
ivec2 cellAt(vec2 p) {
  vec2 g = (p - uStart) / (uGrid.z * vec2(1., uGrid.w));
  g.x -= aside(int(floor(g.y)));
  return ivec2(clamp(g, vec2(0.), uGrid.xy - 1.));
}`;

/** How far a sample of the hand is, in the same measure as everything else (`uBehind`, as the camera sees it). */
const FAR = `
uniform highp sampler2D uLit, uBehind;
uniform vec3 uDeep;                                        // samples along a dot, pixels to a millimetre and how deep the camera sees
uniform float uWall;                                       // whether there is anything the hand can stand behind
float farOf(float near) { return clamp(.5 - (near - 64.) * 2. * uDeep.y / uDeep.z, .005, .995); }`;

/**
 * The hand under a place of the screen, from the samples it is worked out at (`uLit`), and how much of that place it covers. What
 * stands behind something there is no part of it: a thumb over a phone ends where the thumb does, although the palm goes on behind.
 * With `past` it is, if there is nothing else: the depth of the picture cuts it finer.
 */
const THERE = `${FAR}
uniform vec4 uPane;                                        // from the picture's pixels to the samples of the hand: where they begin and how big each one is
vec4 there(bool past, out float near) {
  ivec2 last = textureSize(uLit, 0) - 1;
  vec2 at = vec2(gl_FragCoord.x, -gl_FragCoord.y) * uPane.zw + uPane.xy - .5, f = fract(at);
  ivec2 i = ivec2(floor(at));
  float wall = uWall > .5 ? texelFetch(uBehind, ivec2(gl_FragCoord.xy), 0).r + .0002 : 1.;
  vec4 ahead = vec4(0.), hidden = vec4(0.);
  vec2 nears = vec2(0.);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec4 one = texelFetch(uLit, clamp(i + ivec2(x, y), ivec2(0), last), 0);
    vec4 part = vec4(one.rgb, 1.) * step(.001, one.a) * (x == 1 ? f.x : 1. - f.x) * (y == 1 ? f.y : 1. - f.y);
    if (farOf(one.a) <= wall) { ahead += part; nears.x = max(nears.x, one.a); } else { hidden += part; nears.y = max(nears.y, one.a); }
  }
  bool only = past && ahead.a < .02;
  near = only ? nears.y : nears.x;
  return only ? hidden : ahead;
}`;

/**
 * Every dot is a point of its own, so it can grow or lean towards the pointer. In print (`uGrid.w` under 1) its size is the light
 * it stands for, the ones at an edge are cut by the outline of the hand, and under the pointer each one is a porthole: it opens
 * until all of them together show the hand as it was before it was broken into dots.
 */
export const DOTS = [`#version 300 es
precision highp float;
uniform highp sampler2D uDots;
${GRID}
${FAR}
uniform vec2 uView, uAt;
uniform vec4 uRing;                                        // a ring on its way: its middle, its radius and what is left of it
uniform vec4 uLens;                                        // where the hand is seen as it is, and not in dots
uniform float uScale, uNear, uShown, uPower, uSolid;      // uSolid: how much light there is behind the hand
uniform vec3 uFaint, uWhite;
out vec4 vInk;
out float vSize;
flat out vec2 vOpen;                                       // how far it is open, and whether the outline of the hand cuts it
${SQ}
float chance(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  ivec2 cell = ivec2(gl_VertexID % int(uGrid.x), gl_VertexID / int(uGrid.x));
  vec4 ink = texelFetch(uDots, cell, 0);
  bool print = uGrid.w < .99;
  int fine = int(uDeep.x);
  ivec2 from = cell * fine + ivec2(print ? (cell.y & 1) * fine / 2 : 0, 0);
  vec2 p = centre(cell);
  float near = texelFetch(uLit, from + fine / 2, 0).a, whole = ink.a;
  if (ink.a > .01 && (uWall > .5 || ink.a < .99)) {
    // At an edge it is as near as the part of its cell that the hand covers. Over what is lit, as the part of it that is seen there.
    ivec2 size = textureSize(uBehind, 0);
    float wall = uWall > .5 ? texelFetch(uBehind, clamp(ivec2(vec2(p.x, uView.y - p.y) / uView * vec2(size)), ivec2(0), size - 1), 0).r + .0002 : 1.;
    float ahead = 0., first = 0.;
    for (int y = 0; y < fine; y++) for (int x = 0; x < fine; x++) {
      float one = texelFetch(uLit, from + ivec2(x, y), 0).a;
      near = max(near, one);
      if (one > .001 && farOf(one) <= wall) { ahead += 1.; first = max(first, one); }
    }
    if (ahead > .5 && uWall > .5) { near = first; whole = min(whole, ahead / float(fine * fine)); }
  }
  vec2 to = uAt - p;
  float seed = chance(vec2(cell)), far = length(to), g = uNear * exp(-far * far / 9000.);
  // They come on from the edges of the stage to the fingertips.
  float turn = min(p.x, uView.x - p.x) / (uView.x * .46) * .7 + seed * .22;
  float comes = smoothstep(turn, turn + .08, uShown);
  float on = (print ? step(.03, ink.a) : smoothstep(.12, .55, ink.a)) * comes;
  float faint = (1. - smoothstep(.0, .3, ink.a)) * g;
  float open = (1. - smoothstep(uLens.z * .55, uLens.z, distance(p, uLens.xy))) * uLens.w;
  // Over what is lit the outline of a hand is a clean line: the dots that it cuts are open, and leave nothing dark between them.
  if (print) open = max(open, uSolid * step(whole, .99));
  vec3 c = mix(uFaint, ink.rgb * (1. + .5 * g) + uWhite * .04 * g, on);
  float size = mix(.3, .49, smoothstep(.1, .8, ink.a));
  if (print) {
    float tone = sqrt(1. - exp(-dot(ink.rgb, vec3(.2126, .7152, .0722)) * 1.15));
    size = mix(.17, .565, smoothstep(.0, .66, tone));
    // A small dot is brighter than what it stands for, so that together they give the light of the hand and not less.
    c *= mix(1.75, 1., smoothstep(.1, .62, tone));
    size = mix(size, .63, open);
  }
  float r = uGrid.z * (on * size * (1. + .3 * g * (1. - open)) + faint * .2);
  p -= to * .22 * g * (1. - on);
  vec2 away = p - uRing.xy;
  float wave = exp(-sq((length(away) - uRing.z) / 26.)) * uRing.w;
  p += normalize(away + .01) * wave * uGrid.z * 1.6;
  r *= 1. + wave * .4;
  c += uWhite * wave * .3 * on;
  vInk = vec4(c, (on + faint * .9) * (print ? 1. : 1. - open) * uPower);
  vOpen = print ? vec2(open, step(whole, .99)) * on : vec2(0.);
  vSize = r * uScale;
  // Where there is no hand a dot is behind everything: the pointer wakes them on the black, never on a thing that stands there.
  float z = near > 0. ? (near - 64.) * 4. * uDeep.y : -uDeep.z * .985;
  gl_PointSize = vSize * 2. + 2.;
  gl_Position = vInk.a * vSize > .02 ? vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., clamp(-z / uDeep.z, -.99, .99), 1.) : vec4(9., 9., 9., 1.);
}`, `#version 300 es
precision highp float;
${THERE}
in vec4 vInk;
in float vSize;
flat in vec2 vOpen;
out vec4 color;
void main() {
  float a = vInk.a * (1. - smoothstep(vSize - .6, vSize + .6, length(gl_PointCoord - .5) * (vSize * 2. + 2.)));
  if (a < .004) discard;
  vec3 c = vInk.rgb;
  if (vOpen.x + vOpen.y > .004) {
    float near, shows = smoothstep(.0, .55, vOpen.x);
    vec4 hand = there(false, near);
    c = mix(c, hand.rgb / max(hand.a, .001), shows);
    a *= mix(1., hand.a, max(shows, vOpen.y));
  }
  color = vec4(c * a, a);
}`];

/** What the dots of a hand are printed on where there is something behind it: the hand itself, in little light. It is as solid as the things it passes in front of. */
export const UNDER = `#version 300 es
precision highp float;
${THERE}
uniform float uPower;
out vec4 color;
void main() {
  float near;
  vec4 hand = there(true, near);
  if (hand.a < .02) discard;
  color = vec4(hand.rgb * .28, hand.a) * uPower;
  gl_FragDepth = farOf(near);
}`;

/** Under the pointer the dots open and the hand is there, as it was before it was broken into them. */
export const LENS = `#version 300 es
precision highp float;
uniform highp sampler2D uLit;
uniform vec2 uPixel, uView, uBegin;
uniform vec4 uLens;
uniform vec3 uFine;                                        // samples across and down, and CSS pixels to one
uniform float uPower;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uPixel.y - gl_FragCoord.y) / uPixel * uView;
  float open = (1. - smoothstep(uLens.z * .55, uLens.z, distance(p, uLens.xy))) * uLens.w * uPower;
  if (open < .004) discard;
  vec2 at = (p - uBegin) / uFine.z - .5, f = fract(at);
  ivec2 i = ivec2(floor(at)), last = ivec2(uFine.xy) - 1;
  vec4 sum = vec4(0.);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec4 one = texelFetch(uLit, clamp(i + ivec2(x, y), ivec2(0), last), 0);
    sum += vec4(one.rgb, 1.) * step(.001, one.a) * (x == 1 ? f.x : 1. - f.x) * (y == 1 ? f.y : 1. - f.y);
  }
  color = sum * open;
}`;

/** Black, and the light the symbol burns with. */
export const BACK = `#version 300 es
precision highp float;
uniform vec2 uPixel, uView;
uniform vec4 uHeart;
uniform vec3 uGround, uTint, uWhite;
uniform float uHeat, uFlash;
out vec4 color;
void main() {
  vec2 off = vec2(gl_FragCoord.x, uPixel.y - gl_FragCoord.y) / uPixel * uView - uHeart.xy;
  float d = length(off) / uHeart.z, core = exp(-d * d * 46.);
  color = vec4(uGround + uHeat * (uTint * (core * .9 + .006 * exp(-d * d * 3.4)) + uWhite * core * core * 3.) + uFlash * (uWhite * uFlash * uFlash * .82 * exp(-d * d * 14.) + uTint * (.3 * exp(-d * d * 3.) + .035 * exp(-d * d * .7))), 1.);
}`;

const SHADE = `
uniform vec3 uDark, uMid, uTint, uWhite, uEdge, uWarm, uCoral;`;

/** The symbol, in blocks. */
export const SYMBOL = [`#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aEdges;
layout(location = 4) in vec2 aHome;
uniform vec4 uHeart;
uniform vec2 uView, uTurn;
uniform float uApart;
out vec3 vSolid;
flat out vec3 vNormal;
flat out vec4 vEdges;
out vec2 vUv;
float chance(vec2 p) { vec3 q = fract(vec3(p.xyx) * 91.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
mat2 spin(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
void main() {
  float seed = chance(aHome + 3.), go = uApart * uApart * (.5 + 1.7 * seed);
  // Every block leaves on its own, turning, and gets smaller.
  vec3 at = (aAt - vec3(aHome, 0.)) * (1. - .85 * smoothstep(.35, 1., uApart));
  at.xy = spin(go * 5. * (seed - .5)) * at.xy;
  at.yz = spin(go * 4. * (seed - .3)) * at.yz;
  at += vec3(aHome * (1. + go * 3.4), (seed - .4) * go * 1.6);
  at.xz = spin(-uTurn.x) * at.xz;
  at.yz = spin(uTurn.y) * at.yz;
  vec2 p = uHeart.xy + at.xy * uHeart.z / (1. - at.z * .42);
  vSolid = aAt;
  vNormal = aNormal;
  vEdges = aEdges;
  vUv = aUv;
  gl_Position = vec4(p.x / uView.x * 2. - 1., 1. - p.y / uView.y * 2., clamp(-at.z * .3, -.98, .98), 1.);
}`, `#version 300 es
precision highp float;
in vec3 vSolid;
flat in vec3 vNormal;
flat in vec4 vEdges;
in vec2 vUv;
uniform float uHeat, uApart, uLine, uTime;
${SHADE}
${SQ}
out vec4 color;
void main() {
  float far = length(vSolid.xy) * 2.;
  float heat = exp(-far * far * 17.) * uHeat;
  vec3 c;
  if (abs(vNormal.z) > .5) c = mix(uTint, mix(uMid, uDark, smoothstep(.45, .85, far)), smoothstep(.2, .62, far));
  else if (vNormal.y > .5) c = mix(uWarm, mix(uCoral, uMid, .3), smoothstep(.2, 1., far)) * (.7 + .5 * vUv.y);
  else if (vNormal.x < -.5) c = mix(uTint, uMid, smoothstep(.1, .7, far)) * (.55 + .6 * vUv.x);
  else if (vNormal.x > .5) c = mix(uWarm, uCoral, smoothstep(.1, .8, far)) * (.6 + .5 * vUv.x);
  else c = mix(uTint, uMid, smoothstep(.2, .9, far));
  c += uWhite * heat * 2.4;
  // A beat goes out along the pieces.
  float beat = exp(-sq((far - fract(uTime * .42) * 2.2) / .11));
  c += uTint * beat * .7 * uHeat;
  vec2 w = fwidth(vUv) * uLine;
  vec4 near = vec4(vUv, 1. - vUv);
  vec4 edge = vEdges * (1. - smoothstep(vec4(w, w) * .45, vec4(w, w) * 1.35, near));
  float line = max(max(edge.x, edge.y), max(edge.z, edge.w));
  c = mix(c, mix(uEdge * (1.15 + beat), uMid, smoothstep(.3, .8, heat)), line * .9);
  color = vec4(c * (1. + uApart * .6), 1.);
}`];

/**
 * The last pass: rays from the symbol, where nothing of it stands in the way. And the outlines of the blocks (`uSoft`): light is
 * averaged before the film bends it, so next to black a bright outline still goes up in steps. Where there is one, its light is
 * spread along it, and never across. The hands are left alone (`uDots`): their dots have to stay round. So is what is matt, and the
 * black right beside it: it has no alpha and comes already developed, so its outline is smooth, and smoothed again it gets beads.
 */
export const DEVELOP = `${GRID}
uniform highp sampler2D uDots;
uniform vec2 uView;
uniform vec4 uHeart;
uniform float uHalo, uRays, uSoft;
vec3 developed(vec4 c) { return mix(min(c.rgb, 1.), film(c.rgb), clamp(c.a, 0., 1.)); }
vec3 shown(vec2 at) { return developed(texture(uScene, at)); }
float tone(vec3 c) { return sqrt(bright(c)); }
vec3 outlined(vec2 at) {
  vec2 px = 1. / uPixel;
  vec4 A = texture(uScene, at + vec2(-px.x, px.y)), B = texture(uScene, at + px), D = texture(uScene, at - px), E = texture(uScene, at + vec2(px.x, -px.y));
  vec3 c = shown(at);
  if (min(min(A.a, B.a), min(D.a, E.a)) < .98) return c;
  float m = tone(c), a = tone(developed(A)), b = tone(developed(B)), d = tone(developed(D)), e = tone(developed(E));
  float low = min(m, min(min(a, b), min(d, e))), high = max(m, max(max(a, b), max(d, e)));
  if (high - low < max(.07, high * .18)) return c;
  if (uGrid.x > 0.) for (int i = 0; i < 4; i++) {
    ivec2 cell = cellAt(vec2(at.x, 1. - at.y) * uView + vec2(i & 1, i >> 1) * 3. - 1.5);
    if (texelFetch(uDots, cell, 0).a > .02) return c;
  }
  vec2 along = vec2(d + e - a - b, a + d - b - e);
  along = clamp(along / (min(abs(along.x), abs(along.y)) + max((a + b + d + e) * .03, .004)), -8., 8.) * px;
  vec3 close = (shown(at - along / 6.) + shown(at + along / 6.)) * .5, wide = close * .5 + (shown(at - along * .5) + shown(at + along * .5)) * .25;
  float all = tone(wide);
  return all < low || all > high ? close : wide;
}
vec3 develop(vec3 c, vec3 glow, vec2 at) {
  vec2 to = uHeart.xy - vec2(at.x, 1. - at.y) * uView;
  float far = length(to) / uHeart.z;
  if (far < 2.1 && uRays > .001) {
    vec2 go = vec2(to.x, -to.y) / uView;
    float seed = hash(gl_FragCoord.xy + uSeed);
    vec3 sum = vec3(0.);
    // Skin in full light is bright too, and it is no lamp: what is redder than it is green throws no rays.
    for (int i = 0; i < 20; i++) { vec3 one = min(texture(uScene, at + go * (float(i) + seed) / 20.).rgb, vec3(4.)); sum += max(one - 1.1, 0.) * smoothstep(.7, .95, one.g / max(one.r, .001)); }
    c += sum / 20. * uRays * (1. - smoothstep(.4, 2.1, far)) * smoothstep(.1, .5, far) * exp(-far * 1.9);
  }
  if (uSoft < .5) return film(c + glow * uHalo);
  vec4 here = texture(uScene, at);
  return 1. - (1. - (here.a < .98 ? developed(vec4(c, here.a)) : outlined(at))) * exp(-glow * uHalo);
}`;
