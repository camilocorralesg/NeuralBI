import Missing from '../components/lab/encuentro/alone/Missing';
import en from '../lib/translations.en';
import es from '../lib/translations.es';

export const metadata = { title: 'This page does not exist' };

export default function NotFound() {
  return <Missing words={{ en: en.notFound, es: es.notFound }} />;
}
