import { hardwareContext } from '../../webglContext';
import { buildProgram, setter } from './program';

/** One triangle that covers the whole target. `vAt` goes from 0 to 1 across it. */
export const SCREEN = `#version 300 es
out vec2 vAt;
void main() { vAt = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(vAt * 2. - 1., 0., 1.); }`;

// Half the size: five overlapping boxes. On the first step a box weighs less the brighter it is, so that one lit pixel
// does not flicker as a blot. In a scene that says with its alpha how much of what is seen is light (`uFirst` 2), only that spills over.
const SHRINK = `#version 300 es
precision highp float;
uniform sampler2D uFrom;
uniform vec2 uTexel;
uniform float uFirst;
in vec2 vAt;
out vec4 color;
vec3 at(float x, float y) { vec4 c = texture(uFrom, vAt + vec2(x, y) * uTexel); return uFirst > 1.5 ? c.rgb * min(c.a, 1.) : c.rgb; }
float calm(vec3 c) { return uFirst > .5 ? 1. / (1. + max(c.r, max(c.g, c.b))) : 1.; }
void main() {
  vec3 a = at(-2., 2.), b = at(0., 2.), c = at(2., 2.), d = at(-2., 0.), e = at(0., 0.), f = at(2., 0.), g = at(-2., -2.), h = at(0., -2.), i = at(2., -2.);
  vec3 p = (at(-1., 1.) + at(1., 1.) + at(-1., -1.) + at(1., -1.)) * .25;
  vec3 q = (a + b + d + e) * .25, r = (b + c + e + f) * .25, s = (d + e + g + h) * .25, t = (e + f + h + i) * .25;
  float wp = .5 * calm(p), wq = .125 * calm(q), wr = .125 * calm(r), ws = .125 * calm(s), wt = .125 * calm(t);
  color = vec4(min((p * wp + q * wq + r * wr + s * ws + t * wt) / (wp + wq + wr + ws + wt), vec3(400.)), 1.);
}`;

const SPREAD = `#version 300 es
precision highp float;
uniform sampler2D uFrom;
uniform vec2 uTexel;
in vec2 vAt;
out vec4 color;
vec3 at(float x, float y) { return texture(uFrom, vAt + vec2(x, y) * uTexel).rgb; }
void main() {
  color = vec4((at(0., 0.) * 4. + (at(0., 1.) + at(0., -1.) + at(1., 0.) + at(-1., 0.)) * 2. + at(1., 1.) + at(1., -1.) + at(-1., 1.) + at(-1., -1.)) / 16., 1.);
}`;

// What film does with too much light: it never clips, it bends towards white. One that is clear leaves the page behind it
// where the scene has nothing solid: what shines there is only light added to it.
const develops = (recipe, clear) => `#version 300 es
precision highp float;
uniform sampler2D uScene, uGlow;
uniform vec2 uPixel;
uniform float uScale, uSeed, uGrain, uShare;
in vec2 vAt;
out vec4 color;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 film(vec3 c) { return 1. - exp(-max(c, vec3(0.))); }
float bright(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
${recipe}
void main() {
  vec4 scene = texture(uScene, vAt);
  vec3 c = develop(scene.rgb, texture(uGlow, vAt).rgb * uShare, vAt);
  float solid = ${clear ? 'clamp(scene.a, 0., 1.)' : '1.'};
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  // The grain is the size of a CSS pixel, and the same noise hides the steps a dark gradient would show.
  vec2 cell = floor(gl_FragCoord.xy / max(uScale, 1.));
  float speck = hash(cell + uSeed) + hash(cell * 1.37 + uSeed + 19.) - 1.;
  color = vec4(c + speck * (uGrain * (.35 + .65 * smoothstep(0., .25, bright(c))) + .0045) * (.25 + .75 * solid), solid);
}`;

/** Puts a variation's shaders with the ones its site already has. Two with one name would paint a thing with the other's. */
export function join(own, more) {
  const taken = Object.keys(more).filter((name) => name in own);
  if (taken.length) throw new Error(`Two shaders have the same name: ${taken.join(', ')}`);
  return { ...own, ...more };
}

