import type {
  HorizonKey,
  MoveNumber,
  OptionKey,
  Organization,
  PhaseId,
  PuzzleOrg,
  PuzzleTile,
  ReflectionColumn,
  SessionState,
} from '@/types/workshop';

export const ORGANIZATIONS: Organization[] = [
  'Forum for the Future',
  'The CentRE',
  'ICSC',
  'FES Philippines',
  'Oxfam Pilipinas',
  'Business & Human Rights Resource Centre (BHRRC)',
  'Ocean Energy Pathway (OEP)',
  'Secretariat / Guest',
];

export const PUZZLE_ORGS: PuzzleOrg[] = [
  'Forum for the Future',
  'The CentRE',
  'ICSC',
  'FES Philippines',
  'Oxfam Pilipinas',
  'Business & Human Rights Resource Centre (BHRRC)',
  'Ocean Energy Pathway (OEP)',
];

export const PUZZLE_ORG_META: Record<
  PuzzleOrg,
  { shortName: string; accent: string; bgTint: string }
> = {
  'Forum for the Future': {
    shortName: 'Forum',
    accent: '#006D77',
    bgTint: '#F0F9FA',
  },
  'The CentRE': {
    shortName: 'The CentRE',
    accent: '#004FFF',
    bgTint: '#F0F5FF',
  },
  ICSC: {
    shortName: 'ICSC',
    accent: '#192B41',
    bgTint: '#F4F6F9',
  },
  'FES Philippines': {
    shortName: 'FES PH',
    accent: '#A67A41',
    bgTint: '#FAF5EE',
  },
  'Oxfam Pilipinas': {
    shortName: 'Oxfam PH',
    accent: '#4D9400',
    bgTint: '#F4FAEC',
  },
  'Business & Human Rights Resource Centre (BHRRC)': {
    shortName: 'BHRRC',
    accent: '#B45309',
    bgTint: '#FEF7EC',
  },
  'Ocean Energy Pathway (OEP)': {
    shortName: 'OEP',
    accent: '#0284C7',
    bgTint: '#F0F9FF',
  },
};

export interface PhaseDefinition {
  id: PhaseId;
  shortLabel: string;
  title: string;
  subtitle: string;
  defaultMinutes: number;
  /** Strictly true for Phase 0 and Phase 1 so no spoilers ever leak */
  isBlind: boolean;
  moveNumber?: MoveNumber;
}

