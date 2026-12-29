/** How far up the page has to go for the header to come back, and how far down for it to leave, in pixels. */
const [RISES, SINKS] = [56, 12];
/** How long the page has to be still for whatever took it to a place to have finished, and how long its words may take to push it when they change language, in milliseconds. */
const [LANDS, WORDS] = [180, 500];

/**
 * The header leaves with the first screen and comes back, over the page, when whoever reads goes up: `data-at` is `away` or `back`, and nothing
 * at the top of the page. It only answers to a person: a page that goes by itself to an address, or to what the keyboard has just reached, would
 * find its title covered. The keyboard brings it by getting to it. `held()` says that it has to stay (its menu is open). Gives back what undoes it.
 */
export function comesBack(header, held) {
  let [last, way, led, turn, deaf] = [window.scrollY, 0, false, 0, 0];
  const put = (at) => {
    if (header.dataset.at === at) return;
    // It leaves with the page, not from its place: only from its first return on is there anything to see moving.
    if (at === 'back') header.dataset.moves = '';
    if (!at) delete header.dataset.moves;
    if (at) header.dataset.at = at; else delete header.dataset.at;
  };
  // Two frames more than the time it has to be still: a page that is busy drawing a section stops half way, and goes on.
  const lead = () => {
    led = true;
    turn += 1;
    const mine = turn;
    const land = () => { if (mine === turn) [led, way, last] = [false, 0, window.scrollY]; };
    setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(land)), LANDS);
  };

  const onScroll = () => {
    const y = window.scrollY;
    const by = y - last;
    last = y;
    if (y <= 0) { way = 0; put(); return; }
    if (!header.dataset.at) { if (y > header.offsetHeight) put('away'); return; }
    if (held() || performance.now() < deaf) { way = 0; return; }
    if (led) { lead(); put('away'); return; }
    way = way * by > 0 ? way + by : by;
    if (way <= -RISES) put('back');
    else if (way >= SINKS) put('away');
  };
  const onClick = ({ target }) => {
    const pressed = target.closest?.('a[href*="#"], button');
    if (pressed?.localName === 'button' && header.contains(pressed)) deaf = performance.now() + WORDS;
    else if (pressed) lead();
  };
  const onFocus = ({ target }) => {
    if (!header.dataset.at) return;
    if (header.contains(target)) put('back');
    else if (target.matches?.(':focus-visible')) { lead(); if (target.getBoundingClientRect().top < header.offsetHeight) put('away'); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('click', onClick, true);
  document.addEventListener('focusin', onFocus);
  onScroll();
  return () => {
    turn += 1;
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('focusin', onFocus);
  };
}
