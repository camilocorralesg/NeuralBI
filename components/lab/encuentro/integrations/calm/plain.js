import { put } from '../../paper/sheet';
import { lay, outsOf, read, side } from '../channel/layout';
import { outline } from '../channel/outline';
import { DRAWINGS } from './drawings';
import { linesOf, ported, sharesOf } from './lines';
import { SYSTEM_TONES } from './looks';
import { BEST } from './turn';

const SVG = 'http://www.w3.org/2000/svg';

/** The systems joined to what is made with them, for who has no graphics card: the same ways, the same colour to follow and the same drawings, and nothing that moves. The colours are the page's. */
export function drawPlain(panel, host, said) {
  const draw = () => {
    if (!panel.clientWidth) return;
    const told = Math.max([...panel.querySelectorAll('[data-system]')].findIndex((one) => one.getAttribute('aria-pressed') === 'true'), 0);
    panel.style.setProperty('--told', SYSTEM_TONES[told].own);
    const plan = lay(read(panel));
    const out = Math.min(plan.out, 18);
    const list = [];
    const add = (way, half, tone) => list.push(['path', { d: outline(way, () => half), 'data-tone': tone }]);
    linesOf(ported(plan), sharesOf(told)).forEach(({ way, half }, i) => add(way, half, i === told ? 'told' : 'card'));
    outsOf(ported(plan)).forEach(({ way }) => { add(way, out, 'card'); add(way, out * 0.44, 'told'); });
    const [x, y] = side(plan.neck, 0, plan.stands, 0);
    list.push(['rect', { x: x - 0.8, y: y - 0.8, width: plan.neck[2] + 1.6, height: plan.neck[3] + 1.6, rx: 24, 'data-tone': 'plate' }]);
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${plan.w} ${plan.h}`);
    list.forEach(([name, values]) => { const one = document.createElementNS(SVG, name); Object.entries(values).forEach(([key, value]) => one.setAttribute(key, value)); svg.append(one); });
    host.replaceChildren(svg);
    panel.querySelectorAll('[data-art] > svg').forEach((art, k) => {
      const [, , w, h] = plan.arts[k];
      art.setAttribute('viewBox', `0 0 ${w} ${h}`);
      put(art, DRAWINGS[k]({ w, h, t: BEST, told, words: said() }));
    });
  };
  draw();
  new ResizeObserver(draw).observe(panel);
  new MutationObserver(draw).observe(panel, { subtree: true, attributeFilter: ['aria-pressed'] });
}