export const PHASES: PhaseDefinition[] = [
  {
    id: 'phase-0',
    shortLabel: '0 · Lobby',
    title: 'Congratulations, Secretary!',
    subtitle: 'Lobby & Sign-In',
    defaultMinutes: 5,
    isBlind: true,
  },
  {
    id: 'phase-1-1',
    shortLabel: '1.1 · Move 1',
    title: 'Move 1 — Day One: The Ambush Press Conference',
    subtitle: 'The 5-Move Cabinet Exercise',
    defaultMinutes: 2,
    isBlind: true,
    moveNumber: 1,
  },
  {
    id: 'phase-1-2',
    shortLabel: '1.2 · Move 2',
    title: 'Move 2 — Month Two: The 2:00 AM Crisis Call',
    subtitle: 'The 5-Move Cabinet Exercise',
    defaultMinutes: 2,
    isBlind: true,
    moveNumber: 2,
  },
  {
    id: 'phase-1-3',
    shortLabel: '1.3 · Move 3',
    title: 'Move 3 — Month Six: The Senate Hearing',
    subtitle: 'The 5-Move Cabinet Exercise',
    defaultMinutes: 2,
    isBlind: true,
    moveNumber: 3,
  },
  {
    id: 'phase-1-4',
    shortLabel: '1.4 · Move 4',
    title: 'Move 4 — Year One: The 15-Minute Malacañang Pitch',
    subtitle: 'The 5-Move Cabinet Exercise',
    defaultMinutes: 2,
    isBlind: true,
    moveNumber: 4,
  },
  {
    id: 'phase-1-5',
    shortLabel: '1.5 · Move 5',
    title: 'Move 5 — Year Three: The Desk-Drawer Memo',
    subtitle: 'The 5-Move Cabinet Exercise',
    defaultMinutes: 2,
    isBlind: true,
    moveNumber: 5,
  },
  {
    id: 'phase-2',
    shortLabel: '2 · Reveal',
    title: 'The Reveal — Cabinet Scoreboard',
    subtitle: 'Three Horizons Voices Profile',
    defaultMinutes: 10,
    isBlind: false,
  },
  {
    id: 'phase-2b',
    shortLabel: '2B · 3H Model',
    title: 'The Three Horizons Model',
    subtitle: 'Interactive Framework Explainer',
    defaultMinutes: 5,
    isBlind: false,
  },
  {
    id: 'phase-3',
    shortLabel: '3 · H1 Pulse',
    title: 'Context & H1 Baseline Pulse Check',
    subtitle: '2026 Reflections & Baseline',
    defaultMinutes: 10,
    isBlind: false,
  },
  {
    id: 'phase-4',
    shortLabel: '4 · REI NEWS!',
    title: 'REI NEWS! 2030',
    subtitle: 'Cross-Org & Cross-Voice Pairs',
    defaultMinutes: 30,
    isBlind: false,
  },
  {
    id: 'phase-5',
    shortLabel: '5 · Role Puzzle',
    title: 'The 7-Org 2030 Role Puzzle',
    subtitle: 'Coalition Roles & Collaboration Links',
    defaultMinutes: 30,
    isBlind: false,
  },
  {
    id: 'phase-6',
    shortLabel: '6 · Synthesis',
    title: 'Synthesis & January 2027 Handoff',
    subtitle: 'Executive Summary & Exports',
    defaultMinutes: 10,
    isBlind: false,
  },
];

export interface MoveDefinition {
  moveNumber: MoveNumber;
  phaseId: PhaseId;
  timeMarker: string;
  title: string;
  prompt: string;
  options: Record<OptionKey, string>;
  /** Hidden mapping used only in the backend scoring engine (never displayed in Phase 0/1) */
  horizonMap: Record<OptionKey, HorizonKey>;
}

