import { clamp } from '../base/clock';
import { HASH, SQ } from '../base/noise';
import { cross, dot, sub, unit } from './hand/skeleton';
import { BLOCK_INK } from './world';

/**
 * Loose blocks: the ones the symbol is made of, once they are free. They are cubes of dark lacquer with their edges
 * rounded off; lit, they are glass with a light inside. They stand in the same light as the hands, and in the shade of
 * the hands and of each other.
 *
 * Every block is these numbers, that the page writes again in every frame:
 * - where its middle is, in CSS pixels, and how wide it is;
 * - how it is turned;
 * - how lit it is, how much it shows, how closely it is packed with others (0 to 1) and a number of its own;
 * - rolling over to show another face: how lit that one is and which one it is (`rollOf`), how far the block stands
 *   above the ones beside it, in blocks, and on which sides it has one;
 * - how much longer than wide it is, away from its face, how pale its light is, how dark its lacquer (0 to 1) and how far
 *   its own floor is from everybody's.
 */
export const NUMBERS = 20;
/** Its edges are rounded this far in from each side. Every face swells hardly at all: a reflection has to go straight over it. */
const ROUND = 0.085;
const SWELL = 0.022;
/** How many samples across the lamp sees the scene with. */
const SHADE = 1024;

const VERTEX = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec4 aPlace;
layout(location = 3) in vec4 aSpin;
layout(location = 4) in vec4 aLook;
layout(location = 5) in vec4 aMore;
layout(location = 6) in vec4 aRest;
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 own() { return vec3(aAt.xy, aAt.z - (aAt.z < 0. ? aRest.x : 0.)); }`;

const CAST = [`${VERTEX}
uniform mat3 uSun;
uniform vec4 uFold;
void main() {
  vec3 s = ((aPlace.xyz + turn(aSpin, own() * aPlace.w)) * uSun - uFold.xyz) / uFold.w;
  gl_Position = aLook.y > .3 ? vec4(s.xy, max(-s.z, -1.), 1.) : vec4(9., 9., 9., 1.);
}`, `#version 300 es
precision mediump float;
void main() {}`];

/** Where the camera sees a point. */
export const SEEN = `
uniform vec2 uView;
uniform vec4 uEye;
vec4 seenAt(vec3 p) {
  vec2 at = uEye.xy + (p.xy - uEye.xy) * uEye.z / max(uEye.z - p.z, 1.);
  return vec4(at.x / uView.x * 2. - 1., 1. - at.y / uView.y * 2., clamp(-p.z / uEye.w, -.99, .99), 1.);
}`;

/** How far everything is from the camera, before it is painted: what stands around a place is read from here. */
const DEPTH = [`${VERTEX}
${SEEN}
void main() { gl_Position = aLook.y > .3 ? seenAt(aPlace.xyz + turn(aSpin, own() * aPlace.w)) : vec4(9., 9., 9., 1.); }`, `#version 300 es
precision mediump float;
void main() {}`];

/**
 * How much of the lamp gets to a place, for whoever stands in the light of `shade`: the farther what stands in the way, the softer
 * its shade. `off` is how far from its own surface it asks, in pixels: a thing is never in its own shade by a hair. After asking,
 * `thrown` says from how far away the shade comes.
 */
export const SHADED = `
uniform highp sampler2D uShade;
uniform mat3 uSun;                                         // the lamp: across, along and towards it
uniform vec4 uFold;
float thrown = 0.;                                         // how far away the farthest of what hides the lamp is, as a share of what the lamp sees
float shadeOf(highp sampler2D from, vec3 p, vec3 n, float off) {
  vec3 s = ((p + n * off) * uSun - uFold.xyz) / uFold.w * .5 + .5;
  float edge = max(abs(s.x - .5), abs(s.y - .5));
  if (edge > .49 || s.z < 0.) return 1.;                   // beyond what the lamp sees, on any side or farther away, nothing is in the shade
  float here = 1. - s.z - .0016, spin = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float sum = 0., many = 0.;
  for (int i = 0; i < 9; i++) {
    float a = float(i) * 2.4 + spin, r = sqrt((float(i) + .5) / 9.) * .017;
    float over = here - texture(from, s.xy + vec2(cos(a), sin(a)) * r).r;
    if (over > 0.) { sum += over; many += 1.; thrown = max(thrown, over); }
  }
  if (many < .5) return 1.;
  float wide = clamp(sum / many * .2, .0011, .017), dark = 0.;
  for (int i = 0; i < 14; i++) {
    float a = float(i) * 2.4 + spin, r = sqrt((float(i) + .5) / 14.) * wide;
    dark += step(texture(from, s.xy + vec2(cos(a), sin(a)) * r).r, here);
  }
  return 1. - dark / 14. * min(many / 3., 1.) * (1. - smoothstep(.42, .49, edge));
}
float lamp(vec3 p, vec3 n, float off) { return shadeOf(uShade, p, n, off); }`;

const PAINT = [`${VERTEX}
${SEEN}
uniform mat3 uBoard;
uniform vec4 uFloor;                                       // which way it looks and how far along it is
uniform float uGhost;                                      // how much of them is seen in it; 0 while it is them that are painted
centroid out float vHigh;
centroid out vec3 vAt, vNormal, vOwn;                      // read inside the triangle: a sliver seen from its side would guess them, and glint
centroid out float vUp;
flat out vec4 vLook, vMore;
flat out vec3 vTilt;                                       // how it lies, which is never quite straight
flat out vec4 vRest;                                       // how long, how pale and how dark it is, and how wide
flat out vec3 vHeart;                                      // its middle, where its light is
${HASH}
void main() {
  vec3 on = own(), off = turn(aSpin, on);
  vec3 p = aPlace.xyz + off * aPlace.w;
  vAt = p;
  vNormal = turn(aSpin, aNormal);
  vOwn = on;
  vUp = dot(off, uBoard[2]);
  vLook = aLook;
  vMore = aMore;
  vTilt = (vec3(hash(aLook.w * 91.7), hash(aLook.w * 37.3 + 3.), hash(aLook.w * 53.9 + 7.)) - .5) * .034;
  vRest = vec4(aRest.xyz, aPlace.w);
  vHeart = aPlace.xyz;
  vHigh = dot(p, uFloor.xyz) - uFloor.w - aRest.w;
  gl_Position = aLook.y > .003 ? seenAt(uGhost > 0. ? p - 2. * vHigh * uFloor.xyz : p) : vec4(9., 9., 9., 1.);
}`, `#version 300 es
precision highp float;
uniform highp sampler2D uDeep;
uniform sampler2D uAround;
uniform mat3 uBoard, uCard;                                // the board and the soft light over it: across, along and towards it
uniform vec4 uEye, uGloss;                                 // uGloss: the middle of the board, and how far from it that light is
uniform vec4 uPool;                                        // where the lamp shines most, and how far from there
uniform vec4 uSpark;                                       // where two fingers have just touched, and how strong the light of it is
uniform float uSparks;                                     // how far that light gets
uniform vec4 uNear;                                        // half a block as a share of the picture, how bright the halos are, and the picture's width in pixels
uniform vec3 uDark, uMid, uTint, uWhite;
uniform vec3 uFrom;                                        // where they are looked at from
uniform vec2 uView, uShut;                                 // uShut: how far around a place what stands there counts, and how much
uniform float uGhost, uFade, uSunk;                        // uSunk: whether what is under the floor is hidden by it
centroid in float vHigh;
centroid in vec3 vAt, vNormal, vOwn;
centroid in float vUp;
flat in vec4 vLook, vMore;
flat in vec3 vTilt;
flat in vec4 vRest;
flat in vec3 vHeart;
out vec4 color;
${SQ}
${SHADED}
const mat3 BEHIND = mat3(1., 0., 0., 0., .6, -.8, 0., -.8, -.6);
/** How open a place is: what stands close around it shuts its light out. */
float open(vec3 p, vec3 n) {
  if (uShut.y < .01) return 1.;
  vec2 here = gl_FragCoord.xy / vec2(uNear.w, uNear.w * uView.y / uView.x);
  float spin = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.00583715, .06711056)))), wide = uShut.x * uEye.z / (uEye.z - p.z), sum = 0.;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4 + spin;
    vec2 at = here + vec2(cos(a), sin(a)) * (float(i) + .7) / 12. * wide / uView;
    float z = (1. - 2. * texture(uDeep, at).r) * uEye.w;
    vec3 to = (vec3(uEye.xy + (vec2(at.x, 1. - at.y) * uView - uEye.xy) * (uEye.z - z) / uEye.z, z) - p) / uShut.x;
    sum += max(dot(to, n) - .04, 0.) / (dot(to, to) + .03);
  }
  return max(1. - sum / 12. * uShut.y, 0.);
}
/**
 * A soft lamp as lacquer shows it: one of its long sides is a line, and from there its light goes out little by little.
 * Round an edge all of it fits in a pixel or two: there it is as soft and as weak as that, or it would be a broken line.
 */
