import { MOVES } from '@/data/workshopContent';
import type {
  AttendanceMode,
  HorizonKey,
  MoveNumber,
  MoveRanking,
  NewsPair,
  Participant,
  VoiceProfile,
} from '@/types/workshop';

/**
 * Computes H1, H2, and H3 totals from a participant's 5-move rankings.
 * Scoring weights per move: 1st = 2 pts, 2nd = 1 pt, 3rd = 0 pts (15 pts max total).
 * Tie-breaker: the voice ranked higher in Move 3 (The Senate Hearing) wins.
 */
export function computeVoiceProfile(
  rankings: Partial<Record<MoveNumber, MoveRanking>>
): VoiceProfile {
  const scores: Record<HorizonKey, number> = { H1: 0, H2: 0, H3: 0 };
  const move3Score: Record<HorizonKey, number> = { H1: 0, H2: 0, H3: 0 };
  let completedMoves = 0;

  for (const move of MOVES) {
    const rank = rankings[move.moveNumber];
    if (!rank || rank.length !== 3) continue;
    completedMoves += 1;
    const weights = [2, 1, 0];
    rank.forEach((optKey, idx) => {
      const horizon = move.horizonMap[optKey];
      const pts = weights[idx] ?? 0;
      scores[horizon] += pts;
      if (move.moveNumber === 3) {
        move3Score[horizon] = pts;
      }
    });
  }

  let tieBrokenByMove3 = false;
  const horizons: HorizonKey[] = ['H1', 'H2', 'H3'];
  const sorted = [...horizons].sort((a, b) => {
    if (scores[b] !== scores[a]) return scores[b] - scores[a];
    if (move3Score[b] !== move3Score[a]) {
      tieBrokenByMove3 = true;
      return move3Score[b] - move3Score[a];
    }
    return a.localeCompare(b);
  });

  return {
    h1: scores.H1,
    h2: scores.H2,
    h3: scores.H3,
    primary: sorted[0],
    secondary: sorted[1],
    leastUsed: sorted[2],
    completedMoves,
    tieBrokenByMove3,
  };
}

/**
 * "Last-In, First-On-Mic" speaker queue:
 * Reverse arrival order (latest joinedAt first), alternating Online and In-Room speakers.
 * Participants marked 'grace' are shifted down by their graceCount; 'spoken' appear at the end.
 */
export function buildSpeakerQueue(participants: Participant[]): Participant[] {
  const active = participants.filter((p) => p.spokenStatus !== 'spoken');
  const spoken = participants
    .filter((p) => p.spokenStatus === 'spoken')
    .sort((a, b) => b.joinedAt - a.joinedAt);

  const online = active
    .filter((p) => p.attendance === 'Online')
    .sort((a, b) => {
      if (a.graceCount !== b.graceCount) return a.graceCount - b.graceCount;
      return b.joinedAt - a.joinedAt;
    });

  const inRoom = active
    .filter((p) => p.attendance === 'In-Room')
    .sort((a, b) => {
      if (a.graceCount !== b.graceCount) return a.graceCount - b.graceCount;
      return b.joinedAt - a.joinedAt;
    });

  const interleaved: Participant[] = [];
  // Start with whichever attendance group has the absolute latest arrival
  let pickOnlineFirst = true;
  if (online.length > 0 && inRoom.length > 0) {
    pickOnlineFirst = online[0].joinedAt >= inRoom[0].joinedAt;
  } else if (inRoom.length > 0) {
    pickOnlineFirst = false;
  }

  let oi = 0;
  let ri = 0;
  let turnOnline = pickOnlineFirst;

  while (oi < online.length || ri < inRoom.length) {
    if (turnOnline && oi < online.length) {
      interleaved.push(online[oi++]);
    } else if (!turnOnline && ri < inRoom.length) {
      interleaved.push(inRoom[ri++]);
    } else if (oi < online.length) {
      interleaved.push(online[oi++]);
    } else if (ri < inRoom.length) {
      interleaved.push(inRoom[ri++]);
    }
    turnOnline = !turnOnline;
  }

  return [...interleaved, ...spoken];
}

function pairComplementarityScore(
  a: Participant,
  b: Participant,
  profiles: Map<string, VoiceProfile>
): number {
  let score = 0;
  if (a.organization !== b.organization) {
    score += 100;
  }
  const pa = profiles.get(a.id)?.primary ?? 'H2';
  const pb = profiles.get(b.id)?.primary ?? 'H2';
  if (pa !== pb) {
    // H1 + H3 is the richest creative tension
    if ((pa === 'H1' && pb === 'H3') || (pa === 'H3' && pb === 'H1')) {
      score += 50;
    } else {
      score += 35;
    }
  }
  return score;
}

function pairGroup(
  group: Participant[],
  attendance: AttendanceMode,
  profiles: Map<string, VoiceProfile>,
  startingRoomNumber: number
): NewsPair[] {
  const remaining = [...group];
  const pairs: NewsPair[] = [];
  let roomNumber = startingRoomNumber;

  while (remaining.length >= 2) {
    const first = remaining.shift()!;
    let bestIdx = 0;
    let bestScore = -1;

    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];
      const sc = pairComplementarityScore(first, candidate, profiles);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = i;
      }
    }

    const second = remaining.splice(bestIdx, 1)[0];
    pairs.push({
      id: `pair-${attendance.toLowerCase()}-${roomNumber}`,
      roomNumber,
      attendance,
      memberIds: [first.id, second.id],
      headline: '',
      whatHadToHappen: '',
      howReiHelps: '',
      drawingDataUrl: null,
      visualDescription: '',
      useTextVisual: false,
      updatedAt: Date.now(),
    });
    roomNumber += 1;
  }

  // If an odd participant remains in this attendance group, add to the last pair as a trio
  if (remaining.length === 1) {
    if (pairs.length > 0) {
      pairs[pairs.length - 1].memberIds.push(remaining[0].id);
    } else {
      pairs.push({
        id: `pair-${attendance.toLowerCase()}-${roomNumber}`,
        roomNumber,
        attendance,
        memberIds: [remaining[0].id],
        headline: '',
        whatHadToHappen: '',
        howReiHelps: '',
        drawingDataUrl: null,
        visualDescription: '',
        useTextVisual: false,
        updatedAt: Date.now(),
      });
    }
  }

  return pairs;
}

/**
 * Generates balanced pairs matching:
 * 1. Same attendance mode (In-Room with In-Room, Online with Online)
 * 2. Different organizations
 * 3. Complementary Primary Horizon Voices (H1+H3 preferred, then H2+H3 / H1+H2)
 */
export function generateBalancedPairs(participants: Participant[]): NewsPair[] {
  const profiles = new Map<string, VoiceProfile>();
  for (const p of participants) {
    profiles.set(p.id, computeVoiceProfile(p.rankings));
  }

  const inRoom = participants.filter((p) => p.attendance === 'In-Room');
  const online = participants.filter((p) => p.attendance === 'Online');

  const inRoomPairs = pairGroup(inRoom, 'In-Room', profiles, 1);
  const onlinePairs = pairGroup(online, 'Online', profiles, inRoomPairs.length + 1);

  return [...inRoomPairs, ...onlinePairs];
}
