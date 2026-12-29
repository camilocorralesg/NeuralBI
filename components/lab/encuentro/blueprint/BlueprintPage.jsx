'use client';

import React from 'react';
import Closing from '../closing/Closing';
import Foot from '../foot/Foot';
import Calm from '../integrations/calm/Calm';
import Discs from '../questions/Discs';
import { Story } from '../sectors/story/Story';
import Blueprint from './Blueprint';

/** The whole page with what is proposed in the place of the results. Without it, it is the page of the closing. */
export default function BlueprintPage() {
  return <Calm>{(motion) => <><Story {...motion} /><Blueprint {...motion} /><Discs {...motion} /><Closing {...motion} /><Foot reduced={motion.reduced} paused={motion.paused} /></>}</Calm>;
}
