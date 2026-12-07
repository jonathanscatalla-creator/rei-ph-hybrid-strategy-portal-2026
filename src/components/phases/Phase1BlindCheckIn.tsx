'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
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

const DISPLAY_LABELS = ['Option A', 'Option B', 'Option C'] as const;
const RANK_LABELS = ['1st Choice', '2nd Choice', '3rd Choice'] as const;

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
 * Scoring still maps each selected canonical OptionKey accurately behind the scenes.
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

  const displayOrder = useMemo(
    () =>
      getJumbledOptionOrder(
        role === 'participant' ? currentParticipant?.id ?? 'guest' : 'facilitator-stage',
        moveNumber
      ),
    [role, currentParticipant?.id, moveNumber]
  );

  const [selectedOrder, setSelectedOrder] = useState<OptionKey[]>(
    existingRanking ? [...existingRanking] : []
  );
  const [draggedKey, setDraggedKey] = useState<OptionKey | null>(null);

  useEffect(() => {
    const saved = currentParticipant?.rankings[moveNumber];
    setSelectedOrder(saved ? [...saved] : []);
  }, [moveNumber, currentParticipant?.id, currentParticipant?.rankings]);

  const handleCardClick = (canonicalKey: OptionKey) => {
    if (isLocked) return;
    setSelectedOrder((prev) => {
      if (prev.includes(canonicalKey)) {
        return prev.filter((k) => k !== canonicalKey);
      }
      if (prev.length >= 3) return prev;
      return [...prev, canonicalKey];
    });
  };

  const handleDropOnCard = (targetKey: OptionKey) => {
    if (isLocked || !draggedKey || draggedKey === targetKey) return;
    setSelectedOrder((prev) => {
      const base = prev.length === 3 ? [...prev] : [...displayOrder];
      const fromIdx = base.indexOf(draggedKey);
      const toIdx = base.indexOf(targetKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const copy = [...base];
      [copy[fromIdx], copy[toIdx]] = [copy[toIdx], copy[fromIdx]];
      return copy;
    });
    setDraggedKey(null);
  };

  const handleLockIn = () => {
    if (!currentParticipant || selectedOrder.length !== 3) return;
    saveMoveRanking(
      currentParticipant.id,
      moveNumber,
      selectedOrder as MoveRanking,
      true
    );
  };

  const lockedCount = state.participants.filter((p) =>
    p.lockedMoves.includes(moveNumber)
  ).length;
  const totalParticipants = state.participants.length;
  const lockPercent =
    totalParticipants > 0 ? Math.round((lockedCount / totalParticipants) * 100) : 0;

  const nextRankHint =
    selectedOrder.length === 0
      ? 'Step 1 of 3: Tap your 1st Choice'
      : selectedOrder.length === 1
        ? 'Step 2 of 3: Tap your 2nd Choice'
        : selectedOrder.length === 2
          ? 'Step 3 of 3: Tap your 3rd Choice'
          : 'All 3 answers ranked — click "Lock In My Move" below!';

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
                  <div className="pt-2 flex flex-wrap justify-center gap-2">
                    {existingRanking.map((opt, idx) => {
                      const posIdx = displayOrder.indexOf(opt);
                      const label = posIdx !== -1 ? DISPLAY_LABELS[posIdx] : `Option ${opt}`;
                      return (
                        <span
                          key={opt}
                          className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-[#CBD5E1] text-navy"
                        >
                          {RANK_LABELS[idx]}: {label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Clear, Unmistakable Ranking Instructions Box */}
                <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 mb-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-navy">
                      <ListOrdered className="w-4 h-4 text-global-blue" />
                      How to Answer: Rank All 3 Answers (1st → 2nd → 3rd)
                    </p>
                    {selectedOrder.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedOrder([])}
                        className="inline-flex items-center gap-1 text-xs font-bold text-global-blue hover:underline"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Ranking
                      </button>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] leading-snug">
                    Click your <strong>1st Choice</strong> first, then your{' '}
                    <strong>2nd Choice</strong>, then your <strong>3rd Choice</strong> (or drag
                    cards to swap). Tap any ranked card again to deselect it.
                  </p>
                  <p className="text-xs font-bold text-eco-teal pt-0.5">{nextRankHint}</p>
                </div>

                {/* Neutral Jumbled Option Cards — identical visual weight, zero pattern, high-contrast text */}
                <div className="space-y-3">
                  {displayOrder.map((canonicalKey, displayIdx) => {
                    const rankIdx = selectedOrder.indexOf(canonicalKey);
                    const isRanked = rankIdx !== -1;

                    return (
                      <div
                        key={canonicalKey}
                        role="button"
                        tabIndex={0}
                        draggable
                        onDragStart={() => setDraggedKey(canonicalKey)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropOnCard(canonicalKey)}
                        onClick={() => handleCardClick(canonicalKey)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleCardClick(canonicalKey);
                          }
                        }}
                        className={`group cursor-pointer rounded-xl border p-4 sm:p-5 transition-all select-none ${
                          isRanked
                            ? 'bg-white border-navy ring-2 ring-navy shadow-sm'
                            : 'bg-white border-[#CBD5E1] hover:border-navy hover:bg-cream/40'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                            <span
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-extrabold text-sm border-2 transition-colors ${
                                isRanked
                                  ? 'bg-navy text-white border-navy'
                                  : 'bg-cream text-navy border-[#94A3B8]'
                              }`}
                            >
                              {isRanked ? `${rankIdx + 1}` : String.fromCharCode(65 + displayIdx)}
                            </span>
                            <GripVertical className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs font-extrabold uppercase tracking-wider text-[#334155]">
                                {DISPLAY_LABELS[displayIdx]}
                              </span>
                              {isRanked ? (
                                <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded bg-navy text-white">
                                  {RANK_LABELS[rankIdx]}
                                </span>
                              ) : (
                                <span className="text-xs font-semibold text-[#475569]">
                                  Tap to rank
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
                    {selectedOrder.length === 3
                      ? 'All three options ranked. Ready to lock in.'
                      : `Rank ${3 - selectedOrder.length} more option${3 - selectedOrder.length === 1 ? '' : 's'} to unlock submission.`}
                  </p>
                  <button
                    type="button"
                    disabled={selectedOrder.length !== 3}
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
                Instructions for Participants: Rank all 3 options on your device (1st Choice → 2nd
                Choice → 3rd Choice), then click Lock In.
              </span>
            </div>

            <div className="space-y-2.5">
              {displayOrder.map((canonicalKey, displayIdx) => (
                <div
                  key={canonicalKey}
                  className="rounded-lg border border-[#CBD5E1] bg-cream/40 px-4 py-3 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-white border border-[#94A3B8] text-navy font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {String.fromCharCode(65 + displayIdx)}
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
