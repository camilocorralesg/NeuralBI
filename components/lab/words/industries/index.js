import { FINANCE } from './finance';
import { LOGISTICS } from './logistics';
import { PLANT } from './plant';
import { RETAIL } from './retail';

/** The story of each industry, in the order of `encuentro-sectors.js`. */
export const INDUSTRY_WORDS = Object.fromEntries(['es', 'en'].map((language) => [language, [LOGISTICS, FINANCE, PLANT, RETAIL].map((one) => one[language])]));
