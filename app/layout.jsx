import './globals.css';
import ConsentAnalytics from '../components/ConsentAnalytics';
import NeuralBIIntro from '../components/intro/NeuralBIIntro';
import { INTRO_BOOTSTRAP } from '../components/intro/choreography';
import Notice from '../components/lab/encuentro/notice/Notice';
import { firstOf } from '../components/lab/words/first';
import { LanguageProvider } from '../context/LanguageContext';
import { CONSENT_BOOTSTRAP } from '../lib/consent';
import { LANGUAGE_BOOTSTRAP } from '../lib/i18n';
import en from '../lib/translations.en';
import es from '../lib/translations.es';
import { archivo, martianMono } from './fonts';

// What the first screen says, in both languages: the server writes both and the visitor only sees one. The rest of the Spanish copy stays on
// the server, that is where this file runs.
const FIRST = { en: firstOf(en), es: firstOf(es) };

export const metadata = {
  metadataBase: new URL('https://neuralbi.com'),
  title: {
    default: 'NeuralBI | Microsoft data & AI consulting: Power BI, Power Platform and Fabric',
    template: '%s | NeuralBI',
  },
  description: 'Microsoft data and AI consulting: Business Intelligence with Power BI, business apps and AI agents on Power Platform and Microsoft Fabric, in production in weeks.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'NeuralBI | Microsoft data & AI consulting',
    description: 'Data platforms, business apps and AI agents on Power Platform and Microsoft Fabric, in production in weeks.',
    url: 'https://neuralbi.com',
    siteName: 'NeuralBI',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'NeuralBI - High-Performance BI, Power Platform & AI Ecosystems',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NeuralBI | Microsoft data & AI consulting',
    description: 'Data platforms, business apps and AI agents on Power Platform and Microsoft Fabric.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${martianMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP }} />
        <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOTSTRAP }} />
        <script dangerouslySetInnerHTML={{ __html: LANGUAGE_BOOTSTRAP }} />
        <link rel="icon" type="image/svg+xml" href="/NeuralBI/favicon.svg" />
        <link rel="icon" type="image/png" href="/NeuralBI/favicon.png" />
        <link rel="apple-touch-icon" href="/NeuralBI/apple-touch-icon.png" />
      </head>
      <body>
        <NeuralBIIntro />
        <LanguageProvider first={FIRST}>
          {children}
          <Notice />
        </LanguageProvider>
        <ConsentAnalytics />
      </body>
    </html>
  );
}
