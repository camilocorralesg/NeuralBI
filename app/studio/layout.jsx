import { archivo, martianMono } from '../fonts';
import s from './studio.module.css';

export const metadata = {
  title: {
    default: 'Studio — Prototipos SaaS Corporativos',
    template: '%s · NeuralBI Studio',
  },
  robots: { index: false, follow: false },
};

/**
 * Isolated prototype studio outside /lab so parallel design explorations never touch
 * published pages or the /lab workspace.
 */
export default function StudioLayout({ children }) {
  return (
    <div className={`${archivo.variable} ${martianMono.variable} ${s.studio}`} data-studio="">
      {children}
    </div>
  );
}
