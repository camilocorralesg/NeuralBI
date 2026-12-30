import { BONES } from './skeleton';

/** From the stage to the picture the hands are lit in: `uBox` is the piece of stage it covers, its top at row 0. */
const PLACE = `
uniform vec4 uBones[${BONES * 3}];
uniform vec4 uBox;                                         // left, top, width and height, in CSS pixels
uniform vec4 uEye;                                         // where the camera looks at, how far it is and how deep it sees
uniform mat3 uSun;                                         // the way of the lamp: across, along and towards it
uniform vec4 uFold;                                        // the middle of the hand as the lamp sees it, and how much it covers
vec4 seen(vec3 p) {
  float k = uEye.z / max(uEye.z - p.z, 1.);
  vec2 at = uEye.xy + (p.xy - uEye.xy) * k;
  return vec4((at - uBox.xy) / uBox.zw * 2. - 1., clamp(-p.z / uEye.w, -.99, .99), 1.);
}
vec3 fromSun(vec3 p) { return (p * uSun - uFold.xyz) / uFold.w; }`;

const SKINNED = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aBones;
layout(location = 3) in vec4 aWeights;
layout(location = 4) in vec4 aFlesh;
${PLACE}
void carry(out vec3 p, out vec3 n) {
  vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) {
    int b = int(aBones[i]) * 3;
    r0 += uBones[b] * aWeights[i]; r1 += uBones[b + 1] * aWeights[i]; r2 += uBones[b + 2] * aWeights[i];
  }
  vec4 at = vec4(aAt, 1.);
  p = vec3(dot(r0, at), dot(r1, at), dot(r2, at));
  n = vec3(dot(r0.xyz, aNormal), dot(r1.xyz, aNormal), dot(r2.xyz, aNormal));
}`;

const RIGID = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aPart;                        // its bone, its material and where it is on its piece
${PLACE}
void carry(out vec3 p, out vec3 n) {
  int b = int(aPart.x) * 3;
  vec4 at = vec4(aAt, 1.);
  p = vec3(dot(uBones[b], at), dot(uBones[b + 1], at), dot(uBones[b + 2], at));
  n = vec3(dot(uBones[b].xyz, aNormal), dot(uBones[b + 1].xyz, aNormal), dot(uBones[b + 2].xyz, aNormal));
}
/** How much of its light a piece gives: a finger that is shut into the palm has it out. */
float shines() {
  int b = int(aPart.x) * 3;
  if (b < 6) return 1.;
  vec3 way = vec3(uBones[b].z, uBones[b + 1].z, uBones[b + 2].z), palm = vec3(uBones[0].y, uBones[1].y, uBones[2].y), out_ = vec3(uBones[0].z, uBones[1].z, uBones[2].z);
  float bent = atan(-dot(way, palm), dot(way, out_));
  return 1. - smoothstep(2.3, 2.6, bent < -1. ? bent + 6.2832 : bent);
}`;

const LIT = `
out vec3 vAt, vNormal, vRest;
out vec4 vKind;
void main() { vec3 p, n; carry(p, n); vAt = p; vNormal = n; vRest = aAt; vKind = KIND; gl_Position = seen(p); }`;
const CAST = `
void main() { vec3 p, n; carry(p, n); vec3 s = fromSun(p); gl_Position = vec4(s.xy, max(-s.z, -1.), 1.); }`;
const NOTHING = `#version 300 es
precision mediump float;
void main() {}`;

/** The hand as its lamp sees it: what is nearest to it. */
export const CASTS = { castPerson: [SKINNED + CAST, NOTHING], castRobot: [RIGID + CAST, NOTHING] };

