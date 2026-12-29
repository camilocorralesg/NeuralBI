import fs from 'fs';
import path from 'path';
import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConsentAnalytics from '../../components/ConsentAnalytics';
import { analyticsAllowed, CONSENT_BOOTSTRAP, CONSENT_KEY } from '../../lib/consent';

// The analytics component, stubbed to hand over the filter it is given.
let beforeSend;
vi.mock('@vercel/analytics/next', () => ({ Analytics: (props) => { beforeSend = props.beforeSend; return null; } }));

const read = (file) => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');

beforeEach(() => localStorage.clear());
afterEach(() => { delete document.documentElement.dataset.consent; localStorage.clear(); vi.unstubAllGlobals(); });

describe('The notice before the first paint', () => {
  it('flags a visitor who has not chosen, and only them (blocked storage counts as not chosen)', () => {
    const run = () => { delete document.documentElement.dataset.consent; new Function(CONSENT_BOOTSTRAP)(); return document.documentElement.dataset.consent; };
    expect(run()).toBe('pending');
    localStorage.setItem(CONSENT_KEY, 'accepted');
    expect(run()).toBeUndefined();
    vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); } });
    expect(run()).toBe('pending');
    vi.unstubAllGlobals();
  });

  it('runs in <head>, and the notice shows only under the flag', () => {
    expect(read('app/layout.jsx')).toMatch(/<head>[\s\S]*__html: CONSENT_BOOTSTRAP[\s\S]*<\/head>/);
    expect(read('components/lab/encuentro/notice/Notice.module.css')).toMatch(/:global\(html:not\(\[data-consent='pending'\]\)\) \.notice[^{]*\{ display: none; \}/);
  });
});

describe('Analytics honour the choice', () => {
  it('sends events until the visitor declines, and none after', () => {
    render(<ConsentAnalytics />);
    const event = { type: 'pageview', url: 'https://example.com/NeuralBI' };
    expect(analyticsAllowed()).toBe(true);
    expect(beforeSend(event)).toBe(event);
    localStorage.setItem(CONSENT_KEY, 'accepted');
    expect(beforeSend(event)).toBe(event);
    localStorage.setItem(CONSENT_KEY, 'essential');
    expect(analyticsAllowed()).toBe(false);
    expect(beforeSend(event)).toBeNull();
  });
});
