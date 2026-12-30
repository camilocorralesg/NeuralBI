'use client';

import React from 'react';
import Calm from '../integrations/calm/Calm';
import Moving from '../results/moving/Moving';
import { Story } from '../sectors/story/Story';
import Discs from './Discs';

/** The page as far as the questions. */
export default function DiscsPage() {
  return <Calm>{(motion) => <><Story {...motion} /><Moving {...motion} /><Discs {...motion} /></>}</Calm>;
}
