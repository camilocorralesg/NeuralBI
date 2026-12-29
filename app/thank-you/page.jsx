import Thanks from '../../components/lab/encuentro/alone/Thanks';
import en from '../../lib/translations.en';
import es from '../../lib/translations.es';

export const metadata = {
  title: 'We have your request',
  description: 'A data architect at NeuralBI will review your request and write back within 24 business hours.',
};

/** In both languages: whoever sends the form in Spanish is answered in Spanish from the first frame. */
export default function ThankYouPage() {
  return <Thanks words={{ en: en.thankYou, es: es.thankYou }} />;
}
