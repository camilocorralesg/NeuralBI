import { smooth } from './clock';

/** Whether the words that something is in can be read now. Without a GPU nothing is waited for: all of them are there. */
export const isRead = (element) => Number(element.closest('[data-caption]').style.getPropertyValue('--seen')) > 0.5 || Boolean(element.closest('[data-flat] ~ *'));

/**
 * The words of a scene that stays still change in place, as subtitles do: one goes before the next one comes, so two are
 * never read at once and none is written over what it talks about. `list` says, for each `data-caption`, the piece of page
 * that brings it and the one that takes it away: `{ one: ['one', 'two'] }`. One with no pieces waits for `set`.
 */
export function createCaptions(root, list, { from = 0.42, to = 0.16, off = 0.98, gone = 0.74 } = {}) {
  const found = new Map(Object.entries(list).map(([name, marks]) => [name, { element: root.querySelector(`[data-caption="${name}"]`), marks, last: null }]));
  const set = (name, seen) => {
    const caption = found.get(name);
    const value = seen.toFixed(3);
    if (!caption?.element || value === caption.last) return;
    caption.last = value;
    caption.element.style.setProperty('--seen', value);
    // What cannot be read cannot be pressed: it would be a link that nobody sees, over what is read there.
    caption.element.style.pointerEvents = seen < 0.5 ? 'none' : '';
  };
  return {
    set,
    /** With `on` false every word is simply there. */
    update(state, on = true) {
      found.forEach(({ marks: [comes, goes] }, name) => {
        if (!comes && !goes) return;
        set(name, !on ? 1 : (comes ? smooth(0, 1, state.through(comes, from, to)) : 1) * (goes ? 1 - smooth(0, 1, state.through(goes, off, gone)) : 1));
      });
    },
  };
}

/**
 * The words of the sections whose picture has not come yet. Many of them share one place on the screen, so of each section only one
 * is seen: the last whose piece of page (`data-mark`) has got to the middle of the screen. Those that belong to none are simply there.
 */
export function createTurns(sections) {
  const groups = sections.map((section) => [...section.querySelectorAll('[data-caption]')].map((element) => ({ element, piece: element.closest('[data-mark]') })).filter(({ piece }) => piece));
  return {
    update(height) {
      groups.forEach((group) => {
        const tops = group.map(({ piece }) => piece.getBoundingClientRect().top);
        const on = tops.reduce((best, top, i) => (top < height / 2 && top > tops[best] ? i : best), 0);
        group.forEach(({ element }, i) => element.style.setProperty('--seen', i === on ? 1 : 0));
      });
    },
    /** Leaves them as the page brought them, for who knows more about them. */
    destroy() { groups.flat().forEach(({ element }) => element.style.removeProperty('--seen')); },
  };
}
