/**
 * What a section hands to the one that comes after it. The results lend the discs behind their pictures, and the questions take them: they are the same four.
 * Whoever lends says so with `lend(give)`, that gives back how to stop; `taken()` asks for them, and is null when there is nobody to ask or they cannot be lent.
 */
let giver = null;
export function lend(give) {
  giver = give;
  return () => { if (giver === give) giver = null; };
}
export const taken = (...asked) => giver?.(...asked) ?? null;