const lose = (gl) => { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; };
/** How long a context that came wrong has to say that it was taken away, and the driver to be on its feet again, in milliseconds. */
const LATE = 1000;

/**
 * A picture made the way a camera makes one. The scene is painted in light, with no ceiling; what is too bright spills
 * over what is around it; and a last pass develops it, with its grain, for the screen. Null where there is no GPU or it
 * cannot hold such a picture.
 *
 * `programs` are the scene's shaders by name, `[vertex, fragment]`, and a third item with what it writes back, if it does. `develop` is GLSL with the last word on each pixel:
 * `vec3 develop(vec3 scene, vec3 glow, vec2 at)`. `glow` says how much each size of halo weighs, from tight to wide. One
 * that is `clear` lets what is behind the canvas be seen wherever the scene has left its alpha under 1. In one with `matt` things
 * the alpha says how much of a thing shines: at 0 it is seen as bright as it is and spills nothing over what is around it.
 *
 * A context can be taken away at any moment, and most of all on a phone. The canvas says so with `webglcontextlost`, that
 * `useScene` hears on the host. One that is taken away while it comes looks like a machine without a GPU: it is null here,
 * and the host is told all the same as soon as it is known that there is one.
 */
export function createFilm(host, { programs, develop, samples = 0, depth = false, cap = 1.5, least = 0.55, most = 3.4e6, clear = false, matt = false, glow = [1, 1, 1, 1, 1] }) {
  if (host.dataset.gone !== undefined) return null;
  const canvas = document.createElement('canvas');
  const gl = hardwareContext(canvas, ['webgl2'], { alpha: clear, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  const tell = () => host.dispatchEvent(new Event('webglcontextlost'));
  if (!gl) {
    // A driver that has just failed gives nothing, as where there is no GPU. It is asked once more, and if there is one the picture is made again.
    setTimeout(() => {
      const other = host.isConnected && hardwareContext(document.createElement('canvas'), ['webgl2']);
      if (other) { lose(other); tell(); }
    }, LATE);
    return null;
  }
  /** Nothing can be painted with it. Either it was taken away, and its canvas is about to say so, or this GPU cannot hold the picture. */
  const wrong = () => {
    canvas.addEventListener('webglcontextlost', tell, { once: true });
    setTimeout(() => { canvas.removeEventListener('webglcontextlost', tell); lose(gl); }, LATE);
    return null;
  };
  if (gl.isContextLost()) return wrong();
  const full = Boolean(gl.getExtension('EXT_color_buffer_float'));
  if (!full && !gl.getExtension('EXT_color_buffer_half_float')) return wrong();
  const KINDS = { [gl.RGBA16F]: [gl.RGBA, gl.HALF_FLOAT], [gl.R11F_G11F_B10F]: [gl.RGB, gl.HALF_FLOAT], [gl.RG16F]: [gl.RG, gl.HALF_FLOAT], [gl.RGBA8]: [gl.RGBA, gl.UNSIGNED_BYTE] };
  const known = samples ? gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) : null;
  const steady = known?.length ? Math.min(samples, known[0]) : 0;

  const inksOf = (list) => Object.fromEntries(Object.entries(list).map(([name, [vertex, fragment, varyings]]) => {
    const built = buildProgram(gl, vertex, fragment, varyings);
    const places = new Map();
    const set = setter(gl, built.program);
    return [name, {
      ready: built.ready,
      /** Takes the program up with its numbers and the pictures it reads: `{ uName: texture }`, or `{ solid }` for one with depth. */
      use(values = {}, pictures = {}) {
        gl.useProgram(built.program);
        set(values);
        Object.entries(pictures).forEach(([sampler, texture], unit) => {
          if (!places.has(sampler)) places.set(sampler, gl.getUniformLocation(built.program, sampler));
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(texture.solid ? gl.TEXTURE_3D : gl.TEXTURE_2D, texture.solid || texture);
          gl.uniform1i(places.get(sampler), unit);
        });
      },
    }];
  }));
  const ink = inksOf({ ...programs, shrink: [SCREEN, SHRINK], spread: [SCREEN, SPREAD], develop: [SCREEN, develops(develop, clear)] });

  /** Somewhere to paint that is not the screen. With `many` samples its edges are smooth and `settle` flattens it. */
  function target({ kind = gl.RGBA16F, many = 0, deep = false, nearest = false } = {}) {
    const [texture, frame] = [gl.createTexture(), gl.createFramebuffer()];
    const smooth = many ? gl.createFramebuffer() : null;
    const colour = many ? gl.createRenderbuffer() : null;
    const far = deep ? gl.createRenderbuffer() : null;
    const self = {
      texture,
      width: 1,
      height: 1,
      fit(width, height) {
        [self.width, self.height] = [Math.max(1, Math.round(width)), Math.max(1, Math.round(height))];
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, kind, self.width, self.height, 0, ...KINDS[kind], null);
        const way = nearest ? gl.NEAREST : gl.LINEAR;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, way);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, way);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
        if (smooth) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, smooth);
          gl.bindRenderbuffer(gl.RENDERBUFFER, colour);
          gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, kind, self.width, self.height);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
        }
        if (far) {
          gl.bindRenderbuffer(gl.RENDERBUFFER, far);
          if (many) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.DEPTH_COMPONENT24, self.width, self.height);
          else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, self.width, self.height);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, far);
        }
        self.aim();
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      },
      aim() { gl.bindFramebuffer(gl.FRAMEBUFFER, smooth || frame); gl.viewport(0, 0, self.width, self.height); },
      settle() {
        if (!smooth) return;
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, smooth);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame);
        gl.blitFramebuffer(0, 0, self.width, self.height, 0, 0, self.width, self.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, far ? [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT] : [gl.COLOR_ATTACHMENT0]);
      },
    };
    return self;
  }

  const scene = target({ many: steady, deep: depth });
  const sum = glow.reduce((total, share) => total + share, 0);
  const halos = glow.map(() => target({ kind: full ? gl.R11F_G11F_B10F : gl.RGBA16F }));
  // What the halos from the third on add up to, so that their light can be read as the scene's.
  const around = { texture: halos[Math.min(2, glow.length - 1)].texture, share: glow[glow.length - 1] / glow.slice(2).reduce((total, share) => total + share, 0) };
  // What has no geometry of its own draws from its own numbers: this is the empty shape it draws with.
  const bare = gl.createVertexArray();
  canvas.style.opacity = '0';
  host.appendChild(canvas);

  let size = [1, 1];
  let quality = 1;
  let slow = 0;
  let count = 0;
  let live = false;
  let asked = null;         // the last picture asked for before it could be painted
  let poll = 0;
  let waiting = [];         // what goes on once the driver has some programs ready
  const fitted = [];        // what else has to know when the picture changes size

  const film = {
    gl,
    canvas,
    ink,
    scene,
    target,
    full,
    /** Calls back now and whenever the picture changes size, with its size in device pixels. */
    onFit(call) { fitted.push(call); call(scene.width, scene.height); },
    /** Fills whatever is being painted on with the program in use. */
    cover() { gl.bindVertexArray(bare); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    bare() { gl.bindVertexArray(bare); },
    get size() { return size; },
    get scale() { return scene.width / size[0]; },
    get quality() { return quality; },
    /** The light around every place in the last picture painted, `{ texture, share }`: a thing takes from it what the things beside it give off. */
    around,
    /** Whether the picture is on screen yet: an arrival starts then, and not while the GPU still reads the programs. */
    get live() { return live; },
    resize(width, height) { size = [width, height]; fit(); },
    /**
     * More shaders, for what comes later in the page. The picture goes on while the driver reads them; the promise is kept once they
     * can be used, and never if the picture is taken away before.
     */
    add(more) {
      join(ink, more);
      return new Promise((resolve) => {
        if (gl.isContextLost()) return;
        const fresh = inksOf(more);
        when(Object.values(fresh), () => { Object.assign(ink, fresh); resolve(); });
      });
    },
    /**
     * `paint(film)` leaves the scene in `film.scene`; `values` and `pictures` are for the last pass. `over(film)` paints on the
     * screen itself once that is there, in its own colours and with no light: what is flat. Without `paint` it is all there is.
     */
    draw({ paint, over, values = {}, pictures = {} }, dt = 0) {
      if (!live) { asked = { paint, over, values, pictures }; return; }
      // Half a second of slow frames, and not one long one, is a GPU that cannot keep up.
      if (dt) {
        slow += dt > 0.0215 ? 1 : 0;
        count += 1;
        if (count === 45) {
          if (slow > 24 && quality > least) { quality = Math.max(least, quality * 0.8); fit(); }
          slow = 0;
          count = 0;
        }
      }
      expose({ paint, over, values, pictures });
    },
    destroy() { cancelAnimationFrame(poll); lose(gl); canvas.remove(); },
  };

  function fit() {
    const ratio = Math.min(cap, window.devicePixelRatio || 1, Math.sqrt(most / (size[0] * size[1]))) * quality;
    canvas.width = Math.max(1, Math.round(size[0] * ratio));
    canvas.height = Math.max(1, Math.round(size[1] * ratio));
    scene.fit(canvas.width, canvas.height);
    halos.forEach((halo, i) => halo.fit(canvas.width / 2 ** (i + 1), canvas.height / 2 ** (i + 1)));
    fitted.forEach((call) => call(canvas.width, canvas.height));
  }

  function onScreen() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }

  function expose({ paint, over, values, pictures }) {
    gl.disable(gl.BLEND);
    if (!paint) {
      onScreen();
      gl.clearColor(0, 0, 0, clear ? 0 : 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      over(film);
      return;
    }
    scene.aim();
    paint(film);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(true);
    scene.settle();

    halos.forEach((halo, i) => {
      const from = i ? halos[i - 1] : scene;
      halo.aim();
      ink.shrink.use({ uTexel: [1 / from.width, 1 / from.height], uFirst: i ? 0 : matt ? 2 : 1 }, { uFrom: from.texture });
      film.cover();
    });
    // From the widest halo to the tightest, each one takes its own share and what the wider ones already add up to.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.CONSTANT_COLOR);
    for (let i = halos.length - 1; i > 0; i -= 1) {
      const share = glow[i - 1] / glow[glow.length - 1];
      halos[i - 1].aim();
      gl.blendColor(share, share, share, share);
      ink.spread.use({ uTexel: [1 / halos[i].width, 1 / halos[i].height] }, { uFrom: halos[i].texture });
      film.cover();
    }
    gl.disable(gl.BLEND);

    onScreen();
    ink.develop.use({ uPixel: [canvas.width, canvas.height], uScale: film.scale, uGrain: 0.02, uShare: glow[glow.length - 1] / sum, ...values }, { uScene: scene.texture, uGlow: halos[0].texture, ...pictures });
    film.cover();
    if (over) { onScreen(); over(film); }
  }

  /** Asks the driver in every frame whether it has finished, without holding the page. */
  function look() {
    poll = 0;
    let ready = [];
    // A program that the driver gives back broken is a picture that did not last: it is let go, and made again as any other.
    try { ready = waiting.filter(({ items }) => items.map((item) => item.ready()).every(Boolean)); } catch (error) { console.error(error); lose(gl); return; }
    waiting = waiting.filter((one) => !ready.includes(one));
    if (waiting.length) poll = requestAnimationFrame(look);
    ready.forEach(({ go }) => go());
  }
  function when(items, go) {
    waiting.push({ items, go });
    if (!poll) poll = requestAnimationFrame(look);
  }
  when(Object.values(ink), () => {
    live = true;
    if (asked) expose(asked);
    asked = null;
    canvas.style.opacity = '';
    canvas.dataset.live = '';
  });

  return film;
}