// What falls on a piece of hand: the lamp with its shadows, the room's reflections and the light of the symbol.
const LIGHT = `#version 300 es
precision highp float;
uniform highp sampler2D uShade;
uniform mat3 uSun;
uniform vec4 uFold;
uniform vec4 uHeart;                                       // the symbol's light: where it is and how far it reaches
uniform vec3 uLamp, uSide;                                 // its colour, and which way the light from behind comes
uniform vec4 uHaze;                                        // where on the screen the arm goes into the dark: a point, a way, its length
uniform vec4 uEye;
uniform float uUnit, uPulse;
in vec3 vAt, vNormal, vRest;
in vec4 vKind;
out vec4 color;
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float shaded(vec3 n) {
  vec3 s = (vAt * uSun - uFold.xyz) / uFold.w * .5 + .5;
  // Beyond what the lamp's picture covers there is only the arm, and all its shade is its own far side.
  float own = smoothstep(-.02, .34, dot(n, uSun[2]));
  float edge = max(abs(s.x - .5), abs(s.y - .5));
  if (edge > .485) return max(own, .001);
  float here = s.z + .006 + .012 * (1. - max(dot(n, uSun[2]), 0.)), sum = 0.;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4, r = sqrt(float(i) + .5) * .0052;
    sum += step(texture(uShade, s.xy + vec2(cos(a), sin(a)) * r).r, 1. - here);
  }
  return clamp(mix(own, 1. - sum / 12., (1. - smoothstep(.4, .485, edge))), .001, 1.);
}
float softbox(vec3 r, vec3 c, vec3 u, vec2 size, float soft) {
  float d = dot(r, c);
  if (d < .02) return 0.;
  vec3 v = cross(c, u);
  vec2 q = abs(vec2(dot(r, u), dot(r, v)) / d) - size;
  return (1. - smoothstep(-soft, soft, q.x)) * (1. - smoothstep(-soft, soft, q.y));
}
/** A photographer's room: a big soft lamp over the scene, a long one behind it and a white card in front. Up is -y. */
vec3 room(vec3 r, float rough) {
  float soft = .06 + rough * .9;
  float big = softbox(r, uSun[2], normalize(cross(uSun[2], vec3(0., 0., 1.))), vec2(.62, .42), soft);
  float strip = softbox(r, normalize(vec3(uSide.x, -.55, -.5)), vec3(0., 0., 1.), vec2(1.6, .14), soft);
  float card = softbox(r, normalize(vec3(-uSide.x * .5, .35, .8)), vec3(1., 0., 0.), vec2(.7, .3), soft + .1);
  return vec3(3.1) * big / (1. + rough * .8) + vec3(2.1, 2.2, 2.3) * strip + vec3(.34, .35, .36) * card + vec3(.05, .055, .06) * (1. - r.y);
}
float ggx(float nh, float a) { a *= a; float d = nh * nh * (a - 1.) + 1.; return a / (3.1416 * d * d); }
vec4 leave(vec3 c) {
  vec2 on = uEye.xy + (vAt.xy - uEye.xy) * uEye.z / max(uEye.z - vAt.z, 1.);
  float dark = (1. - smoothstep(0., uHaze.w, dot(on - uHaze.xy, vec2(cos(uHaze.z), sin(uHaze.z)))));
  // How near it is goes along, for the shade that close things give each other. Nothing at all would be a place with no
  // hand: the far end of an arm stays just over it.
  return vec4(c * dark, max(64. + vAt.z / uUnit * .25, .02));
}`;

