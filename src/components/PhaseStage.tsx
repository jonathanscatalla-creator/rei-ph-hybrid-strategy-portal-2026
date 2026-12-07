'use client';

import React from 'react';
import { Phase0Lobby } from '@/components/phases/Phase0Lobby';
import { Phase1BlindCheckIn } from '@/components/phases/Phase1BlindCheckIn';
import { Phase2Reveal } from '@/components/phases/Phase2Reveal';
import { Phase2BModel } from '@/components/phases/Phase2BModel';
import { Phase3H1Pulse } from '@/components/phases/Phase3H1Pulse';
import { Phase4ReiNews } from '@/components/phases/Phase4ReiNews';
import { Phase5RolePuzzle } from '@/components/phases/Phase5RolePuzzle';
import { Phase6Synthesis } from '@/components/phases/Phase6Synthesis';
import type { PhaseId } from '@/types/workshop';

interface PhaseStageProps {
  activePhase: PhaseId;
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

export function PhaseStage({
  activePhase,
  role,
  projectorMode = false,
}: PhaseStageProps) {
  switch (activePhase) {
    case 'phase-0':
      return <Phase0Lobby role={role} projectorMode={projectorMode} />;
    case 'phase-1-1':
      return <Phase1BlindCheckIn moveNumber={1} role={role} projectorMode={projectorMode} />;
    case 'phase-1-2':
      return <Phase1BlindCheckIn moveNumber={2} role={role} projectorMode={projectorMode} />;
    case 'phase-1-3':
      return <Phase1BlindCheckIn moveNumber={3} role={role} projectorMode={projectorMode} />;
    case 'phase-1-4':
      return <Phase1BlindCheckIn moveNumber={4} role={role} projectorMode={projectorMode} />;
    case 'phase-1-5':
      return <Phase1BlindCheckIn moveNumber={5} role={role} projectorMode={projectorMode} />;
    case 'phase-2':
      return <Phase2Reveal role={role} projectorMode={projectorMode} />;
    case 'phase-2b':
      return <Phase2BModel role={role} projectorMode={projectorMode} />;
    case 'phase-3':
      return <Phase3H1Pulse role={role} projectorMode={projectorMode} />;
    case 'phase-4':
      return <Phase4ReiNews role={role} projectorMode={projectorMode} />;
    case 'phase-5':
      return <Phase5RolePuzzle role={role} projectorMode={projectorMode} />;
    case 'phase-6':
      return <Phase6Synthesis role={role} projectorMode={projectorMode} />;
    default:
      return null;
  }
}
