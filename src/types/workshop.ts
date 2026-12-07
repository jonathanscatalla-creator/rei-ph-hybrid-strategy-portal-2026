export type Organization =
  | 'Forum for the Future'
  | 'The CentRE'
  | 'ICSC'
  | 'FES Philippines'
  | 'Oxfam Pilipinas'
  | 'Business & Human Rights Resource Centre (BHRRC)'
  | 'Ocean Energy Pathway (OEP)'
  | 'Secretariat / Guest';

export type PuzzleOrg = Exclude<Organization, 'Secretariat / Guest'>;

export type AttendanceMode = 'In-Room' | 'Online';

export type HorizonKey = 'H1' | 'H2' | 'H3';

export type OptionKey = 'A' | 'B' | 'C';

export type MoveNumber = 1 | 2 | 3 | 4 | 5;

/** Ordered tuple: [1st choice, 2nd choice, 3rd choice] */
export type MoveRanking = [OptionKey, OptionKey, OptionKey];

export type PhaseId =
  | 'phase-0'
  | 'phase-1-1'
  | 'phase-1-2'
  | 'phase-1-3'
  | 'phase-1-4'
  | 'phase-1-5'
  | 'phase-2'
  | 'phase-2b'
  | 'phase-3'
  | 'phase-4'
  | 'phase-5'
  | 'phase-6';

export type SpokenStatus = 'queued' | 'spoken' | 'grace';

export interface Participant {
  id: string;
  nickname: string;
  organization: Organization;
  attendance: AttendanceMode;
  joinedAt: number;
  rankings: Partial<Record<MoveNumber, MoveRanking>>;
  lockedMoves: MoveNumber[];
  spokenStatus: SpokenStatus;
  graceCount: number;
}

export interface VoiceProfile {
  h1: number;
  h2: number;
  h3: number;
  primary: HorizonKey;
  secondary: HorizonKey;
  leastUsed: HorizonKey;
  completedMoves: number;
  tieBrokenByMove3: boolean;
}

export type ReflectionColumn = 'changing' | 'moreOf' | 'differently' | 'missing';

export interface ReflectionCard {
  id: string;
  column: ReflectionColumn;
  text: string;
  authorName: string;
  authorOrg: Organization;
  isAnonymous: boolean;
  starred: boolean;
  clusterTag?: string;
  createdAt: number;
}

export interface NewsPair {
  id: string;
  roomNumber: number;
  attendance: AttendanceMode;
  memberIds: string[];
  headline: string;
  whatHadToHappen: string;
  howReiHelps: string;
  drawingDataUrl: string | null;
  visualDescription: string;
  useTextVisual: boolean;
  updatedAt: number;
}

export interface PuzzleTile {
  org: PuzzleOrg;
  roleText: string;
  lastEditedBy: string;
  updatedAt: number;
}

export interface CollabLink {
  id: string;
  orgs: PuzzleOrg[];
  label: string;
  createdBy: string;
  createdAt: number;
}

export interface MissingPieceNote {
  id: string;
  text: string;
  authorName: string;
  authorOrg: Organization;
  createdAt: number;
}

export interface TimerState {
  secondsRemaining: number;
  durationSeconds: number;
  isRunning: boolean;
  lastUpdatedAt: number;
}

export interface SessionState {
  sessionId: string;
  activePhase: PhaseId;
  timer: TimerState;
  participants: Participant[];
  h1Summary: string;
  h1PreReadUrl: string;
  reflections: ReflectionCard[];
  pairs: NewsPair[];
  broadcastPairId: string | null;
  puzzleTiles: Record<PuzzleOrg, PuzzleTile>;
  collabLinks: CollabLink[];
  collabLinksUnlocked: boolean;
  missingPieces: MissingPieceNote[];
  syncHorizonFocus: boolean;
  focusedHorizon: HorizonKey | null;
  updatedAt: number;
}