const SKIN = `${LIGHT}
/** A crease of the palm: a piece of a circle, from one height of the hand to another. How much of a point is in it. */
float crease(vec2 p, vec3 round, vec2 from, float thick) {
  return (1. - smoothstep(0., thick, abs(distance(p, round.xy) - round.z))) * smoothstep(from.x - 4., from.x + 4., p.x) * (1. - smoothstep(from.y - 4., from.y + 4., p.x));
}
void main() {
  vec3 n = normalize(vNormal), v = vec3(0., 0., 1.);
  float along = vKind.x, back = vKind.z, nail = smoothstep(.45, .8, vKind.w);
  vec3 q = vRest * .32;
  // Pores that the light only finds at an angle. The knuckles, the tendons and the nails are in the shape itself.
  n = normalize(n + (vec3(noise(q * 3.), noise(q * 3. + 9.), noise(q * 3. + 17.)) - .5) * .06 * (1. - nail));

  // Browner on the back, pinker in the palm; and redder where the blood is near: at every joint and at the tips.
  float joint = min(abs(along - 1.), abs(along - 2.)), tip = smoothstep(2.35, 3., along);
  float knuckle = (1. - smoothstep(.0, .3, joint)) * smoothstep(.1, .8, back) + (1. - smoothstep(.0, .34, abs(along))) * smoothstep(.4, .9, back) * .7;
  vec3 skin = mix(vec3(.62, .335, .215), vec3(.70, .39, .29), 1. - smoothstep(-.7, .1, back));
  skin = mix(skin, vec3(.64, .25, .17), clamp(knuckle * .42 + tip * .4, 0., .6));
  skin *= .95 + .1 * noise(q * .4);
  skin = mix(skin, skin * vec3(1.05, .92, .88), noise(q * .55 + 31.));
  // The three lines of a palm, and one or two under each joint of a finger.
  vec2 palm = vec2(vRest.x, -vRest.z);
  float lines = max(max(crease(palm, vec3(-43.1, 161.2, 87.2), vec2(-46., 18.), 1.2), crease(palm, vec3(63.6, -108.1, 186.9), vec2(-34., 38.), 1.1)), crease(palm, vec3(66.5, 18.5, 62.4), vec2(3., 38.), 1.4)) * (1. - smoothstep(0., .3, along));
  lines *= smoothstep(4., 16., palm.y);
  lines = max(lines, (1. - smoothstep(0., .035, min(abs(abs(along - .98) - .03), abs(along - 1.97)))) * .8 * step(.0, along));
  lines *= 1. - smoothstep(-.6, -.2, back);
  skin *= 1. - lines * vec3(.3, .42, .46);
  skin = mix(skin, vec3(.80, .52, .43), nail * .8);

  vec3 l = uSun[2];
  float open = shaded(n), ndl = dot(n, l);
  // Light goes into the skin and comes out redder a little farther on.
  vec3 wrap = vec3(.40, .18, .10);
  vec3 lit = clamp((ndl + wrap) / (1. + wrap), 0., 1.);
  lit = lit * lit * (1.6 - .6 * lit) * mix(pow(vec3(open), vec3(.55, 1.05, 1.3)), vec3(1.), .04);
  vec3 h = normalize(l + v);
  float nv = clamp(n.z, .04, 1.), fresnel = .028 + .972 * pow(1. - clamp(dot(h, v), 0., 1.), 5.);
  float gloss = mix(.4, .2, nail) + .08 * noise(q * 3.);
  float shine = ggx(max(dot(n, h), 0.), gloss * gloss) * fresnel / max(4. * max(nv, .3), .2) * max(ndl, 0.) * open;
  // What the room gives back is warm and comes from below too: no part of a hand is grey.
  vec3 c = skin * (lit * 2.7 + vec3(.15, .066, .042) * (1.15 - n.y * .8) + vec3(.13, .062, .04) * nv);
  c += vec3(1., .93, .86) * shine * 3.2;
  // What comes from behind catches the edge, and a finger lets some of it through.
  float rim = pow(1. - nv, 3.) * smoothstep(-.2, .7, dot(n, normalize(vec3(uSide.x, -.7, -.35))));
  c += vec3(1., .5, .3) * rim * .6 * (.25 + .75 * open);
  c += vec3(1., .84, .74) * room(reflect(-v, n), .42) * (.016 + .08 * pow(1. - nv, 5.)) * mix(.6, 2.2, nail) * (.04 + .96 * open);
  vec3 to = uHeart.xyz - vAt;
  float near = uHeart.w * uHeart.w / (uHeart.w * uHeart.w + dot(to, to));
  float toward = dot(n, normalize(to));
  c += uLamp * skin * near * near * (max(toward, 0.) * 5. + .5 * smoothstep(-.6, .4, toward));
  color = leave(c);
}`;