float card(vec3 r, mat3 at, vec2 size, float line) {
  vec3 q = r * at;
  vec2 d = q.xy / max(q.z, .02);
  float turn = clamp(fwidth(d.y) - line, 0., 4.), along = 1. - smoothstep(size.x * .7, size.x, abs(d.x)), across = (d.y + size.y) / (2. * size.y);
  line += turn;
  return step(.02, q.z) * along * smoothstep(-line, line, d.y + size.y) * sq(1. - clamp(across, 0., 1.)) * size.y / (size.y + turn);
}
vec3 around(vec2 at) { return min(texture(uAround, at).rgb * uNear.z, vec3(4.)); }
void main() {
  if (max(uGhost, uSunk) > 0. && vHigh < 0.) discard;
  vec3 n = normalize(vNormal + vTilt), v = normalize(uFrom - vAt), r = reflect(-v, n), to = uSun[2];
  vec3 on = n * uBoard, way = normalize(vOwn);
  // While it rolls over, the face that is coming has its own light and the others change to it on the way.
  float code = floor(vMore.y), gone = fract(vMore.y);
  vec3 coming = code < 1. ? vec3(-1., 0., 0.) : code < 2. ? vec3(1., 0., 0.) : code < 3. ? vec3(0., -1., 0.) : vec3(0., 1., 0.);
  float lit = mix(mix(mix(vLook.x, vMore.x, gone), vLook.x, smoothstep(.5, .8, way.z)), vMore.x, smoothstep(.5, .8, dot(way, coming)));
  // Packed among others, its light does not get to its foot: it goes out through emerald.
  float down = max(.5 - vUp - max(vMore.z, 0.), 0.);
  lit *= mix(1., exp(-down * 2.6), vLook.z);

  // Between two blocks it is dark, more so the deeper it goes. What stands above its neighbours is out in the open.
  int beside = int(vMore.w + .5);
  float wall = (on.x < 0. ? float(beside & 1) : float(beside >> 1 & 1)) * abs(on.x) + (on.y < 0. ? float(beside >> 2 & 1) : float(beside >> 3 & 1)) * abs(on.y);
  float air = mix(1., exp(-down * 4.6), vLook.z * clamp(wall * 1.3, 0., 1.)) * (1. - .45 * vLook.z * smoothstep(0., .7, -vMore.z) * clamp(on.z, 0., 1.)) * open(vAt, n);
  // A long block gives no light under the ones beside it, and takes none: it would leak out between them.
  float longer = clamp(vRest.x * 2., 0., 1.), under = smoothstep(.05, .7, down), sunk = vLook.z * longer * under;
  air *= 1. - sunk;

  // The lamp is on the work: away from it the board goes into the dark.
  float pool = exp(-dot(vAt - uPool.xyz, vAt - uPool.xyz) / (uPool.w * uPool.w)), lamped = lamp(vAt, n, vRest.w * .05), sun = max(dot(n, to), 0.) * lamped * mix(.55, 1., air) * (.22 + .78 * pool), nv = clamp(dot(n, v), 0., 1.), facing = pow(1. - max(nv, .24), 5.), fresnel = .04 + .96 * facing;
  vec3 o = abs(vec3(vOwn.xy * 2., (vOwn.z * 2. + vRest.x) / (1. + vRest.x)));
  float big = max(o.x, max(o.y, o.z)), low = min(o.x, min(o.y, o.z)), mid = o.x + o.y + o.z - big - low;
  // The light of a lit one is in its middle, and is seen there from every side: it moves in the glass as the block turns.
  vec3 deep = refract(-v, n, .7), at = (vAt - vHeart) / vRest.w, past = at - deep * dot(at, deep);
  float core = mix(exp(-dot(past, past) * 5.5), exp(-(mid * mid + low * low) * 1.15), longer), rim = smoothstep(.76, .97, mid);
  // Where a rounded edge turns away it takes and gives back less and less light: an outline is never the brightest line of a block.
  float limb = 1. - rim * (1. - smoothstep(.05, .7, nv));
  fresnel *= limb;

  // Lacquer: a green that is almost black, under a clear coat. What gives it its shape is what it reflects.
  vec3 body = (uDark * .34 + uMid * .024) * (1. - .7 * vRest.z);
  vec3 c = body * (sun * 2.3 + .08 + .06 * (1. - n.y) * air) * mix(.3, 1., air);
  // What is lit beside it falls on it, and most on the side that looks that way.
  vec2 here = gl_FragCoord.xy / vec2(uNear.w, uNear.w * uView.y / uView.x);
  vec3 off = n - uBoard[2] * on.z;
  float side = length(off);
  vec3 beam = around(here + vec2(off.x, -off.y) * uNear.xy * 1.5);
  c += beam * vec3(.4, 1., 1.) * (body * 1.2 + uMid * .1) * (.4 + 2.2 * side) * mix(.4, 1., air);
  // The walls of a hole are never quite black: what is lit over the tray comes down them, less the deeper they go.
  c += uMid * vec3(.4, 1., .8) * vLook.z * side * (1. - min(wall, 1.)) * exp(-down * 1.6) * .035;

  // Glass with a light inside: whiter in the middle of a face than at its sides, and its edges carry the light out.
  // With little light it is emerald: a lime that goes dark turns brown.
  vec3 tint = mix(mix(uMid * vec3(.4, 1.5, .8), uTint, smoothstep(.2, .85, lit)), uWhite * .8, vRest.y);
  vec3 glass = mix(tint, uWhite, .18 * core * lit * lit) * (.3 + .6 * core + .3 * rim) * (.52 + .5 * max(dot(n, to), 0.) * (.45 + .55 * lamped) + .16 * nv);
  glass = (glass + uWhite * max(lit - 1., 0.) * (.15 + 2.4 * core)) * (.3 + .7 * limb) * (1. - .98 * sunk);
  c = mix(c, glass, smoothstep(0., .6, lit));

  // The clear coat: the soft lamp over the board, a long one behind it, and whatever is lit around.
  vec3 far = normalize(r + (vAt - uGloss.xyz) / uGloss.w);
  float sheen = card(far, uCard, vec2(1.1, .15), .01), strip = card(r, BEHIND, vec2(1.6, .2), .05);
  c += vec3(.42, 1., .7) * (3. * sheen * (.2 + .8 * lamped) + .05 * (1. - r.y) + .22 * strip) * fresnel * air;
  // Its edges are a little worn: they take the lamp in a wider line than the coat does, and a weaker one.
  c += pow(max(dot(n, normalize(to + v)), 0.), 36.) * smoothstep(.12, .5, side) * limb * lamped * air * vec3(.62, 1., .78) * .2 * (.25 + .75 * pool) * (1. - .6 * vRest.z);
  if (uSpark.w > .001) {
    vec3 from = uSpark.xyz - vAt;
    float close = uSparks * uSparks / (uSparks * uSparks + dot(from, from));
    from = normalize(from);
    // White only where it is strong: a weak white is grey, and a weak lime is brown.
    float gets = uSpark.w * close * close;
    c += mix(mix(uMid * vec3(.4, 1.5, .8), uTint, clamp(gets * 1.4, 0., 1.)), uWhite, clamp(gets - .6, 0., 1.)) * gets * (max(dot(n, from), 0.) * .6 + pow(max(dot(r, from), 0.), 24.) * .9);
  }
  if (uGhost > 0.) {
    // In the floor the light goes out from lime to emerald: dimmed as it is, it would turn brown.
    // What stands on the long ones is not seen from under them.
    float left = uGhost * exp(-vHigh / uFade) * (1. - longer * (1. - under));
    c *= mix(vec3(.12, .8, .62), vec3(1.), smoothstep(.1, .7, left)) * left;
  } else c += around(here + vec2(r.x - v.x, -(r.y - v.y)) * uNear.xy) * vec3(.4, 1., .75) * fresnel * 2.2 * air;
  color = vec4(c * vLook.y, 1.);
}`];

export const BLOCKS = { blockCast: CAST, blockDepth: DEPTH, blocks: PAINT };

/** A cube one unit wide with its edges rounded off, six faces of five strips each: its points, which way they look, and its triangles. */
export function cube() {
  const inner = 0.5 - ROUND;
  const steps = [0, 22.5, 45].map((angle) => inner + ROUND * Math.tan((angle * Math.PI) / 180));
  const line = [...steps.map((v) => -v).reverse(), ...steps];
  const [data, index] = [[], []];
  [0, 1, 2].forEach((axis) => [-1, 1].forEach((way) => {
    const start = data.length / 6;
    line.forEach((v) => line.forEach((u) => {
      const at = [0, 0, 0];
      at[axis] = way * 0.5;
      at[(axis + 1) % 3] = u;
      at[(axis + 2) % 3] = v;
      const core = at.map((x) => clamp(x, -inner, inner));
      const out = unit(sub(at, core));
      data.push(...core.map((x, k) => x + out[k] * ROUND), ...unit(out.map((x, k) => x + (k === axis ? 0 : (SWELL * core[k]) / inner))));
    }));
    for (let j = 0; j < 5; j += 1) {
      for (let i = 0; i < 5; i += 1) {
        const a = start + j * 6 + i;
        const [b, c, d] = [a + 1, a + 7, a + 6];
        index.push(...(way > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]));
      }
    }
  }));
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** The three ways a lamp looks at things from `to`: across, along and towards itself. */
const lampAxes = (to) => {
  const way = unit(to);
  const across = unit(cross(way, [0, 0, 1]));
  return [across, cross(way, across), way];
};

/**
 * A crowd of blocks and the light they stand in. `put` writes one down. `shade` paints what the lamp sees, blocks and hands
 * together: whatever is behind that is in the shade. `draw` paints them.
 */
export function createCrowd({ film, hands }, count) {
  const { gl, ink } = film;
  const { data: points, index } = cube();
  const data = new Float32Array(count * NUMBERS);
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  [0, 1].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); });
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [2, 3, 4, 5, 6].forEach((i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, NUMBERS * 4, (i - 2) * 16); gl.vertexAttribDivisor(i, 1); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);

  /** What the lamp sees, and how far away it is. */
  const sight = () => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    const frame = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, frame };
  };
  const seen = sight();
  let theirs = null;                                // the hands alone, for who asks for them apart

  // As the camera sees them, how far each thing is.
  const deep = gl.createTexture();
  const far = gl.createFramebuffer();
  film.onFit((width, height) => {
    gl.bindTexture(gl.TEXTURE_2D, deep);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, width, height, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    gl.bindFramebuffer(gl.FRAMEBUFFER, far);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, deep, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  });

  let light = {};
  let looks = {};
  let alone = false;
  const paint = () => {
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(shape);
    gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, count);
  };
  return {
    data,
    put(i, { at, size, spin, lit = 0, seen: shows = 1, packed = 0, luck = 0, next = lit, face = 0, gone = 0, rise = 0, beside = 0, long = 0, pale = 0, dark = 0, floor = 0 }) {
      const k = i * NUMBERS;
      data[k] = at[0]; data[k + 1] = at[1]; data[k + 2] = at[2]; data[k + 3] = size;
      data[k + 4] = spin[0]; data[k + 5] = spin[1]; data[k + 6] = spin[2]; data[k + 7] = spin[3];
      data[k + 8] = lit; data[k + 9] = shows; data[k + 10] = packed; data[k + 11] = luck;
      data[k + 12] = next; data[k + 13] = face + Math.min(gone, 0.998); data[k + 14] = rise; data[k + 15] = beside;
      data[k + 16] = long; data[k + 17] = pale; data[k + 18] = dark; data[k + 19] = floor;
    },
    /** For what else stands in this light: its lamp, the camera, and what each of them sees. */
    get stands() { return { values: { ...light, ...looks }, pictures: { uShade: seen.texture, uHandShade: (alone ? theirs : seen).texture, uDeep: deep } }; },
    /**
     * The lamp is towards `to` and looks at a ball around `at`, `reach` pixels wide. `list` are the hands that stand in it. With
     * `view` and `eye` it also measures how far everything is from the camera. `also(values)` paints whatever else is solid there,
     * once for each of the two: seen from the lamp (`uSun` and `uFold`) and from the camera (`uView` and `uEye`). With `apart` the
     * hands throw no shade on the blocks: it is kept for whoever stands in this light and asks for it.
     */
    shade({ to, at, reach, list = [], view, eye, also, apart = false }) {
      const axes = lampAxes(to);
      light = { uSun: { matrix: 3, list: axes.flat() }, uFold: [...axes.map((axis) => dot(axis, at)), reach] };
      looks = { uView: view, uEye: eye };
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      alone = apart;
      gl.bindFramebuffer(gl.FRAMEBUFFER, seen.frame);
      gl.viewport(0, 0, SHADE, SHADE);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      ink.blockCast.use(light);
      paint();
      also?.(light);
      if (apart) {
        theirs ??= sight();
        gl.bindFramebuffer(gl.FRAMEBUFFER, theirs.frame);
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      if (list.length) hands.cast(list, light);
      if (view) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, far);
        gl.viewport(0, 0, film.scene.width, film.scene.height);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        ink.blockDepth.use(looks);
        paint();
        also?.(looks);
      }
      gl.disable(gl.DEPTH_TEST);
    },
    /**
     * `board` is how what they lie on is turned; `gloss` where its shine falls, `[x, y, z]`, and `far` how far from it that soft
     * lamp is. `shut` is how much what stands around a place takes from its light. On a `floor`, `{ up, at, fade }`, they are
     * seen as on black lacquer, less the higher they are (`fade`, in pixels); `ghost` is how much.
     */
    draw({ view, eye, board, rest = board, at, gloss = at, far = 900, pool, cell, shut = 0, floor, ghost = 0, spark = [0, 0, 0, 0], sparks = 1 }) {
      const [width, height] = view;
      const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((axis) => turned(board, axis));
      const towards = unit(sub([eye[0], eye[1], eye[2]], gloss));
      // The lamp stays where it is: when the board leans, its shine goes over the faces.
      const level = turned(rest, [0, 0, 1]);
      const back = level.map((v, k) => 2 * dot(towards, level) * v - towards[k]);
      const shine = unit(back.map((v, k) => v + (gloss[k] - at[k]) / far));
      // The soft lamp is long and lies across the board at an angle.
      const [flat, tall] = [unit(cross(axes[1], shine)), unit(cross(shine, unit(cross(axes[1], shine))))];
      const [across, along] = [flat.map((v, k) => v * 0.8 - tall[k] * 0.6), flat.map((v, k) => v * 0.6 + tall[k] * 0.8)];
      const plane = floor ? [...floor.up, dot(floor.at, floor.up)] : [0, 0, 1, 0];
      const seenFrom = (from, much) => ink.blocks.use({
        ...BLOCK_INK,
        ...light,
        uFloor: plane,
        uFrom: from,
        uGhost: much,
        uFade: floor?.fade ?? 1,
        uSunk: floor?.hides ? 1 : 0,
        uShut: [cell * 1.3, much ? 0 : shut],
        uView: view,
        uEye: eye,
        uBoard: { matrix: 3, list: axes.flat() },
        uCard: { matrix: 3, list: [...across, ...along, ...shine] },
        uPool: pool,
        uSpark: spark,
        uSparks: sparks,
        uGloss: [...at, far],
        uNear: [cell / 2 / width, cell / 2 / height, film.around.share, film.scene.width],
      }, { uShade: seen.texture, uAround: film.around.texture, uDeep: deep });
      const from = eye.slice(0, 3);
      if (floor && ghost > 0.01) {
        // What is seen in the floor is what an eye under it would see.
        const high = dot(from, floor.up) - plane[3];
        seenFrom(from.map((v, k) => v - 2 * high * floor.up[k]), ghost * (floor.much ?? 0.3));
        paint();
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      seenFrom(from, 0);
      paint();
      gl.disable(gl.DEPTH_TEST);
    },
  };
}

/** A turn as four numbers: about x first, then y, then z. */
export function spinOf(x, y, z) {
  const [a, b, c, d, e, f] = [Math.cos(x / 2), Math.sin(x / 2), Math.cos(y / 2), Math.sin(y / 2), Math.cos(z / 2), Math.sin(z / 2)];
  return [b * c * e - a * d * f, a * d * e + b * c * f, a * c * f - b * d * e, a * c * e + b * d * f];
}

/** Where a turn takes a point. */
export function turned([x, y, z, w], [a, b, c]) {
  const [tx, ty, tz] = [2 * (y * c - z * b), 2 * (z * a - x * c), 2 * (x * b - y * a)];
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
}

/** Two turns in one: `first`, and then `then`. */
export function both([a, b, c, d], [x, y, z, w]) {
  return [w * a + x * d + y * c - z * b, w * b + y * d + z * a - x * c, w * c + z * d + x * b - y * a, w * d - x * a - y * b - z * c];
}

/** Between two turns, by the short way. */
export function turnTo(a, b, t) {
  const way = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const mix = a.map((v, i) => v + (b[i] * way - v) * t);
  const long = Math.hypot(...mix) || 1;
  return mix.map((v) => v / long);
}

/**
 * A block that rolls over towards `[x, y]`, one of the four sides of its board: the face behind it comes to the front. `share`
 * (0 to 1) is how far it has got. `face` says which face that is, for the light it brings.
 */
export function rollOf([x, y], share) {
  const s = Math.sin((share * Math.PI) / 4);
  return { spin: [-y * s, x * s, 0, Math.cos((share * Math.PI) / 4)], face: x > 0 ? 0 : x < 0 ? 1 : y > 0 ? 2 : 3 };
}

/**
 * Something with weight for each block: it goes to where it is wanted by a spring, goes past it and settles. `k` is how hard
 * it pulls and `c` how much holds it back. Without time (a pause, a still picture) it is already there.
 */
export function createWeights(count, k = 190, c = 15) {
  const at = new Float32Array(count);
  const pace = new Float32Array(count);
  // Where a spring is after a while is known without going there step by step: it does the same on a slow screen as on a fast one.
  const [calms, swings] = [c / 2, Math.sqrt(Math.max(k - (c * c) / 4, 1e-4))];
  let [last, cos, sin] = [-1, 1, 0];
  return {
    at,
    pace,
    go(i, goal, dt) {
      if (!dt) { at[i] = goal; pace[i] = 0; return goal; }
      if (dt !== last) { const rest = Math.exp(-calms * dt); [last, cos, sin] = [dt, rest * Math.cos(swings * dt), rest * Math.sin(swings * dt)]; }
      const off = at[i] - goal;
      const push = (pace[i] + calms * off) / swings;
      at[i] = goal + off * cos + push * sin;
      pace[i] = (push * swings - calms * off) * cos - (off * swings + calms * push) * sin;
      return at[i];
    },
  };
}
