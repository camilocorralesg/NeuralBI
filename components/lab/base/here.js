import { createContext, useContext } from 'react';

/** The sections that are on this very page: what leads to one of them stays on it, and what leads to another one goes to the home. */
export const Here = createContext([]);
/** The way to a section. */
export const useWay = (id) => `${useContext(Here).includes(id) ? '' : '/'}#${id}`;
