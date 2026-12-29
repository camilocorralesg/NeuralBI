/** What a story that is over is at, in seconds. */
export const LONG = 60;

/**
 * What a phase does by itself: it goes on with the time while it is on the screen, and runs backwards when it is asked to begin
 * again. `tells` is the moment that says it best: the still of who asked for less motion.
 */
export function createStory(tells = LONG) {
  const story = {
    t: 0,
    back: false,
    start: 0,
    /** `on` is whether it can be seen; `far` from it, it is as if it had not begun. Whoever has paused the page finds it done. */
    go({ dt, still, paused }, on, far) {
      if (still) story.t = far ? 0 : tells;
      else if (paused && on && !story.t) story.t = LONG;
      else if (far) { story.t = 0; story.back = false; }
      else if (story.back) { story.t = Math.max(story.t - dt * 5, story.start); if (story.t <= story.start) story.back = false; }
      else if (on) story.t += dt;
      return story.t;
    },
    /** Undoes what it has done, from where its work was `over` back to `start`, and does it again. */
    again(over, start = 0) { story.t = Math.min(story.t, over); story.start = start; story.back = true; },
  };
  return story;
}
