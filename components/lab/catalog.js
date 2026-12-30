// The site that is being designed, «Encuentro», section by section, and what there is to compare in each one. What is said here
// of it is in `about/encuentro.js`; the words of its own pictures are in `words/encuentro.js`.
import { CLOSING, COPY, INDUSTRIES, INSTEAD, INTEGRATIONS, PHASES, QUESTIONS, RESULTS, SERVICES, WHY } from './about/encuentro';
import { UI_WORDS } from './words/ui';

export const SITE_COPY = COPY;

/** What there is to compare in each section, in the order of the page. */
export const VARIATIONS = { why: WHY, phases: PHASES, services: SERVICES, integrations: INTEGRATIONS, industries: INDUSTRIES, instead: INSTEAD, results: RESULTS, questions: QUESTIONS, closing: CLOSING };
export const SECTIONS = Object.keys(VARIATIONS);

/** The variation that was chosen for a section, and the one that is recommended while nobody has chosen. The ones that were not chosen are gone. The blueprint, that was proposed in the place of the results, and the questions, that are now answered where they come up, are on no page and are kept. */
export const PICK = { why: 1, phases: 1, services: 1, integrations: 1, industries: 1, results: 1, closing: 1 };
export const BEST = {};

/** The order of the index: what is newest goes first, and what is on no page, last. */
export const SHOWN = [...SECTIONS].reverse().sort((a, b) => Number(b in PICK) - Number(a in PICK));

/** Where the prototypes of a section are, and the place of the page where it begins. */
const FOLDER = { why: '', services: 'servicios/', phases: 'fases/', integrations: 'integraciones/', industries: 'industrias/', results: 'resultados/', instead: 'blueprint/', questions: 'preguntas/', closing: 'cierre/' };
export const ANCHOR = { why: '', services: '#arsenal', phases: '#protocol', integrations: '#integrations', industries: '#verticals', results: '#results', instead: '#blueprint', questions: '#faq', closing: '#contact' };
export const pathOf = (section, number) => `/lab/encuentro/${FOLDER[section]}${number}`;
export const PROTOTYPES = SECTIONS.flatMap((section) => VARIATIONS[section].map((item, i) => ({ section, number: i + 1, path: pathOf(section, i + 1), item })));

/** The whole site, with every section that was chosen and nothing of the lab over it: the home. */
export const LATEST = '/';

export const LAB_COPY = {
  es: {
    ...UI_WORDS.es,
    title: 'Encuentro, sección por sección.',
    enter: 'Recorrer el sitio',
    enterNote: 'La página completa, de la portada al pie, con las secciones elegidas.',
    none: 'Guardada: no está en la página.',
    instead: 'En lugar de resultados',
    pick: 'Elegida',
    best: 'Recomendada',
    open: 'Abrir',
    buttons: 'Su botón',
    states: ['Principal', 'Secundario', 'En la cabecera', 'Mientras envía', 'No disponible'],
    second: 'Ver servicios',
    send: ['Enviando', 'Enviar'],
    way: 'Transición',
    section: 'Sección',
    tryIt: 'Pruebe',
    hub: 'Ver todos',
    bar: 'Prototipos',
  },
  en: {
    ...UI_WORDS.en,
    title: 'Encounter, section by section.',
    enter: 'Walk through the site',
    enterNote: 'The whole page, from the opening to the footer, with the sections that were chosen.',
    none: 'Kept: it is not on the page.',
    instead: 'Instead of the results',
    pick: 'Chosen',
    best: 'Recommended',
    open: 'Open',
    buttons: 'Its button',
    states: ['Main', 'Secondary', 'In the header', 'While sending', 'Unavailable'],
    second: 'See services',
    send: ['Sending', 'Send'],
    way: 'Transition',
    section: 'Section',
    tryIt: 'Try it',
    hub: 'See them all',
    bar: 'Prototypes',
  },
};
