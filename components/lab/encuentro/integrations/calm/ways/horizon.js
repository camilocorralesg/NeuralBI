import { clamp, lerp, smooth } from '../../../../base/clock';
import { COLOURS } from '../../../services/fields/colours';
import { HEAD, rgb, VERTEX } from './ground';

/**
 * «Horizonte». The new section comes up from under the screen as the edge of a planet: a hair of light with the four colours of the fields,
 * that opens and gets straight as it rises. The day comes behind it, from the edge inwards, and takes the colours with it.
 */
const FRAGMENT = `${HEAD}
uniform vec3 uArc, uHues[4];
uniform vec4 uDawn;
void main() {
  float d = distance(vAt, uArc.xy) - uArc.z, deep = max(-d, 0.), seen = cover(d);
  float x = clamp(vAt.x / uField.z * 4. - .5, 0., 3.);
  vec3 hue = mix(mix(uHues[0], uHues[1], smoothstep(0., 1., x)), mix(uHues[2], uHues[3], smoothstep(2., 3., x)), smoothstep(1., 2., x));
  vec3 c = uGround * max(uDawn.y, exp(-deep / uDawn.x));
  c = mix(c, uCrest, exp(-deep / (uDawn.x * .34 + 2.)) * uDawn.z * .9);
  c = mix(c, hue, exp(-sq(deep - 1.) / 5.) * uDawn.z);
  float air = (exp(-max(d, 0.) / 7.) * .5 + exp(-max(d, 0.) / uDawn.w) * .3) * uDawn.z;
  float all_ = seen + air * (1. - seen);
  color = vec4(c * seen + hue * air * (1. - seen) + grain() * all_, all_) * within();
}`;

const RISES = 2.1;
export default {
  begins: 0.72, takes: RISES, ready: 1.5,
  program: [VERTEX, FRAGMENT],
  values({ at, plan, sight }) {
    const { w } = plan;
    const k = clamp(at / RISES);
    const bend = w * lerp(0.62, 26, k ** 4) + 160 * (1 - k);
    // What the edge goes down from its middle to the sides of the screen.
    const falls = bend - Math.sqrt(Math.max(bend ** 2 - (w / 2) ** 2, 0));
    const rise = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    const top = lerp(sight[1] + 24, Math.min(sight[0], 0) - falls - 60, rise);
    return { uArc: [w / 2, top + bend, bend], uHues: { of: 3, list: COLOURS.flatMap(({ own }) => rgb(own)) }, uDawn: [34 * Math.exp(smooth(0.12, 0.86, k) * 5), smooth(0.66, 0.95, k), 1 - smooth(0.62, 0.96, k), lerp(34, 80, k)] };
  },
};
