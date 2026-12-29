// What all the products are built with comes first, and once: the packs find it here and do not bring it again. If each one brought it, its
// styles would come after those of the products that were already there, and win over them.
import './kit';

/** The four products of each industry, in the order of the industries. They travel together. */
export const PACKS = [() => import('./logistics'), () => import('./finance'), () => import('./plant'), () => import('./retail')];
