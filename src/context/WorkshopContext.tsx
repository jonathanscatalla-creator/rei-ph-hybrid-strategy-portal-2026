'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  createEmptySessionState,
  createInitialPuzzleTiles,
  MAX_PARTICIPANTS,
  PHASES,
} from '@/data/workshopContent';
import {
  createRealtimeBridge,
  getSyncMode,
  loadLocalSessionState,
  type RealtimeBridge,
  type SyncMode,
} from '@/lib/realtimeStore';
import { generateBalancedPairs } from '@/lib/scoring';
import type {
  AttendanceMode,
  HorizonKey,
  MoveNumber,
  MoveRanking,
  NewsPair,
  Organization,
  Participant,
  PhaseId,
  PuzzleOrg,
  ReflectionColumn,
  SessionState,
} from '@/types/workshop';

const PARTICIPANT_ID_KEY = 'rei_ph_participant_id_v2';

export type JoinSessionResult =
  | { ok: true; participant: Participant }
  | { ok: false; reason: 'capacity_full' };

interface WorkshopContextValue {
  state: SessionState;
  syncMode: SyncMode;
  hydrated: boolean;
  currentParticipantId: string | null;
  currentParticipant: Participant | null;
  maxParticipants: number;
  isSessionFull: boolean;
  remainingSeats: number;
  // Participant actions
  joinSession: (payload: {
    nickname: string;
    organization: Organization;
    attendance: AttendanceMode;
  }) => JoinSessionResult;
  leaveParticipantIdentity: () => void;
  saveMoveRanking: (
    participantId: string,
    moveNumber: MoveNumber,
    ranking: MoveRanking,
    lock?: boolean
  ) => void;
  addReflection: (payload: {
    column: ReflectionColumn;
    text: string;
    authorName: string;
    authorOrg: Organization;
    isAnonymous: boolean;
  }) => void;
  updatePair: (pairId: string, patch: Partial<NewsPair>) => void;
  updatePuzzleTile: (org: PuzzleOrg, roleText: string, editedBy: string) => void;
  addCollabLink: (orgs: PuzzleOrg[], label: string, createdBy: string) => void;
  removeCollabLink: (linkId: string) => void;
  addMissingPiece: (text: string, authorName: string, authorOrg: Organization) => void;
  // Facilitator actions
  setActivePhase: (phase: PhaseId) => void;
  advancePhase: () => void;
  toggleTimer: () => void;
  adjustTimer: (deltaSeconds: number) => void;
  resetTimerForPhase: (phase?: PhaseId) => void;
  removeParticipant: (participantId: string) => void;
  setFocusedHorizon: (horizon: HorizonKey | null) => void;
  toggleSyncHorizonFocus: () => void;
  toggleStarReflection: (reflectionId: string) => void;
  setReflectionCluster: (reflectionId: string, clusterTag: string) => void;
  updateH1Config: (summary: string, preReadUrl: string) => void;
  autoGeneratePairs: () => void;
  moveParticipantToPair: (participantId: string, targetPairId: string) => void;
  setBroadcastPair: (pairId: string | null) => void;
  toggleCollabLinksUnlocked: () => void;
  clearBoard: () => void;
  resetSignUps: () => void;
  resetEntireSession: () => void;
}

const WorkshopContext = createContext<WorkshopContextValue | null>(null);

