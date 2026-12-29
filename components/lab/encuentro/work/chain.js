import { clamp, easeInOut, lerp } from '../../base/clock';
import { turnTo } from '../blocks';
import { unit } from '../hand/skeleton';

const mixed = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

/** Between two ways of looking at the blocks, as each part of the page says its own in `view`. */
export function seenBetween(a, b, t) {
  if (t <= 0) return b && a ? a : a ?? b;
  if (t >= 1 || !a) return b;
  const both = (names, how) => Object.fromEntries(names.map((name) => [name, how(a[name], b[name], t)]));
  const [from, to] = [a.floor, b.floor];
  return {
    ...both(['cell', 'reach', 'far'], lerp),
    ...both(['at', 'gloss', 'pool'], mixed),
    spin: turnTo(a.spin, b.spin, t),
    lamp: unit(mixed(a.lamp, b.lamp, t)),
    // What one floor hides, the other may not: nothing is hidden on the way.
    floor: { up: unit(mixed(from.up, to.up, t)), at: mixed(from.at, to.at, t), fade: lerp(from.fade, to.fade, t), much: lerp(from.much, to.much, t) },
  };
}

/**
 * What the blocks do after the panel, one thing after another, as if it were only one. `makes` are the engines of the
 * sections, in the order of the page; each one is made with what the page lends it, `leaves(state)`, how far the next one has
 * come, `passed(state)`, how many screens of the page have gone by since then, if the next one says it (`along`), and
 * `takes(state)`, how far it has taken the blocks away itself. The first one takes them from the panel and each of the others from the one before: its `block`
 * can ask how they were there. One that `stays` keeps them for that much of the way of the next. Only what can be seen is worked out.
 */
export function chained(world, lent, makes) {
  const parts = [];
  const taken = (k, share) => { const late = parts[k - 1]?.stays ?? 0; return easeInOut(clamp((share - late) / (1 - late))); };
  makes.forEach((make, k) => parts.push(make(world, { ...lent, leaves: (state) => parts[k + 1]?.gone(state) ?? 0, passed: (state) => parts[k + 1]?.along?.(state) ?? 0, takes: (state) => taken(k, parts[k].gone(state)) })));
  if (parts.length === 1) return parts[0];
  let shares = [];
  /** The last one that has begun. */
  const latest = (least = 0) => parts.findLastIndex((_, k) => !k || shares[k] > least);
  /** Whose hands are seen: the ones of the last one that has begun, or of the one before it for as long as it stays. */
  const working = () => { const k = latest(); return k && shares[k] < (parts[k - 1].stays ?? 0) ? k - 1 : k; };
  /** Whether a part has anything to be seen: it has begun, and the next one has not taken everything. */
  const here = (k) => (!k || shares[k] > 0) && !(shares[k + 1] >= 1);
  const chain = {
    view: null,
    api: Object.assign({}, ...parts.map((part) => part.api)),
    measure(...all) { parts.forEach((part) => part.measure(...all)); },
    gone: (state) => parts[0].gone(state),
    frees: (state) => parts[0].frees?.(state),
    board: () => parts[0].board?.(),
    push: () => parts[0].push?.(),
    words(state) { parts.forEach((part) => part.words(state)); },
    set(state, from) {
      shares = parts.map((part) => part.gone(state));
      parts.forEach((part, k) => { if (here(k)) part.set(state, from); });
      chain.view = parts.reduce((view, part, k) => (k && shares[k] <= 0 ? view : seenBetween(view, part.view, k ? taken(k, shares[k]) : 1)), null);
    },
    block: (i, panel) => parts.reduce((before, part, k) => (k && shares[k] <= 0 ? before : () => part.block(i, before)), panel)(),
    /** What is flat is only ever the first one, that faces whoever looks before the blocks have their depth back. Once the next one has them all there is nothing of it, however fast the page got there. */
    level: () => (shares[1] >= 1 ? 0 : parts[0].level?.() ?? 0),
    paint: (shown) => parts[0].paint(shown),
    /** What stands in the scene and is not a block: what the lamp and the camera see of it, and how it looks. */
    cast(values) { parts.forEach((part, k) => { if (here(k)) part.cast?.(values); }); },
    solid(stands) { parts.forEach((part, k) => { if (here(k)) part.solid?.(stands); }); },
    /** The hands of a part, that can ask for the ones that were there before it. */
    hands(state) { const k = working(); return parts[k].hands?.(state, () => (k ? parts[k - 1].hands?.(state) : null)); },
    /** Whether what comes last covers all of it, so that there is nothing to paint. */
    hides: (state) => Boolean(parts.at(-1).hides?.(state)),
    onDown(point, state) { parts[latest(0.5)].onDown?.(point, state); },
  };
  return chain;
}
