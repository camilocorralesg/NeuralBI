/** A number times itself. `pow(v, 2.)` says nothing of a negative `v`: some graphics cards answer with no number at all. */
export const SQ = `
float sq(float v) { return v * v; }`;

/**
 * A number from 0 to 1 for each number, by chance, and the same one on every graphics card: it only mixes whole numbers. The
 * usual way, `fract(sin(n) * 43758.)`, asks for the sine of thousands of turns. What is left of it is a few hundred
 * different answers, that stand in rows where nothing should, and on a phone it can be a handful.
 */
export const HASH = `
float hash(float n) {
  highp uint v = floatBitsToUint(n);
  v = (v ^ (v >> 16u)) * 2246822507u;
  v = (v ^ (v >> 13u)) * 3266489909u;
  return float((v ^ (v >> 16u)) >> 8u) / 16777216.;
}`;

/** Gradient noise in three directions, from about -.7 to .7: the third one is usually time. */
export const NOISE = `
vec3 corner(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx) * 2. - 1.; }
float noise(vec3 p) {
  vec3 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 o = vec2(0., 1.);
  return mix(
    mix(mix(dot(corner(i), f), dot(corner(i + o.yxx), f - o.yxx), u.x), mix(dot(corner(i + o.xyx), f - o.xyx), dot(corner(i + o.yyx), f - o.yyx), u.x), u.y),
    mix(mix(dot(corner(i + o.xxy), f - o.xxy), dot(corner(i + o.yxy), f - o.yxy), u.x), mix(dot(corner(i + o.xyy), f - o.xyy), dot(corner(i + o.yyy), f - o.yyy), u.x), u.y), u.z);
}`;
