'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  ListOrdered,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { MOVES } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { MoveIllustration } from '@/components/illustrations/MoveIllustrations';
import type { MoveNumber, MoveRanking, OptionKey } from '@/types/workshop';

interface Phase1BlindCheckInProps {
  moveNumber: MoveNumber;
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

const RANK_LABELS: Record<'1' | '2' | '3', string> = {
  '1': '1st Choice',
  '2': '2nd Choice',
  '3': '3rd Choice',
};

const PERMUTATIONS: [OptionKey, OptionKey, OptionKey][] = [
  ['A', 'B', 'C'],
  ['A', 'C', 'B'],
  ['B', 'A', 'C'],
  ['B', 'C', 'A'],
  ['C', 'A', 'B'],
  ['C', 'B', 'A'],
];

/**
 * Deterministically jumbles the display order of the 3 options per participant and per move
 * so there is zero predictable pattern (e.g. Option A is never consistently linked to any horizon).
 */
function getJumbledOptionOrder(seed: string, moveNumber: MoveNumber): [OptionKey, OptionKey, OptionKey] {
  let hash = moveNumber * 37;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000003;
  }
  return PERMUTATIONS[Math.abs(hash) % PERMUTATIONS.length];
}

export function Phase1BlindCheckIn({
  moveNumber,
  role,
  projectorMode = false,
}: Phase1BlindCheckInProps) {
  const { state, currentParticipant, saveMoveRanking, advancePhase } = useWorkshop();
  const move = MOVES.find((m) => m.moveNumber === moveNumber) ?? MOVES[0];

  const existingRanking = currentParticipant?.rankings[moveNumber];
  const isLocked = currentParticipant?.lockedMoves.includes(moveNumber) ?? false;

  const initialOrder = useMemo(
    () =>
      getJumbledOptionOrder(
        role === 'participant' ? currentParticipant?.id ?? 'guest' : 'facilitator-stage',
        moveNumber
      ),
    [role, currentParticipant?.id, moveNumber]
  );

  // Visual stack order of the 3 canonical option keys
  const [cardOrder, setCardOrder] = useState<OptionKey[]>([...initialOrder]);
  // Rank number ('1' | '2' | '3' | '') assigned to each canonical option key
  const [rankInputs, setRankInputs] = useState<Record<OptionKey, string>>({
    A: '',
    B: '',
    C: '',
  });
  const [draggedKey, setDraggedKey] = useState<OptionKey | null>(null);
  const [dragOverKey, setDragOverKey] = useState<OptionKey | null>(null);
  const [validationMsg, setValidationMsg] = useState<string>('');

  useEffect(() => {
    const saved = currentParticipant?.rankings[moveNumber];
    if (saved && saved.length === 3) {
      setCardOrder([...saved]);
      setRankInputs({
        [saved[0]]: '1',
        [saved[1]]: '2',
        [saved[2]]: '3',
      } as Record<OptionKey, string>);
    } else {
      setCardOrder([...initialOrder]);
      setRankInputs({ A: '', B: '', C: '' });
    }
    setValidationMsg('');
  }, [moveNumber, currentParticipant?.id, currentParticipant?.rankings, initialOrder]);

  const applyStackOrderAsRanks = (nextOrder: OptionKey[]) => {
    setCardOrder(nextOrder);
    setRankInputs({
      [nextOrder[0]]: '1',
      [nextOrder[1]]: '2',
      [nextOrder[2]]: '3',
    } as Record<OptionKey, string>);
    setValidationMsg('');
  };

  const handleDropOnCard = (targetKey: OptionKey) => {
    if (isLocked || !draggedKey || draggedKey === targetKey) {
      setDraggedKey(null);
      setDragOverKey(null);
      return;
    }
    const next = [...cardOrder];
    const fromIdx = next.indexOf(draggedKey);
    const toIdx = next.indexOf(targetKey);
    if (fromIdx !== -1 && toIdx !== -1) {
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      applyStackOrderAsRanks(next);
    }
    setDraggedKey(null);
    setDragOverKey(null);
  };

  const handleMoveCardByButton = (key: OptionKey, direction: -1 | 1) => {
    if (isLocked) return;
    const idx = cardOrder.indexOf(key);
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= cardOrder.length) return;
    const next = [...cardOrder];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    applyStackOrderAsRanks(next);
  };

  const handleRankKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isLocked) return;
    const allowedControlKeys = [
      'Backspace',
      'Delete',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Enter',
    ];
    if (allowedControlKeys.includes(e.key) || e.metaKey || e.ctrlKey) {
      return;
    }
    if (!['1', '2', '3'].includes(e.key)) {
      e.preventDefault();
      setValidationMsg('Only the numbers 1, 2, or 3 are accepted.');
    }
  };

  const handleRankInputChange = (key: OptionKey, rawValue: string) => {
    if (isLocked) return;
    const trimmed = rawValue.trim();

    if (trimmed === '') {
      setRankInputs((prev) => ({ ...prev, [key]: '' }));
      setValidationMsg('');
      return;
    }

    // Take only the last typed character if user overwrites an existing digit
    const digit = trimmed.slice(-1);
    if (!['1', '2', '3'].includes(digit)) {
      setValidationMsg('Only the numbers 1, 2, or 3 are accepted.');
      return;
    }

    // Enforce uniqueness: each number 1, 2, 3 may only be entered once
    const alreadyUsedBy = (['A', 'B', 'C'] as OptionKey[]).find(
      (other) => other !== key && rankInputs[other] === digit
    );
    if (alreadyUsedBy) {
      setValidationMsg(
        `Number ${digit} is already used on another choice. Each number (1, 2, 3) can only be entered once.`
      );
      return;
    }

    setRankInputs((prev) => ({ ...prev, [key]: digit }));
    setValidationMsg('');
  };

  const handleReset = () => {
    if (isLocked) return;
    setCardOrder([...initialOrder]);
    setRankInputs({ A: '', B: '', C: '' });
    setValidationMsg('');
  };

  // Validate that {1, 2, 3} are each assigned exactly once
  const assignedValues = Object.values(rankInputs);
  const isRankingComplete =
    assignedValues.includes('1') &&
    assignedValues.includes('2') &&
    assignedValues.includes('3');

  const handleLockIn = () => {
    if (!currentParticipant || !isRankingComplete) return;
    const first = (['A', 'B', 'C'] as OptionKey[]).find((k) => rankInputs[k] === '1')!;
    const second = (['A', 'B', 'C'] as OptionKey[]).find((k) => rankInputs[k] === '2')!;
    const third = (['A', 'B', 'C'] as OptionKey[]).find((k) => rankInputs[k] === '3')!;
    saveMoveRanking(
      currentParticipant.id,
      moveNumber,
      [first, second, third] as MoveRanking,
      true
    );
  };

  const lockedCount = state.participants.filter((p) =>
    p.lockedMoves.includes(moveNumber)
  ).length;
  const totalParticipants = state.participants.length;
  const lockPercent =
    totalParticipants > 0 ? Math.round((lockedCount / totalParticipants) * 100) : 0;

  if (role === 'participant') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-5 sm:py-8 space-y-5">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#334155]">
          <span className="uppercase tracking-wider text-navy">{move.timeMarker}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-hairline text-navy">
            Move {moveNumber} of 5
          </span>
        </div>

        <div className="editorial-card overflow-hidden">
          <div className="p-4 sm:p-6 bg-cream/60 border-b border-hairline">
            <MoveIllustration moveNumber={moveNumber} className="w-full h-40 sm:h-48" />
          </div>

          <div className="p-5 sm:p-7">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy mb-2">
              {move.title}
            </h1>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed mb-5">
              {move.prompt}
            </p>

            {isLocked ? (
              <div className="rounded-xl border border-eco-teal/40 bg-[#EEF8F9] p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-eco-teal text-white flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-xl text-navy">
                  Move locked! Waiting for the Cabinet to finish...
                </h2>
                <p className="text-sm text-[#334155]">
                  {lockedCount} of {totalParticipants} Cabinet members locked in. Your screen will
                  advance automatically.
                </p>
                {existingRanking && (
                  <div className="pt-2 space-y-2 text-left max-w-xl mx-auto">
                    {existingRanking.map((opt, idx) => (
                      <div
                        key={opt}
                        className="rounded-lg bg-white border border-[#CBD5E1] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-navy"
                      >
                        <span className="font-extrabold px-2 py-0.5 rounded bg-navy text-white shrink-0">
                          {idx + 1}
                        </span>
                        <span className="leading-snug">{move.options[opt]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Clear Ranking Instructions */}
                <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 mb-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-navy">
                      <ListOrdered className="w-4 h-4 text-global-blue" />
                      How to Answer: Rank All 3 Choices (1 = 1st, 2 = 2nd, 3 = 3rd)
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 text-xs font-bold text-global-blue hover:underline"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] leading-snug">
                    <strong>Drag the cards</strong> (or use ↑ / ↓) to stack your 1st, 2nd, and 3rd
                    choice from top to bottom—<strong>OR type 1, 2, and 3</strong> into the rank
                    boxes (each number used once).
                  </p>
                </div>

                {validationMsg && (
                  <div
                    role="alert"
                    className="mb-3 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-bold text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationMsg}</span>
                  </div>
                )}

                {/* Draggable + Numeric Input Ranked Choice Cards */}
                <div className="space-y-3">
                  {cardOrder.map((canonicalKey, idx) => {
                    const currentVal = rankInputs[canonicalKey] ?? '';
                    const isRanked = currentVal === '1' || currentVal === '2' || currentVal === '3';
                    const isDropTarget = dragOverKey === canonicalKey && draggedKey !== canonicalKey;

                    return (
                      <div
                        key={canonicalKey}
                        draggable
                        onDragStart={() => setDraggedKey(canonicalKey)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverKey(canonicalKey);
                        }}
                        onDragLeave={() => setDragOverKey(null)}
                        onDragEnd={() => {
                          setDraggedKey(null);
                          setDragOverKey(null);
                        }}
                        onDrop={() => handleDropOnCard(canonicalKey)}
                        className={`rounded-xl border p-4 sm:p-5 transition-all bg-white ${
                          isDropTarget
                            ? 'border-global-blue ring-2 ring-global-blue/40 bg-[#EFF4FF]/40'
                            : isRanked
                              ? 'border-navy ring-1 ring-navy shadow-sm'
                              : 'border-[#CBD5E1] hover:border-navy'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Drag Handle & Up/Down Reorder Buttons */}
                          <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                            <span
                              className="cursor-grab active:cursor-grabbing text-[#475569] hover:text-navy p-0.5"
                              title="Drag to reorder stack"
                            >
                              <GripVertical className="w-4 h-4" />
                            </span>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveCardByButton(canonicalKey, -1)}
                              className="p-0.5 rounded hover:bg-cream text-[#334155] disabled:opacity-25"
                              title="Move up in stack"
                              aria-label="Move choice up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === cardOrder.length - 1}
                              onClick={() => handleMoveCardByButton(canonicalKey, 1)}
                              className="p-0.5 rounded hover:bg-cream text-[#334155] disabled:opacity-25"
                              title="Move down in stack"
                              aria-label="Move choice down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Strict 1 / 2 / 3 Numeric Rank Input */}
                          <div className="flex flex-col items-center gap-1 shrink-0">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              aria-label={`Rank number (1, 2, or 3) for choice ${idx + 1}`}
                              value={currentVal}
                              onKeyDown={handleRankKeyDown}
                              onChange={(e) => handleRankInputChange(canonicalKey, e.target.value)}
                              placeholder="#"
                              className={`w-11 h-11 rounded-lg border-2 text-center font-display font-extrabold text-lg focus:outline-none focus:ring-2 focus:ring-global-blue/40 transition-colors ${
                                isRanked
                                  ? 'bg-navy text-white border-navy'
                                  : 'bg-cream text-navy border-[#94A3B8] placeholder:text-[#64748B]'
                              }`}
                            />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#334155]">
                              {isRanked ? RANK_LABELS[currentVal as '1' | '2' | '3'].split(' ')[0] : 'Rank'}
                            </span>
                          </div>

                          {/* Option Text */}
                          <div className="min-w-0 flex-1 pt-0.5">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs font-extrabold uppercase tracking-wider text-[#334155]">
                                Choice {idx + 1}
                              </span>
                              {isRanked && (
                                <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-navy text-white">
                                  {RANK_LABELS[currentVal as '1' | '2' | '3']}
                                </span>
                              )}
                            </div>
                            <p className="text-sm sm:text-base font-medium text-navy leading-relaxed">
                              {move.options[canonicalKey]}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-hairline">
                  <p className="text-xs font-semibold text-[#334155]">
                    {isRankingComplete
                      ? 'All three choices uniquely ranked (1, 2, 3). Ready to lock in.'
                      : 'Drag to stack or enter 1, 2, and 3 (once each) to unlock submission.'}
                  </p>
                  <button
                    type="button"
                    disabled={!isRankingComplete}
                    onClick={handleLockIn}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy text-white font-display font-bold text-sm tracking-wide hover:bg-navy/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    Lock In My Move
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Facilitator / Projector Stage View (Strict No-Spoilers, Jumbled Display Order, High Contrast)
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 editorial-card overflow-hidden">
          <div className="p-4 sm:p-5 bg-cream/60 border-b border-hairline">
            <MoveIllustration moveNumber={moveNumber} className="w-full h-44 sm:h-52" />
          </div>
          <div className="p-6">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#334155] mb-1">
              {move.timeMarker} · Move {moveNumber} of 5
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy mb-2">
              {move.title}
            </h1>
            <p className="text-base text-[#334155] leading-relaxed mb-4">
              {move.prompt}
            </p>

            <div className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2.5 mb-4 flex items-center gap-2 text-xs font-bold text-navy">
              <ListOrdered className="w-4 h-4 text-global-blue shrink-0" />
              <span>
                Instructions: Drag the 3 choices into your preferred order OR type 1, 2, and 3
                (each number once), then click Lock In.
              </span>
            </div>

            <div className="space-y-2.5">
              {initialOrder.map((canonicalKey, displayIdx) => (
                <div
                  key={canonicalKey}
                  className="rounded-lg border border-[#CBD5E1] bg-cream/40 px-4 py-3 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-white border border-[#94A3B8] text-navy font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {displayIdx + 1}
                  </span>
                  <p className="text-sm font-medium text-navy leading-snug">
                    {move.options[canonicalKey]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Facilitator Lock-In Gate */}
        <div className="lg:col-span-5 editorial-card p-6 space-y-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#334155] mb-1">
              Cabinet Lock-In Gate
            </p>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display font-bold text-2xl text-navy">
                {lockedCount} / {totalParticipants} Locked In
              </h2>
              <span className="font-mono text-sm font-bold text-eco-teal">{lockPercent}%</span>
            </div>
            <div className="mt-2.5 w-full h-2.5 rounded-full bg-cream border border-[#CBD5E1] overflow-hidden">
              <div
                className="h-full bg-eco-teal transition-all duration-300"
                style={{ width: `${lockPercent}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#334155]">
              Live Status
            </p>
            {state.participants.length === 0 ? (
              <p className="text-sm text-[#475569] py-4">No participants connected yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {state.participants.map((p) => {
                  const locked = p.lockedMoves.includes(moveNumber);
                  return (
                    <span
                      key={p.id}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${
                        locked
                          ? 'bg-[#EEF8F9] text-[#00575F] border-eco-teal/40'
                          : 'bg-cream text-[#334155] border-[#CBD5E1]'
                      }`}
                    >
                      {locked ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {p.nickname}
                      <span className="font-normal">
                        {locked ? 'Locked In' : 'Thinking...'}
                      </span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {!projectorMode && (
            <div className="pt-4 border-t border-hairline space-y-2">
              <button
                type="button"
                onClick={advancePhase}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
              >
                {moveNumber < 5
                  ? `Advance to Move ${moveNumber + 1}`
                  : 'Reveal the Cabinet Scoreboard'}
                <ArrowRight className="w-4 h-4" />
              </button>
              {lockedCount < totalParticipants && totalParticipants > 0 && (
                <p className="text-xs text-center text-[#475569]">
                  Facilitator override enabled: you can advance even if someone dropped off.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