export const MOVES: MoveDefinition[] = [
  {
    moveNumber: 1,
    phaseId: 'phase-1-1',
    timeMarker: 'Move 1 — Day One',
    title: 'The Ambush Press Conference',
    prompt:
      "You haven't even found the coffee machine at the Energy Center in BGC yet, and beat reporters are already shoving mics in your face asking for your #1 priority. What's your opening soundbite?",
    options: {
      A: '"We\'re clearing the traffic jam—purging stalled contracts, fast-tracking grid-ready solar-plus-storage, and getting DOE, ERC, and NGCP to finally read from the same spreadsheet."',
      B: '"My job is simple: keep the lights on, keep bills predictable, and get us through summer with zero Yellow or Red Alerts."',
      C: '"We\'re ending the era of imported fossil dependence and top-down power—by the time I leave, communities and LGUs will be co-owning a clean, regenerative grid."',
    },
    horizonMap: { A: 'H2', B: 'H1', C: 'H3' },
  },
  {
    moveNumber: 2,
    phaseId: 'phase-1-2',
    timeMarker: 'Move 2 — Month Two',
    title: 'The 2:00 AM Crisis Call',
    prompt:
      "Your phone blows up. Global tensions just spiked fuel prices, two aging coal plants tripped, and Luzon is staring down rotating brownouts by 2:00 PM. What's your first directive?",
    options: {
      A: 'Activate the emergency playbook—lock down reserve margins, tap the Interruptible Load Program, and deploy fuel buffers so the grid holds and households don\'t get hit with immediate bill shock.',
      B: 'Go on morning TV and use the crisis as political cover to announce a permanent break from automatic fuel pass-throughs—declaring local, community-owned renewables a matter of national security.',
      C: 'Haul NGCP, distribution utilities, and major commercial loads into a 7:00 AM war room to dispatch every megawatt of flexible storage and fast-track hybrid microgrids in the hardest-hit off-grid islands.',
    },
    horizonMap: { A: 'H1', B: 'H3', C: 'H2' },
  },
  {
    moveNumber: 3,
    phaseId: 'phase-1-3',
    timeMarker: 'Move 3 — Month Six',
    title: 'The Senate Hearing',
    prompt:
      'You\'re in the hot seat on live TV. A Senator holds up a viral map: a utility-scale RE project has a DOE contract and a "Green Lane" fast-track stamp, but it overlaps with ancestral domains and municipal fishing waters—and the local mayor is furious. How do you handle the grilling?',
    options: {
      A: 'Flip the script on the committee—admit the old "lowest-bid, top-down" auction model is broken, and pitch a new rule requiring host communities and IPs to hold equity stakes in projects built on their land.',
      B: 'Own the gap publicly—pause the Notice to Proceed and announce a joint DOE–DENR–NCIP–LGU digital mapping check so no future auction awards a site before social and ecological clearances are verified.',
      C: 'Stand firm on the legal process—remind the committee the developer followed existing statutory rules, and warn that pulling permits mid-stream will spook investors and blow our national supply targets.',
    },
    horizonMap: { A: 'H3', B: 'H2', C: 'H1' },
  },
  {
    moveNumber: 4,
    phaseId: 'phase-1-4',
    timeMarker: 'Move 4 — Year One',
    title: 'The 15-Minute Malacañang Pitch',
    prompt:
      "You get a rare 15-minute slot with the President and the economic managers. They're willing to spend political capital on one flagship energy push this year. What do you put on the table?",
    options: {
      A: 'A "Use-It-or-Lose-It" Market Reform—pruning speculative contract hoarding, running regular battery-storage auctions, and removing red tape so electric cooperatives can embrace rooftop solar and prosumers.',
      B: 'A full rewrite of EPIRA—replacing the 25-year-old "least-cost, centralized baseload" paradigm with a "most-benefit," circular, and democratically governed archipelagic energy system.',
      C: 'A Grid & Reserve Modernization Package—hardening transmission backbones, enforcing strict power plant maintenance schedules, and beefing up our national energy resiliency fund.',
    },
    horizonMap: { A: 'H2', B: 'H3', C: 'H1' },
  },
  {
    moveNumber: 5,
    phaseId: 'phase-1-5',
    timeMarker: 'Move 5 — Year Three',
    title: 'The Desk-Drawer Memo',
    prompt:
      "Your term is up, and you're leaving a handwritten note in the top drawer for the next DOE Secretary. What are you proudest of leaving behind?",
    options: {
      A: '"I\'m handing you a calm, reliable grid, lower price volatility, and a department whose rules investors and consumers can actually trust."',
      B: '"I built the bridges—the interagency data tools, the bankable storage pilots, and the clean auction pipelines that make the 2030 transition unstoppable."',
      C: '"I broke the old mental model—nobody in this building talks about \'megawatts at any cost\' anymore; energy is now treated as a shared, regenerative public good."',
    },
    horizonMap: { A: 'H1', B: 'H2', C: 'H3' },
  },
];

export const HORIZON_META: Record<
  HorizonKey,
  {
    code: HorizonKey;
    name: string;
    tagline: string;
    description: string;
    color: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
  }
> = {
  H1: {
    code: 'H1',
    name: 'Voice of Stability',
    tagline: 'Keep the lights on / protect what works',
    description:
      'Anchors reliability, institutional trust, affordability, and system continuity while navigating transition pressures.',
    color: '#A67A41',
    bgClass: 'bg-[#FAF5EE]',
    textClass: 'text-[#8A6332]',
    borderClass: 'border-[#E6D4BC]',
  },
  H2: {
    code: 'H2',
    name: 'Voice of Transition',
    tagline: 'Build the bridges / make change viable',
    description:
      'Designs practical market reforms, interagency tools, and bankable bridges that connect today’s grid to tomorrow’s possibilities.',
    color: '#004FFF',
    bgClass: 'bg-[#EFF4FF]',
    textClass: 'text-[#0040CC]',
    borderClass: 'border-[#C7DAFF]',
  },
  H3: {
    code: 'H3',
    name: 'Voice of Transformation',
    tagline: 'Imagine new paradigms / shift the system',
    description:
      'Challenges inherited mental models to pioneer community co-ownership, ecological justice, and regenerative energy futures.',
    color: '#006D77',
    bgClass: 'bg-[#EEF8F9]',
    textClass: 'text-[#00575F]',
    borderClass: 'border-[#BFE3E6]',
  },
};

