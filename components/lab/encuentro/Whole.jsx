'use client';

import React from 'react';
import Closing from './closing/Closing';
import Foot from './foot/Foot';
import Calm from './integrations/calm/Calm';
import Discs from './questions/Discs';
import Moving from './results/moving/Moving';
import { Story } from './sectors/story/Story';

/**
 * «Encuentro», whole: the opening, why, the phases, the services and the integrations (`Calm`), and after them the industries, the results, the questions, the
 * closing with its form, and the footer.
 */
export default function Whole() {
  return <Calm>{(motion) => <><Story {...motion} /><Moving {...motion} /><Discs {...motion} /><Closing {...motion} /><Foot reduced={motion.reduced} paused={motion.paused} /></>}</Calm>;
}
