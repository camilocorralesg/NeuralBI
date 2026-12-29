'use client';

import React from 'react';
import SmoothScroll from '../../SmoothScroll';
import CallLabel from '../base/CallLabel';
import Header from '../base/Header';
import { Here } from '../base/here';
import PillButton from './PillButton';
import Whole from './Whole';

/** What is on the page: the header and the buttons stay on it. */
const HERE = ['protocol', 'arsenal', 'integrations', 'verticals', 'results', 'contact'];

/** The site as a visitor sees it: its header, the whole page with the form and the footer, and nothing of the lab. */
export default function Site() {
  return (
    <>
      <SmoothScroll />
      <Header action={<PillButton small href="#contact"><CallLabel /></PillButton>} here={HERE} />
      <Here value={HERE}><main><Whole /></main></Here>
    </>
  );
}
