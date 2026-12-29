/** How wide each letter of the page's own type is (Archivo, 500, as wide as `--stretch-ui`), in hundredths of its size: what a drawing needs to know to give a word its place, also where there is no page to measure it on. */
const WIDE = Object.fromEntries(Object.entries({
  24: ' j’', 25: 'il í', 29: 'I.,¡!Í', 30: '/', 31: ':;', 33: 'f', 34: 't', 35: '()', 36: '·-', 37: 'r', 40: '"°', 42: '*', 53: '_', 54: 'z–', 55: 'vyx', 56: 's$', 57: 'k«»', 58: '1', 59: 'c', 60: '7LT', 61: '4aehnuáéúñüJ', 62: 'bdgpq?¿', 63: '023568 9oó', 65: 'Y', 66: '+<>=', 67: 'F', 70: 'VZ', 73: 'PS', 74: 'EÉ', 75: 'K', 76: 'ABXÁ', 78: 'R', 79: 'UÚ', 80: 'wCD', 81: 'HNÑ', 86: 'OQÓ', 87: 'G', 93: 'M', 94: 'm', 99: 'W%', 108: '—', 111: '→',
}).flatMap(([size, letters]) => [...letters].filter((one) => one !== ' ' || size === '24').map((one) => [one, Number(size) / 100])));

/** The width of a word. The page brings its letters a little closer together (`letter-spacing`). */
export const wide = (text, size) => [...String(text)].reduce((sum, one) => sum + (WIDE[one] ?? 0.62) - 0.005, 0) * size;
/** The size a word needs to fit in `room`, and never less than `least`. */
export const fit = (text, size, room, least = 12.3) => Math.max(Math.min(size, (size * room) / Math.max(wide(text, size), 1)), least);
/** A text in lines that fit in `room`. */
export function lines(text, size, room) {
  const all = [];
  String(text).split(' ').forEach((one) => {
    const last = all.at(-1);
    if (last !== undefined && wide(`${last} ${one}`, size) <= room) all[all.length - 1] = `${last} ${one}`; else all.push(one);
  });
  return all;
}
/** The first letters of a text, as somebody writes it. */
export const typed = (text, v) => text.slice(0, Math.round(text.length * Math.min(Math.max(v, 0), 1)));
