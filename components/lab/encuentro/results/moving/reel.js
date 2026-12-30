import { easeInOut } from '../../../base/clock';
import { near } from '../../services/fields/scenes/move';
import { createQuiet, QUIET, THERE } from '../quiet';

const FOLDER = '/NeuralBI/assets/lab/encuentro/';
/** The six pictures as they are at rest, side by side: above, their tones, and below, what of them is solid. */
export const RESTS = `${FOLDER}moving.webp`;
/** Each one moving: a film with its tones above and what is solid below. It begins and ends in the picture of `RESTS`. */
export const FILMS = Array.from({ length: 6 }, (_, i) => `${FOLDER}moving-${i + 1}.mp4`);
/** How big a picture is in them, in points. */
const SIDE = 448;
/** How long it waits, with the pointer still there, before it does it again, in milliseconds. */
export const BREATH = 900;
/** Seconds: what a cell takes to be printed, and what the next one waits. */
const [PRINTS, LATE] = [1.25, 0.12];

/**
 * One ink on six cells: the picture at rest or what its film has got to, over a disc that is filled with Volt, dot by dot, from the place the pointer came in by.
 * Each cell is printed once, from a corner to the other (`uPrint`): its dots grow, and the ink is Volt until it dries.
 */
export const REEL = `${QUIET}
uniform sampler2D uPages;
uniform float uDot, uRound, uFilm[6], uFill[6], uPrint[6];
uniform vec2 uFrom[6];
const float FRONT = .55;
const vec3 INK = vec3(.039, .043, .031), DISC = vec3(.894, .906, .863), VOLT = vec3(.776, 1., .204);
// Not as far as its edge: a film mixes a little of what is on both sides of it.
float page(vec2 uv, float which, float row) { return textureLod(uPages, (vec2(which, row) + clamp(uv, .011, .989)) / vec2(6., 4.), 0.).r; }
vec2 picture(vec2 uv, float which, float film) {
  if (uv.x < .002 || uv.y < .002 || uv.x > .998 || uv.y > .998) return vec2(1., 0.);
  vec2 rest = vec2(page(uv, which, 0.), page(uv, which, 1.));
  return film <= 0. ? rest : mix(rest, vec2(page(uv, which, 2.), page(uv, which, 3.)), film);
}
float dotted(vec2 p, float every, float tone, mat2 turn) {
  vec2 g = turn * p / every * 6.28319;
  float spot = .5 + .25 * (cos(g.x) + cos(g.y));
  return tone < .015 ? 0. : clamp((tone - 1. + spot) * every * uDense * .5 + .5, 0., 1.);
}
// A colour that takes a place dot by dot from a point, as far as it goes.
float spread(vec2 p, vec2 from, float goes) { return goes <= 0. ? 0. : dotted(p, uDot * 1.7, clamp((goes - length(p - from)) / 90., 0., 1.) * 1.02, mat2(.9659, .2588, -.2588, .9659)); }
void main() {
  vec2 p = here();
  int which = -1;
  for (int i = 0; i < 6; i++) { vec2 q = p - uCells[i].xy; if (q.x >= 0. && q.y >= 0. && q.x <= uCells[i].z && q.y <= uCells[i].w) which = i; }
  if (which < 0 || uPrint[which] <= 0.) { oInk = vec4(0.); return; }
  vec4 box = uPictures[which];
  vec2 mid = box.xy + box.zw * vec2(.5, .52);
  // Four looks at the picture for each point of the screen: it is larger than the place it goes in.
  vec2 uv = (p - box.xy) / box.zw, step_ = .25 / uDense / box.zw;
  vec2 one = vec2(0.);
  for (int i = 0; i < 4; i++) one += picture(uv + step_ * vec2(i % 2 == 0 ? -1. : 1., i < 2 ? -1. : 1.), float(which), uFilm[which]) * .25;
  // How far the print has got here: the disc first, and then what is drawn on it.
  float front = (uPrint[which] * (1. + FRONT) - dot((p - box.xy) / box.zw, vec2(.36, .64))) / FRONT;
  float under = clamp(front * 1.7, 0., 1.), over = clamp(front * 1.7 - .7, 0., 1.);
  float reach = box.z * .4, disc = clamp((reach - length(p - mid)) * uDense + .5, 0., 1.);
  if (under < 1.) disc *= dotted(p, uDot * 1.7, under * 1.02, mat2(.9659, .2588, -.2588, .9659));
  float volt = spread(p, uFrom[which], uFill[which] * (length(uFrom[which] - mid) + reach + 90.));
  vec3 colour = mix(vec3(1.), mix(DISC, VOLT, volt), step(.001, disc));
  colour = mix(colour, vec3(1.), one.y);
  float there = max(disc, one.y * step(.001, under));
  // The dots: at 45 degrees, as big as the tone asks for, and with the edges of the picture kept.
  float dots = dotted(p, uDot, (1. - one.x) * over, mat2(.7071, .7071, -.7071, .7071));
  colour = mix(colour, mix(VOLT, INK, smoothstep(.45, 1., over)), there > 0. ? dots / max(there + dots * (1. - there), .001) : 1.);
  there += dots * (1. - there);
  // The cards have round corners, and what is on them too.
  vec2 far = abs(p - uCells[which].xy - uCells[which].zw * .5) - uCells[which].zw * .5 + uRound;
  there *= clamp((uRound - length(max(far, 0.))) * uDense + .5, 0., 1.);
  oInk = vec4(colour * there, there);
}`;

