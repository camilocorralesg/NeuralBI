import '@testing-library/jest-dom/vitest';
import { afterEach, beforeAll, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { preloadLanguage } from '../lib/i18n';

// The Spanish copy is a chunk of its own in the app; here it is in place, the way it is once a visitor who reads
// Spanish arrives, so a switch shows at once. test/context/LanguageLoading.test.jsx covers the chunk itself.
beforeAll(() => preloadLanguage('es'));

// next/font only runs inside a build: here a face is its variable.
vi.mock('next/font/local', () => ({ default: ({ variable }) => ({ className: variable, variable }) }));

// Cleanup DOM after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Polyfill window.scrollTo and Element.prototype.scrollIntoView if missing in happy-dom
if (typeof window !== 'undefined') {
  if (!window.scrollTo) {
    window.scrollTo = vi.fn();
  }
}

if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn();
}