export function WorkshopProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SessionState>(() => createEmptySessionState());
  const [hydrated, setHydrated] = useState(false);
  const [currentParticipantId, setCurrentParticipantId] = useState<string | null>(null);
  const bridgeRef = useRef<RealtimeBridge | null>(null);
  const syncMode = useMemo(() => getSyncMode(), []);

  useEffect(() => {
    const initialLocal = loadLocalSessionState();
    setState(initialLocal);
    if (typeof window !== 'undefined') {
      const savedId = window.localStorage.getItem(PARTICIPANT_ID_KEY);
      if (savedId) setCurrentParticipantId(savedId);
    }

    const bridge = createRealtimeBridge((remoteState) => {
      setState((prev) =>
        remoteState.updatedAt >= prev.updatedAt ? remoteState : prev
      );
    });
    bridgeRef.current = bridge;

    bridge.fetchLatest().then((latest) => {
      setState(latest);
      setHydrated(true);
    });

    return () => {
      bridge.destroy();
      bridgeRef.current = null;
    };
  }, []);

  const commit = useCallback((updater: (prev: SessionState) => SessionState) => {
    setState((prev) => {
      const next = { ...updater(prev), updatedAt: Date.now() };
      bridgeRef.current?.publish(next);
      return next;
    });
  }, []);

  // Local 1-second timer visual countdown synced to timer.lastUpdatedAt
  useEffect(() => {
    if (!state.timer.isRunning) return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (!prev.timer.isRunning) return prev;
        const nextSec = Math.max(0, prev.timer.secondsRemaining - 1);
        return {
          ...prev,
          timer: {
            ...prev.timer,
            secondsRemaining: nextSec,
            isRunning: nextSec > 0,
            lastUpdatedAt: Date.now(),
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.timer.isRunning]);

  const currentParticipant = useMemo(
    () => state.participants.find((p) => p.id === currentParticipantId) ?? null,
    [state.participants, currentParticipantId]
  );

  const isSessionFull = state.participants.length >= MAX_PARTICIPANTS;
  const remainingSeats = Math.max(0, MAX_PARTICIPANTS - state.participants.length);

  const joinSession = useCallback(
    ({
      nickname,
      organization,
      attendance,
    }: {
      nickname: string;
      organization: Organization;
      attendance: AttendanceMode;
    }): JoinSessionResult => {
      if (state.participants.length >= MAX_PARTICIPANTS) {
        return { ok: false, reason: 'capacity_full' };
      }

      const id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const newParticipant: Participant = {
        id,
        nickname: nickname.trim(),
        organization,
        attendance,
        joinedAt: Date.now(),
        rankings: {},
        lockedMoves: [],
      };

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(PARTICIPANT_ID_KEY, id);
      }
      setCurrentParticipantId(id);

      commit((prev) => {
        if (prev.participants.length >= MAX_PARTICIPANTS) return prev;
        return {
          ...prev,
          participants: [...prev.participants, newParticipant],
        };
      });

      return { ok: true, participant: newParticipant };
    },
    [commit, state.participants.length]
  );

  const leaveParticipantIdentity = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(PARTICIPANT_ID_KEY);
    }
    setCurrentParticipantId(null);
  }, []);

  const saveMoveRanking = useCallback(
    (
      participantId: string,
      moveNumber: MoveNumber,
      ranking: MoveRanking,
      lock = false
    ) => {
      commit((prev) => ({
        ...prev,
        participants: prev.participants.map((p) => {
          if (p.id !== participantId) return p;
          const lockedMoves =
            lock && !p.lockedMoves.includes(moveNumber)
              ? [...p.lockedMoves, moveNumber]
              : p.lockedMoves;
          return {
            ...p,
            rankings: {
              ...p.rankings,
              [moveNumber]: ranking,
            },
            lockedMoves,
          };
        }),
      }));
    },
    [commit]
  );

  const addReflection = useCallback(
    (payload: {
      column: ReflectionColumn;
      text: string;
      authorName: string;
      authorOrg: Organization;
      isAnonymous: boolean;
    }) => {
      const id = `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      commit((prev) => ({
        ...prev,
        reflections: [
          {
            id,
            column: payload.column,
            text: payload.text.trim(),
            authorName: payload.isAnonymous ? 'Anonymous' : payload.authorName,
            authorOrg: payload.authorOrg,
            isAnonymous: payload.isAnonymous,
            starred: false,
            createdAt: Date.now(),
          },
          ...prev.reflections,
        ],
      }));
    },
    [commit]
  );

  const updatePair = useCallback(
    (pairId: string, patch: Partial<NewsPair>) => {
      commit((prev) => ({
        ...prev,
        pairs: prev.pairs.map((pair) =>
          pair.id === pairId
            ? { ...pair, ...patch, updatedAt: Date.now() }
            : pair
        ),
      }));
    },
    [commit]
  );

  const updatePuzzleTile = useCallback(
    (org: PuzzleOrg, roleText: string, editedBy: string) => {
      commit((prev) => ({
        ...prev,
        puzzleTiles: {
          ...prev.puzzleTiles,
          [org]: {
            org,
            roleText,
            lastEditedBy: editedBy,
            updatedAt: Date.now(),
          },
        },
      }));
    },
    [commit]
  );

  const addCollabLink = useCallback(
    (orgs: PuzzleOrg[], label: string, createdBy: string) => {
      if (orgs.length < 2 || !label.trim()) return;
      const id = `link-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      commit((prev) => ({
        ...prev,
        collabLinks: [
          ...prev.collabLinks,
          {
            id,
            orgs,
            label: label.trim(),
            createdBy,
            createdAt: Date.now(),
          },
        ],
      }));
    },
    [commit]
  );

  const removeCollabLink = useCallback(
    (linkId: string) => {
      commit((prev) => ({
        ...prev,
        collabLinks: prev.collabLinks.filter((l) => l.id !== linkId),
      }));
    },
    [commit]
  );

  const addMissingPiece = useCallback(
    (text: string, authorName: string, authorOrg: Organization) => {
      if (!text.trim()) return;
      const id = `mp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      commit((prev) => ({
        ...prev,
        missingPieces: [
          {
            id,
            text: text.trim(),
            authorName,
            authorOrg,
            createdAt: Date.now(),
          },
          ...prev.missingPieces,
        ],
      }));
    },
    [commit]
  );

  // Facilitator controls
  const setActivePhase = useCallback(
    (phase: PhaseId) => {
      const def = PHASES.find((p) => p.id === phase);
      const seconds = (def?.defaultMinutes ?? 10) * 60;
      commit((prev) => ({
        ...prev,
        activePhase: phase,
        broadcastPairId: phase === 'phase-4' ? prev.broadcastPairId : null,
        timer: {
          secondsRemaining: seconds,
          durationSeconds: seconds,
          isRunning: false,
          lastUpdatedAt: Date.now(),
        },
      }));
    },
    [commit]
  );

  const advancePhase = useCallback(() => {
    commit((prev) => {
      const idx = PHASES.findIndex((p) => p.id === prev.activePhase);
      const nextPhase = PHASES[Math.min(idx + 1, PHASES.length - 1)];
      const seconds = nextPhase.defaultMinutes * 60;
      return {
        ...prev,
        activePhase: nextPhase.id,
        timer: {
          secondsRemaining: seconds,
          durationSeconds: seconds,
          isRunning: false,
          lastUpdatedAt: Date.now(),
        },
      };
    });
  }, [commit]);

  const toggleTimer = useCallback(() => {
    commit((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        isRunning: !prev.timer.isRunning,
        lastUpdatedAt: Date.now(),
      },
    }));
  }, [commit]);

  const adjustTimer = useCallback(
    (deltaSeconds: number) => {
      commit((prev) => {
        const nextSec = Math.max(0, prev.timer.secondsRemaining + deltaSeconds);
        return {
          ...prev,
          timer: {
            ...prev.timer,
            secondsRemaining: nextSec,
            durationSeconds: Math.max(prev.timer.durationSeconds, nextSec),
            lastUpdatedAt: Date.now(),
          },
        };
      });
    },
    [commit]
  );

  const resetTimerForPhase = useCallback(
    (phase?: PhaseId) => {
      commit((prev) => {
        const target = phase ?? prev.activePhase;
        const def = PHASES.find((p) => p.id === target);
        const seconds = (def?.defaultMinutes ?? 10) * 60;
        return {
          ...prev,
          timer: {
            secondsRemaining: seconds,
            durationSeconds: seconds,
            isRunning: false,
            lastUpdatedAt: Date.now(),
          },
        };
      });
    },
    [commit]
  );

  const toggleStarReflection = useCallback(
    (reflectionId: string) => {
      commit((prev) => ({
        ...prev,
        reflections: prev.reflections.map((r) =>
          r.id === reflectionId ? { ...r, starred: !r.starred } : r
        ),
      }));
    },
    [commit]
  );

  const setReflectionCluster = useCallback(
    (reflectionId: string, clusterTag: string) => {
      commit((prev) => ({
        ...prev,
        reflections: prev.reflections.map((r) =>
          r.id === reflectionId
            ? { ...r, clusterTag: clusterTag.trim() || undefined }
            : r
        ),
      }));
    },
    [commit]
  );

  const updateH1Config = useCallback(
    (summary: string, preReadUrl: string) => {
      commit((prev) => ({
        ...prev,
        h1Summary: summary,
        h1PreReadUrl: preReadUrl,
      }));
    },
    [commit]
  );

  const autoGeneratePairs = useCallback(() => {
    commit((prev) => ({
      ...prev,
      pairs: generateBalancedPairs(prev.participants),
      broadcastPairId: null,
    }));
  }, [commit]);

  const moveParticipantToPair = useCallback(
    (participantId: string, targetPairId: string) => {
      commit((prev) => ({
        ...prev,
        pairs: prev.pairs.map((pair) => {
          const without = pair.memberIds.filter((id) => id !== participantId);
          if (pair.id === targetPairId) {
            return { ...pair, memberIds: [...without, participantId] };
          }
          return { ...pair, memberIds: without };
        }),
      }));
    },
    [commit]
  );

  const setBroadcastPair = useCallback(
    (pairId: string | null) => {
      commit((prev) => ({
        ...prev,
        broadcastPairId: pairId,
      }));
    },
    [commit]
  );

  const removeParticipant = useCallback(
    (participantId: string) => {
      commit((prev) => ({
        ...prev,
        participants: prev.participants.filter((p) => p.id !== participantId),
        pairs: prev.pairs.map((pair) => ({
          ...pair,
          memberIds: pair.memberIds.filter((id) => id !== participantId),
        })),
      }));
      if (currentParticipantId === participantId) {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(PARTICIPANT_ID_KEY);
        }
        setCurrentParticipantId(null);
      }
    },
    [commit, currentParticipantId]
  );

  const setFocusedHorizon = useCallback(
    (horizon: HorizonKey | null) => {
      commit((prev) => ({
        ...prev,
        focusedHorizon: horizon,
      }));
    },
    [commit]
  );

  const toggleSyncHorizonFocus = useCallback(() => {
    commit((prev) => ({
      ...prev,
      syncHorizonFocus: !prev.syncHorizonFocus,
    }));
  }, [commit]);

  const toggleCollabLinksUnlocked = useCallback(() => {
    commit((prev) => ({
      ...prev,
      collabLinksUnlocked: !prev.collabLinksUnlocked,
    }));
  }, [commit]);

  const clearBoard = useCallback(() => {
    commit((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => ({
        ...p,
        rankings: {},
        lockedMoves: [],
      })),
      reflections: [],
      pairs: [],
      broadcastPairId: null,
      puzzleTiles: createInitialPuzzleTiles(),
      collabLinks: [],
      missingPieces: [],
      focusedHorizon: null,
    }));
  }, [commit]);

  const resetSignUps = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(PARTICIPANT_ID_KEY);
    }
    setCurrentParticipantId(null);
    commit((prev) => ({
      ...prev,
      activePhase: 'phase-0',
      participants: [],
      pairs: [],
      broadcastPairId: null,
      timer: {
        secondsRemaining: 5 * 60,
        durationSeconds: 5 * 60,
        isRunning: false,
        lastUpdatedAt: Date.now(),
      },
    }));
  }, [commit]);

  const resetEntireSession = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(PARTICIPANT_ID_KEY);
    }
    setCurrentParticipantId(null);
    commit(() => createEmptySessionState());
  }, [commit]);

  // Clear stale local participant ID if facilitator resets sign-ups or removes this seat
  useEffect(() => {
    if (hydrated && currentParticipantId && !currentParticipant) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(PARTICIPANT_ID_KEY);
      }
      setCurrentParticipantId(null);
    }
  }, [hydrated, currentParticipantId, currentParticipant]);

  const value: WorkshopContextValue = {
    state,
    syncMode,
    hydrated,
    currentParticipantId,
    currentParticipant,
    maxParticipants: MAX_PARTICIPANTS,
    isSessionFull,
    remainingSeats,
    joinSession,
    leaveParticipantIdentity,
    saveMoveRanking,
    addReflection,
    updatePair,
    updatePuzzleTile,
    addCollabLink,
    removeCollabLink,
    addMissingPiece,
    setActivePhase,
    advancePhase,
    toggleTimer,
    adjustTimer,
    resetTimerForPhase,
    removeParticipant,
    setFocusedHorizon,
    toggleSyncHorizonFocus,
    toggleStarReflection,
    setReflectionCluster,
    updateH1Config,
    autoGeneratePairs,
    moveParticipantToPair,
    setBroadcastPair,
    toggleCollabLinksUnlocked,
    clearBoard,
    resetSignUps,
    resetEntireSession,
  };

  return (
    <WorkshopContext.Provider value={value}>
      {children}
    </WorkshopContext.Provider>
  );
}

export function useWorkshop() {
  const ctx = useContext(WorkshopContext);
  if (!ctx) {
    throw new Error('useWorkshop must be used within a WorkshopProvider');
  }
  return ctx;
}
