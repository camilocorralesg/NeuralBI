/** Whether there is only room for one phase at a time: they are then written in the same place, one over another. */
export const stacked = (scene) => { const [one, two] = scene.querySelector('[data-row]').children; return one.offsetLeft === two.offsetLeft; };

/** Takes the page to where the top of a scene is `up` heights of the screen under the top of it. */
export function bring(scene, up) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: scene.getBoundingClientRect().top + window.scrollY - up * window.innerHeight, behavior: calm ? 'auto' : 'smooth' });
}