const HARD = `${LIGHT}
uniform vec3 uGlow;
void main() {
  vec3 n = normalize(vNormal), v = vec3(0., 0., 1.);
  if (n.z < 0.) n = normalize(n - vec3(0., 0., n.z * 1.02));
  float kind = vKind.y;
  vec3 l = uSun[2], h = normalize(l + v), r = reflect(-v, n);
  float open = shaded(n), ndl = max(dot(n, l), 0.), nv = clamp(n.z, .04, 1.), edge = pow(1. - nv, 5.);
  vec3 to = uHeart.xyz - vAt;
  float near = uHeart.w * uHeart.w / (uHeart.w * uHeart.w + dot(to, to)), toward = max(dot(n, normalize(to)), 0.);
  vec3 volt = uLamp * near * near;
  vec3 c;
  if (kind < 1.5) {
    // White ceramic: matt underneath and a clear coat on top, that shows the lamps of the room as they are.
    vec3 base = vec3(.80, .82, .82);
    c = base * (pow(ndl, 1.35) * open * 2.3 + .16 * nv + .07 * (1. - n.y));
    c += room(r, .1) * (.07 + .85 * edge) * (.22 + .78 * open);
    c += ggx(max(dot(n, h), 0.), .045) * .1 * ndl * open;
    c += base * volt * toward * 4.6;
  } else if (kind < 2.5) {
    vec3 base = vec3(.60, .61, .63);
    c = base * room(r, .3) * (.3 + .7 * open) * .8 + base * ndl * open * .3 + base * volt * (toward * 3. + pow(max(dot(r, normalize(to)), 0.), 8.) * 5.);
  } else if (kind < 3.5) {
    c = vec3(.028, .03, .032) * (ndl * open * 2. + .5) + room(r, .45) * (.026 + .3 * edge) * (.3 + .7 * open) + vec3(.1) * volt * toward * 3.;
  } else if (kind < 4.5) {
    // What it touches things with is soft and grey: lighter than the dark it is seen against.
    vec3 base = vec3(.23, .245, .24);
    c = base * (pow(ndl * .85 + .15, 1.3) * open * 2.4 + .16 * nv + .08 * (1. - n.y)) + room(r, .7) * (.02 + .16 * edge) * (.3 + .7 * open) + base * volt * toward * 4.;
  } else c = mix(vec3(.028, .03, .032) * (ndl * open * 2. + .5), uGlow * uPulse, vKind.w);
  color = leave(c);
}`;

export const PAINTS = {
  person: [SKINNED + LIT.replace('KIND', 'aFlesh'), SKIN],
  robot: [RIGID + LIT.replace('KIND', 'vec4(aPart.xyz, shines())'), HARD],
};

/**
 * One texel to a dot: the light of the piece of hand behind it. `a` is how much of the dot the hand covers. What stands
 * close around a point takes light away from it, more from the skin's blue than from its red.
 */
export const RESOLVE = `#version 300 es
precision highp float;
uniform highp sampler2D uHands;
uniform float uFine, uReach, uAside;                       // samples along a dot, millimetres from one sample to the next, and how many samples aside every other row is
uniform vec3 uShadow;
out vec4 color;
void main() {
  ivec2 fine = ivec2(int(uFine)), cell = ivec2(gl_FragCoord.xy), from = cell * fine + ivec2((cell.y & 1) * int(uAside), 0), last = textureSize(uHands, 0) - 1;
  vec4 sum = vec4(0.);
  float near = 0., count = 0.;
  for (int y = 0; y < fine.y; y++) for (int x = 0; x < fine.x; x++) {
    vec4 one = texelFetch(uHands, min(from + ivec2(x, y), last), 0);
    // Where a finger ends over another one the dot is as near as the finger: it takes no shade from itself.
    if (one.a > 0.) { sum.rgb += one.rgb; near = max(near, one.a); count += 1.; }
  }
  if (count < .5) { color = vec4(0.); return; }
  // What is beside a dot and nearer than it takes light from it. It looks to both sides at once: a slope or a round edge is as much
  // nearer on one side as it is farther on the other, and that is no shade. Only a hollow, or another finger, is.
  float close = 0.;
  for (int i = 0; i < 9; i++) {
    float a = float(i) * 2.399 + .4, r = (1.1 + float(i) * .86) * uFine;
    vec2 way = vec2(cos(a), sin(a)) * r, sides;
    for (int k = 0; k < 2; k++) {
      float other = texelFetch(uHands, clamp(from + fine / 2 + ivec2(round(k < 1 ? way : -way)), ivec2(0), last), 0).a;
      sides[k] = other > 0. ? (other - near) * 4. : -99.;
    }
    vec2 over = clamp((sides + min(sides.yx, 0.) * .3 - 1.2) / (r * uReach) * .75, 0., 1.) * (1. - smoothstep(16., 46., sides));
    close += over.x + over.y;
  }
  close = clamp(close / 18. * 1.7, 0., 1.);
  // Only skin has blood to redden its shade: what is white or grey keeps its colour in it.
  vec3 shade = mix(vec3(.24), uShadow, smoothstep(.05, .3, (sum.r - sum.b) / max(sum.r, .001)));
  color = vec4(sum.rgb / count * mix(vec3(1.), shade, close), count / (uFine * uFine));
}`;
