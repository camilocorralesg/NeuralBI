import { PRODUCTS } from '../../base/products';

/**
 * The picture and the sentence say the same thing at the same time: while the blocks do something, the words that name it
 * light up (`data-word`, inside the `data-product` they are about), and the ones it has already shown stay white. Of the
 * links to the products (`data-go`) or the names of the phases (`data-phase`), it marks the one that is on. `ids` are the things that are told, one after another: the
 * four products unless others are named.
 */
export function createTelling(ids = PRODUCTS.map(({ id }) => id)) {
  let words = [];
  let links = [];
  let on = null;
  const mark = (link, i) => { if (i === on) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); };
  const light = (word, lit) => { if (word.dataset.lit === lit) return; if (lit) word.dataset.lit = lit; else delete word.dataset.lit; };
  return {
    /** Looks the words up again: another language writes them anew. */
    read(root) {
      words = ids.map((id) => [...root.querySelectorAll(`[data-product="${id}"] [data-word]`)]);
      links = ids.map((id) => root.querySelector(`a[data-go="${id}"], [data-phase="${id}"]`));
      links.forEach((link, i) => link && mark(link, i));
    },
    /** Which product is on. What the picture was saying about the one before has been said. */
    show(product) {
      if (product === on) return;
      words[on]?.forEach((word) => { if (word.dataset.lit === 'now') light(word, 'said'); });
      on = product;
      links.forEach((link, i) => link && mark(link, i));
    },
    /** `parts` says, for each piece of a product's sentence and in the order of its story, whether the picture has got to it. If it names more than the sentence has, the ones left over do not count. */
    say(product, parts) {
      const own = words[product] ?? [];
      const now = parts.lastIndexOf(true, own.length - 1);
      own.forEach((word) => {
        const part = Number(word.dataset.word);
        light(word, !parts[part] ? undefined : part === now ? 'now' : 'said');
      });
    },
  };
}
