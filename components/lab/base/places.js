/**
 * The box `[left, top, right, bottom]` around what a selector finds, tight to it: a text counts line by line, without the
 * empty room beside its words. What is not shown, or only a screen reader finds, takes no room, and with nothing there is
 * no box.
 */
export function inkOf(root, selector) {
  const from = root.getBoundingClientRect();
  const range = document.createRange();
  const boxes = [...root.querySelectorAll(selector)].filter((element) => element.offsetWidth !== 1).flatMap((element) => {
    if (element.children.length || !element.textContent) return [element.getBoundingClientRect()];
    range.selectNodeContents(element);
    return [...range.getClientRects()];
  }).filter(({ left, top, right, bottom }) => right > left || bottom > top);
  if (!boxes.length) return null;
  return [Math.min(...boxes.map(({ left }) => left)) - from.left, Math.min(...boxes.map(({ top }) => top)) - from.top, Math.max(...boxes.map(({ right }) => right)) - from.left, Math.max(...boxes.map(({ bottom }) => bottom)) - from.top];
}
