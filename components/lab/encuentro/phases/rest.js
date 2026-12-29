import { clamp } from '../../base/clock';
import { both, spinOf } from '../blocks';

/** From the middle of a block to the middle of the next there is this much, in blocks. */
export const STEP = 1.05;
/** A floor turned on itself, tipped back and leaning a little, `[x, y]`, towards the pointer. */
export const lying = ([yaw, tip], [x, y] = [0, 0]) => both(spinOf(0, 0, yaw), spinOf(tip + x, y, 0));

/** How far the page has gone with a piece of it, as `through` says, and as finely for who asked for less motion: what each phase shows them is chosen from it. */
export const shareOf = (state, name, from, to) => clamp((from - state.where(name, state.still)) / (from - to));

/** How far up the page has taken a row of words that was stuck inside a piece of it, with its foot at `foot`: the picture over them goes with them. */
export const takenUp = (state, name, foot) => { const { top, height } = state.marks[name]; return Math.max(foot - (top + height - state.scroll), 0); };

/** On a tall screen the title goes up over what gets to `top`: how high on the screen its section is once none of its words is on it. */
export function clearOf({ height, marks }, top) {
  const { firstElementChild: title, lastElementChild: lead } = marks.phases.element;
  return (top - title.offsetHeight - lead.offsetHeight) / height - 0.13;
}