export const REFLECTION_COLUMNS: {
  key: ReflectionColumn;
  title: string;
  placeholder: string;
  accent: string;
}[] = [
  {
    key: 'changing',
    title: 'What has been changing about REI PH in 2026?',
    placeholder: 'Shifts in coalition energy, partnerships, or influence...',
    accent: '#004FFF',
  },
  {
    key: 'moreOf',
    title: 'What would you like to see more of?',
    placeholder: 'Strengths, collaborations, or moments to amplify...',
    accent: '#006D77',
  },
  {
    key: 'differently',
    title: 'What would you like to see done differently?',
    placeholder: 'Friction points, governance habits, or ways of working...',
    accent: '#A67A41',
  },
  {
    key: 'missing',
    title: 'What are we missing?',
    placeholder: 'Blind spots, unheard voices, or emerging 2027 realities...',
    accent: '#192B41',
  },
];

export const DEFAULT_H1_SUMMARY = '';

export const MAX_PARTICIPANTS = 20;

export interface HorizonExplainerCard {
  code: HorizonKey;
  heading: string;
  timeframe: string;
  coreRole: string;
  doeHotSeat: string;
  inReiPh: string;
  blindSpotTip: string;
}

export const HORIZON_EXPLAINER_CARDS: HorizonExplainerCard[] = [
  {
    code: 'H1',
    heading: 'Horizon 1 — The Voice of Stability',
    timeframe: 'Now / Business As Usual',
    coreRole:
      'Keeps the lights on, protects credibility, manages operational risk, and identifies the vital Elements to Keep as systems change.',
    doeHotSeat:
      'Focused on grid reliability, reserve margins, statutory compliance, and shielding households from immediate bill shock.',
    inReiPh: 'Safeguards consortium trust, core governance, and proven standards.',
    blindSpotTip:
      'Watch out for dismissing H3 ideas too early—ask what safeguards would make a bold 2030 vision operationally trustworthy.',
  },
  {
    code: 'H2',
    heading: 'Horizon 2 — The Voice of Transition',
    timeframe: 'Near Future / Emerging',
    coreRole:
      "Builds practical bridges between today's reality and tomorrow's vision—turning bold ideas into bankable, workable pilots and policy reforms.",
    doeHotSeat:
      'Cleared stalled contracts, built interagency mapping tools, and brokered workable compromises under pressure.',
    inReiPh:
      'Drives prototypes like RE Compass, co-ownership models, and interagency alignment.',
    blindSpotTip:
      'Ensure your H2 bridges lead toward H3 transformation rather than merely extending business-as-usual.',
  },
  {
    code: 'H3',
    heading: 'Horizon 3 — The Voice of Transformation',
    timeframe: 'Far Future / New Paradigms',
    coreRole:
      'Spots early Seeds of Change and imagines fundamentally new, regenerative paradigms—refusing to settle for incremental fixes.',
    doeHotSeat:
      'Challenged the "least-cost, top-down" mental model and championed community-owned, regenerative energy governance.',
    inReiPh:
      'Holds our 2030 North Star of a socially just and ecologically safe energy transition.',
    blindSpotTip:
      'Partner closely with H1 and H2 voices so your 2030 North Star translates into credible, durable institutional bridges.',
  },
];

export type VoicePairingKey =
  | 'H1-H2'
  | 'H1-H3'
  | 'H2-H1'
  | 'H2-H3'
  | 'H3-H1'
  | 'H3-H2';