/** The film of a cell, that is fetched before anybody asks for it and makes no sound. */
function filmOf(address) {
  const film = document.createElement('video');
  Object.assign(film, { muted: true, playsInline: true, preload: 'auto', src: address });
  film.setAttribute('muted', '');
  film.setAttribute('playsinline', '');
  return film;
}

/**
 * Six pictures printed in one ink. The one that is `hot` moves, waits a little and does it again while somebody is on it; when they leave it goes back to how
 * it was, and nothing is painted. `from()` gives back where the pointer came in by, on the page. The cells are printed as they are seen (`view.seen`).
 * Null without a graphics card.
 */
export function createReel({ host, cells, from }) {
  const rests = new Image();
  const [film, fill, places] = [new Float32Array(6), new Float32Array(6), new Float32Array(12)];
  const films = [];
  const shown = [-1, -1, -1, -1, -1, -1];
  // How much of each cell is printed, and how long it has been waiting or being printed.
  const [print, age] = [new Float32Array(6), Array(6).fill(null)];
  let [gl, hot, timer, still] = [null, -1, 0, false];
  const quiet = createQuiet({
    host, cells, fragment: REEL,
    ready: () => rests.complete && rests.naturalWidth > 0,
    start(card) {
      gl = card;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, SIDE * 6, SIDE * 4);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RED, gl.UNSIGNED_BYTE, rests);
      FILMS.forEach((address, i) => { films[i] = filmOf(address); films[i].addEventListener('ended', () => again(i)); films[i].addEventListener('playing', () => quiet.wake()); });
      if (hot >= 0) begin(hot);
    },
    more({ width, dense, view }, dt) {
      let busy = false;
      view.seen?.forEach((late, i) => {
        if (late < 0 || print[i] >= 1) return;
        age[i] = (age[i] ?? -late * LATE) + dt;
        print[i] = still ? 1 : easeInOut(Math.min(Math.max(age[i] / PRINTS, 0), 1));
        if (print[i] < 1) busy = true;
      });
      films.forEach((one, i) => {
        // Its first picture is the one at rest: from there on what is seen is the film.
        const plays = i === hot && !still;
        if (one.readyState >= 2 && one.currentTime !== shown[i] && (plays || film[i] > 0)) { shown[i] = one.currentTime; gl.texSubImage2D(gl.TEXTURE_2D, 0, i * SIDE, SIDE * 2, gl.RED, gl.UNSIGNED_BYTE, one); }
        const goal = plays && shown[i] >= 0 ? 1 : 0;
        film[i] = near(film[i], goal, dt, goal ? 22 : 9);
        if (Math.abs(film[i] - goal) < THERE) film[i] = goal; else busy = true;
        if (!plays && !film[i] && shown[i] >= 0) { one.pause(); shown[i] = -1; }
        if (plays && !one.paused) busy = true;
        const full = i === hot ? 1 : 0;
        fill[i] = near(fill[i], full, dt, full ? 3.4 : 6);
        if (Math.abs(fill[i] - full) < THERE) fill[i] = full; else busy = true;
      });
      // The dots go by whole points of the screen: between two of them they would make bands.
      return { uPages: { unit: 0 }, uRound: Math.min(Math.max(window.innerWidth * 0.015, 16), 22), uDot: (Math.round((width < 700 ? 2.5 : 3) * dense) / dense) * Math.SQRT2, uFilm: { of: 1, list: film }, uFill: { of: 1, list: fill }, uFrom: { of: 2, list: places }, uPrint: { of: 1, list: print }, busy };
    },
  });
  if (!quiet) return null;

  /** From its beginning, unless it has not gone back to rest yet: then it goes on from where it was. */
  function begin(i) {
    const one = films[i];
    if (!one || still) return;
    if (!film[i] || one.ended) { one.currentTime = 0; shown[i] = -1; }
    // A browser that lets nothing play by itself leaves the picture as it is.
    one.play()?.catch(() => {});
  }
  function again(i) {
    clearTimeout(timer);
    timer = setTimeout(() => { if (i === hot) begin(i); }, BREATH);
  }

  rests.decoding = 'async';
  rests.src = RESTS;
  return {
    ...quiet,
    show(view) {
      if (view.hot !== hot) {
        clearTimeout(timer);
        hot = view.hot;
        if (hot >= 0) {
          const [box, [x, y]] = [host.getBoundingClientRect(), from()];
          if (!fill[hot]) places.set([x - box.left, y - box.top], hot * 2);
          begin(hot);
        }
      }
      quiet.show(view);
    },
    setMotion({ reduced, paused }) {
      still = Boolean(reduced || paused);
      if (still) films.forEach((one) => one.pause()); else if (hot >= 0) begin(hot);
      quiet.setMotion({ reduced: still });
    },
    destroy() {
      clearTimeout(timer);
      films.forEach((one) => { one.pause(); one.removeAttribute('src'); one.load(); });
      quiet.destroy();
    },
  };
}
