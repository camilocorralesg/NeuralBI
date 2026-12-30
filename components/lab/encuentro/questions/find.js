/** Letters without accents, signs or capitals. */
export const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
const words = (text) => plain(text).split(' ').filter(Boolean);
/** Whether a word is in a list: whole, as its beginning, or with another ending. */
const isIn = (list, word) => list.some((other) => other === word || (word.length > 2 && other.startsWith(word)) || (word.length > 4 && other.length > 4 && word.slice(0, Math.max(4, word.length - 2)) === other.slice(0, Math.max(4, word.length - 2))));
/** What a hit is worth: in the words that find a question, in the question and in its answer. */
const [KNOWN, ASKED, TOLD, LEAST] = [1, 0.9, 0.45, 0.3];

/** Gives back a function that says, from 0 to 1, how much each question has to do with what was written. All of them 0: it is not here. */
export function finder(items, { short, more, idle }) {
  const skip = new Set(words(idle));
  const places = items.map(({ q, a }, i) => [[words(more[i]), KNOWN], [words(`${q} ${short[i]}`), ASKED], [words(a), TOLD]]);
  return (text) => {
    const asked = words(text).filter((word, i, all) => !skip.has(word) || all.length === 1);
    if (!asked.length) return items.map(() => 0);
    const scores = places.map((lists) => asked.reduce((sum, word) => sum + Math.max(...lists.map(([list, worth]) => (isIn(list, word) ? worth : 0))), 0) / asked.length);
    return Math.max(...scores) < LEAST ? scores.map(() => 0) : scores;
  };
}
/** The one that has most to do with it, or -1. */
export const bestOf = (scores) => { const most = Math.max(...scores); return most > 0 ? scores.indexOf(most) : -1; };