export interface VoicePairingWriteup {
  key: VoicePairingKey;
  primary: HorizonKey;
  secondary: HorizonKey;
  leastUsed: HorizonKey;
  archetype: string;
  headline: string;
  whatItMeans: string;
  reiPhSuperpower: string;
  stretchVoiceNote: string;
  reflectionPrompt: string;
}

export const VOICE_PAIRING_WRITEUPS: Record<VoicePairingKey, VoicePairingWriteup> = {
  'H1-H2': {
    key: 'H1-H2',
    primary: 'H1',
    secondary: 'H2',
    leastUsed: 'H3',
    archetype: 'The Grounded Bridge-Builder',
    headline: 'Stability first, Transition second',
    whatItMeans:
      'You lead by protecting what keeps the system credible, reliable, and fair for everyday households—then look for practical, workable reforms to modernize it without breaking trust. You naturally ask: "Will this actually hold up on Monday morning, and how do we get regulators and utilities on board?"',
    reiPhSuperpower:
      'You keep REI PH anchored in institutional reality—turning ambitious coalition goals into credible policy language that DOE, ERC, utilities, and investors take seriously.',
    stretchVoiceNote:
      'Because Transformation (H3) is your least-used voice, you may feel cautious when conversations leap straight to bold 2030 paradigm shifts. Today, lean into H3 teammates to test what becomes possible if we don’t treat today’s rules as permanent.',
    reflectionPrompt:
      'Which elements of today’s energy system are truly worth protecting into 2030—and which ones are holding back a just transition?',
  },
  'H1-H3': {
    key: 'H1-H3',
    primary: 'H1',
    secondary: 'H3',
    leastUsed: 'H2',
    archetype: 'The Visionary Steward',
    headline: 'Stability first, Transformation second',
    whatItMeans:
      'You hold a rare creative tension: you care deeply about keeping the lights on and safeguarding communities from immediate harm today, while simultaneously carrying a bold, uncompromising vision of a transformed 2030 energy system. You see both what must not break right now and why business-as-usual cannot last.',
    reiPhSuperpower:
      'You unite operational credibility with moral ambition—showing partners that a socially just, ecologically safe 2030 grid is not idealistic fluff, but the only durable path to real energy security.',
    stretchVoiceNote:
      'Because Transition (H2) is your least-used voice, you may feel frustrated by messy incremental compromises in the middle. Partner closely with H2 voices to translate your sharp H1 realism and H3 North Star into bankable pilots and interagency bridges.',
    reflectionPrompt:
      'How can your organization’s credibility on today’s grid realities open the door for REI PH’s boldest 2030 transformation?',
  },
  'H2-H1': {
    key: 'H2-H1',
    primary: 'H2',
    secondary: 'H1',
    leastUsed: 'H3',
    archetype: 'The Pragmatic Modernizer',
    headline: 'Transition first, Stability second',
    whatItMeans:
      'Your instinct is to spot bottlenecks—stalled permits, misaligned agencies, missing data tools—and build practical bridges that make clean energy work reliably right now. You pair entrepreneurial problem-solving with a strong respect for grid stability and consumer protection.',
    reiPhSuperpower:
      'You are the coalition’s master problem-solver—translating complex grid, market, and governance frictions into concrete reforms like interagency mapping, storage rules, and workable safeguards.',
    stretchVoiceNote:
      'Because Transformation (H3) is your least-used voice, watch out for H2 innovations getting captured by business-as-usual. Pair with H3 voices today to make sure the bridges you build actually lead to a regenerative 2030 system.',
    reflectionPrompt:
      'Which 2026–2027 transition bridge would unlock the biggest leap toward REI PH’s 2030 ambition rather than just patching the status quo?',
  },
  'H2-H3': {
    key: 'H2-H3',
    primary: 'H2',
    secondary: 'H3',
    leastUsed: 'H1',
    archetype: 'The Catalytic Architect',
    headline: 'Transition first, Transformation second',
    whatItMeans:
      'You energize change by designing next-generation prototypes, coalitions, and market rules explicitly aimed at shifting the underlying paradigm. You don’t just want incremental tweaks—you build stepping stones that make a regenerative, community-centered 2030 energy future inevitable.',
    reiPhSuperpower:
      'You connect visionary 2030 ideas to actionable coalition experiments—like RE Compass, community co-ownership pilots, and responsible siting standards that prove the future works today.',
    stretchVoiceNote:
      'Because Stability (H1) is your least-used voice, you may move faster than risk-averse institutions or utilities can absorb. Partner with H1 voices to stress-test reliability, legal durability, and public trust.',
    reflectionPrompt:
      'What breakthrough prototype or coalition standard in 2030 would prove that socially just, ecologically safe energy is the new normal?',
  },
  'H3-H1': {
    key: 'H3-H1',
    primary: 'H3',
    secondary: 'H1',
    leastUsed: 'H2',
    archetype: 'The Anchored Pioneer',
    headline: 'Transformation first, Stability second',
    whatItMeans:
      'You lead with a clear, courageous 2030 North Star—challenging inherited "megawatts at any cost" assumptions—while staying fiercely grounded in protecting people, rights, and essential services from disruption along the way. You refuse to trade away either justice or reliability.',
    reiPhSuperpower:
      'You keep REI PH courageous and principled—ensuring our 2030 strategy aims for true systemic transformation while honoring frontline communities’ immediate needs for affordable, dependable power.',
    stretchVoiceNote:
      'Because Transition (H2) is your least-used voice, the tactical middle ground of regulatory mechanics and phased pilots can feel slow. Lean on H2 allies to engineer the step-by-step pathways between today and your 2030 vision.',
    reflectionPrompt:
      'What sacred cow in Philippine energy planning must REI PH help retire by 2030—and what community safeguard must stay non-negotiable?',
  },
  'H3-H2': {
    key: 'H3-H2',
    primary: 'H3',
    secondary: 'H2',
    leastUsed: 'H1',
    archetype: 'The Systems Pathfinder',
    headline: 'Transformation first, Transition second',
    whatItMeans:
      'You naturally scan the horizon for early seeds of a regenerative, democratic energy future—and immediately look for innovative collaborations and policy levers to accelerate them. You inspire others to imagine beyond inherited constraints and build toward 2030 boldly.',
    reiPhSuperpower:
      'You stretch the entire Steering Committee’s imagination—preventing REI PH from settling for small fixes and helping the coalition name a truly transformative 2030 ambition.',
    stretchVoiceNote:
      'Because Stability (H1) is your least-used voice, operational constraints, reserve margins, and investor jitters can feel like unnecessary brakes. Invite H1 teammates to help fortify your boldest ideas so they endure.',
    reflectionPrompt:
      'If REI PH succeeds beyond expectations by 2030, what new story about energy, communities, and nature will the Philippines be telling?',
  },
};

export function createInitialPuzzleTiles(): Record<PuzzleOrg, PuzzleTile> {
  const tiles = {} as Record<PuzzleOrg, PuzzleTile>;
  for (const org of PUZZLE_ORGS) {
    tiles[org] = {
      org,
      roleText: '',
      lastEditedBy: '',
      updatedAt: 0,
    };
  }
  return tiles;
}

export function createEmptySessionState(): SessionState {
  return {
    sessionId: 'rei-ph-2026-12-09',
    activePhase: 'phase-0',
    timer: {
      secondsRemaining: 5 * 60,
      durationSeconds: 5 * 60,
      isRunning: false,
      lastUpdatedAt: Date.now(),
    },
    participants: [],
    h1Summary: DEFAULT_H1_SUMMARY,
    h1PreReadUrl: '',
    reflections: [],
    pairs: [],
    broadcastPairId: null,
    puzzleTiles: createInitialPuzzleTiles(),
    collabLinks: [],
    collabLinksUnlocked: true,
    missingPieces: [],
    syncHorizonFocus: false,
    focusedHorizon: null,
    updatedAt: Date.now(),
  };
}
