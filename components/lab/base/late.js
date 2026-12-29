/** How long after a fetch that failed the next one may be made, in milliseconds. */
const AGAIN = 1500;

/**
 * What a picture needs further on, fetched apart from the page so that the first screen does not wait for it. `gets` are the
 * functions that bring each part (`() => import('…')`). `ask()` can be called in every frame: it goes for all of them once, and
 * again after a while if the network fails. `arrive(parts)` is told when they are all there, and `fail()` each time they are not.
 */
export function createLate(gets, arrive, fail) {
  let going = false;
  let dead = false;
  let fails = 0;
  let since = -Infinity;
  return {
    /** How many times in a row they could not be brought. */
    get fails() { return fails; },
    ask() {
      if (going || dead || performance.now() - since < AGAIN) return;
      going = true;
      Promise.all(gets.map((get) => get())).then(
        (parts) => (dead ? undefined : arrive(parts)),
        () => { going = false; fails += 1; since = performance.now(); if (!dead) fail?.(); },
      );
    },
    destroy() { dead = true; },
  };
}
