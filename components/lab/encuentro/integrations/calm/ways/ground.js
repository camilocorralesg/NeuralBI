import { NOISE, SQ } from '../../../../base/noise';

/** A box of the picture, in CSS pixels from the corner of the section. */
export const VERTEX = `#version 300 es
uniform vec2 uView;
uniform vec4 uField, uBox;
out vec2 vAt;
void main() {
  vAt = mix(uBox.xy, uBox.xy + uBox.zw, vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = vec4((uField.xy + vAt) / uView * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;

/**
 * What the program of the ground begins with. The ground (\`uGround\`) and what is lightest on it (\`uCrest\`), the black of the page where nothing
 * is painted, and a little grain, so that no light is seen in steps.
 */
export const HEAD = `#version 300 es
precision highp float;
uniform vec4 uField;
uniform float uScale, uTime;
uniform vec3 uGround, uCrest;
in vec2 vAt;
out vec4 color;
${SQ}
${NOISE}
float speck(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float grain() { return (speck(floor(vAt * uScale)) - .5) * .012; }
float cover(float d) { return clamp(.5 - d * uScale, 0., 1.); }
/** The section begins in a straight line. */
float within() { return step(0., vAt.y); }`;

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
