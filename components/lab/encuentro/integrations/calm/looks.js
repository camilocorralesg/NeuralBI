import { SYSTEM_TONES, VOLT } from '../channel/tones';

/**
 * How the section looks: on a light ground, and with one colour at a time, the one of the system that is being told. Everything else is the
 * ground, the cards and ink; and Volt, that is only the symbol of NeuralBI, on its plate (`chip`). The page has these same tones in `Calm.module.css`.
 */
export const LOOK = {
  ground: '#eceee6', crest: '#ffffff', ink: '#0a0b08',
  card: { own: '#ffffff', deep: '#fafbf7', pale: '#ffffff' },
  chip: { own: '#0e110c', deep: '#0a0c08', pale: '#1a1e16' }, line: '#b4baa9', data: '#8b9184',
};
export { SYSTEM_TONES, VOLT };

const part = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
/** A colour on its way from `a` to `b`. */
export const mixed = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : `#${[1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * k).toString(16).padStart(2, '0')).join('')}`);
export const mixedTone = (a, b, k) => ({ own: mixed(a.own, b.own, k), deep: mixed(a.deep, b.deep, k), pale: mixed(a.pale, b.pale, k) });
