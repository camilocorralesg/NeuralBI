'use client';

import { useEffect, useRef } from 'react';
import { useLanguage } from '../../../context/LanguageContext';
import { PRODUCTS } from './products';

/** How far from its address the page can be and still be at it, in pixels. */
const NEAR = 160;
/** The product that the page's address names, or -1. */
const named = () => PRODUCTS.findIndex(({ id }) => window.location.hash === `#${id}`);

/**
 * Each product has its own address (`#powerBi`): who comes with one, or follows a link to it, finds that product. `go(i)`
 * shows it, where they are not all in sight. The visitor's language arrives when the browser has already gone to an address of
 * the page, and its words push the place away: if the page is still there, it goes to it again. If it is not, nothing is moved, not even
 * to look. Except in a page that has just been opened: on a fast computer Next writes its address again before the first picture, and with
 * that the browser forgets to go there. A page that is loaded again, or that somebody comes back to, stays where it was.
 */
export default function useAddress(go) {
  const { language } = useLanguage();
  const call = useRef(go);
  const opens = useRef(true);
  call.current = go;
  useEffect(() => {
    const follow = () => { const i = named(); if (i >= 0) call.current?.(i); };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);
  useEffect(() => {
    const { scrollY: from, innerHeight } = window;
    const fresh = opens.current && !from && performance.getEntriesByType('navigation')[0]?.type === 'navigate';
    opens.current = false;
    const place = document.getElementById(window.location.hash.slice(1));
    if (!place) return;
    const top = from + place.getBoundingClientRect().top - (parseFloat(getComputedStyle(place).scrollMarginTop) || 0);
    // The page cannot go farther than its end.
    const goes = Math.min(top, document.documentElement.scrollHeight - innerHeight);
    if (fresh || Math.abs(goes - from) <= NEAR) place.scrollIntoView();
  }, [language]);
}
