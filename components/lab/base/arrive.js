import { isRead } from './captions';

/** Who had the focus when the window lost it. */
let left = null;

/**
 * For the names that the keyboard can stop at before the page gets to them: `go` takes the page there, so what has the focus is
 * always read. When the window comes back to whoever was already at one, the page stays where it is.
 */
export const arrive = (go) => ({
  onFocus(event) {
    const back = left === event.target;
    left = null;
    if (!back && !isRead(event.target)) go(event);
  },
  onBlur({ target }) { left = target === document.activeElement ? target : null; },
});
