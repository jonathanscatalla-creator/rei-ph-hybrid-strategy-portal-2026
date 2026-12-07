'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GripVertical,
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

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C'];
const RANK_LABELS = ['1st Choice', '2nd Choice', '3rd Choice'] as const;

export function Phase1BlindCheckIn({
  moveNumber,
  role,
  projectorMode = false,
}: Phase1BlindCheckInProps) {
  const { state, currentParticipant, saveMoveRanking, advancePhase } = useWorkshop();
  const move = MOVES.find((m) => m.moveNumber === moveNumber) ?? MOVES[0];

  const existingRanking = currentParticipant?.rankings[moveNumber];
  const isLocked = currentParticipant?.lockedMoves.includes(moveNumber) ?? false;

  const [selectedOrder, setSelectedOrder] = useState<OptionKey[]>(
    existingRanking ? [...existingRanking] : []
  );
  const [draggedKey, setDraggedKey] = useState<OptionKey | null>(null);

  useEffect(() => {
    const saved = currentParticipant?.rankings[moveNumber];
    setSelectedOrder(saved ? [...saved] : []);
  }, [moveNumber, currentParticipant?.id, currentParticipant?.rankings]);

  const handleCardClick = (key: OptionKey) => {
    if (isLocked) return;
    setSelectedOrder((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key);
      }
      if (prev.length >= 3) return prev;
      return [...prev, key];
    });
  };

  const handleDropOnCard = (targetKey: OptionKey) => {
    if (isLocked || !draggedKey || draggedKey === targetKey) return;
    setSelectedOrder((prev) => {
      const base = prev.length === 3 ? [...prev] : [...OPTION_KEYS];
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

  if (role === 'participant') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-5 sm:py-8 space-y-5">
        {/* Progress pill bar (strictly blind — no framework spoilers) */}
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-slate">
          <span className="uppercase tracking-wider text-navy">{move.timeMarker}</span>
          <span>Move {moveNumber} of 5</span>
        </div>

        <div className="editorial-card overflow-hidden">
          <div className="p-4 sm:p-6 bg-cream/40 border-b border-hairline">
            <MoveIllustration moveNumber={moveNumber} className="w-full h-40 sm:h-48" />
          </div>

          <div className="p-5 sm:p-7">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy mb-2">
              {move.title}
            </h1>
            <p className="text-sm sm:text-base text-muted-slate leading-relaxed mb-6">
              {move.prompt}
            </p>

            {isLocked ? (
              <div className="rounded-xl border border-eco-teal/30 bg-[#EEF8F9] p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-eco-teal text-white flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-xl text-navy">
                  Move locked! Waiting for the Cabinet to finish...
                </h2>
                <p className="text-sm text-muted-slate">
                  {lockedCount} of {totalParticipants} Cabinet members locked in. Your screen will
                  advance automatically.
                </p>
                {existingRanking && (
                  <div className="pt-2 flex flex-wrap justify-center gap-2">
                    {existingRanking.map((opt, idx) => (
                      <span
                        key={opt}
                        className="text-xs font-semibold px-3 py-1 rounded-full bg-white border border-hairline text-navy"
                      >
                        {RANK_LABELS[idx]}: Option {opt}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy">
                    Tap cards in order to rank 1st → 2nd → 3rd (or drag to swap)
                  </p>
                  {selectedOrder.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedOrder([])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-muted-slate hover:text-navy"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Order
                    </button>
                  )}
                </div>

                {/* Neutral Option Cards — identical visual weight, zero color coding */}
                <div className="space-y-3">
                  {OPTION_KEYS.map((key) => {
                    const rankIdx = selectedOrder.indexOf(key);
                    const isRanked = rankIdx !== -1;

                    return (
                      <div
                        key={key}
                        role="button"
                        tabIndex={0}
                        draggable
                        onDragStart={() => setDraggedKey(key)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropOnCard(key)}
                        onClick={() => handleCardClick(key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleCardClick(key);
                          }
                        }}
                        className={`group cursor-pointer rounded-xl border p-4 sm:p-5 transition-all select-none ${
                          isRanked
                            ? 'bg-white border-navy ring-1 ring-navy shadow-sm'
                            : 'bg-white border-hairline hover:border-navy/40 hover:bg-cream/30'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="flex flex-col items-center gap-1.5 shrink-0 pt-0.5">
                            <span
                              className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm border transition-colors ${
                                isRanked
                                  ? 'bg-navy text-cream border-navy'
                                  : 'bg-cream text-navy border-hairline'
                              }`}
                            >
                              {isRanked ? `${rankIdx + 1}` : key}
                            </span>
                            <GripVertical className="w-3.5 h-3.5 text-muted-slate/40 hidden sm:block" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-xs font-bold uppercase tracking-wider text-muted-slate">
                                Option {key}
                              </span>
                              {isRanked && (
                                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy text-cream">
                                  {RANK_LABELS[rankIdx]}
                                </span>
                              )}
                            </div>
                            <p className="text-sm sm:text-base text-navy leading-relaxed">
                              {move.options[key]}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-hairline">
                  <p className="text-xs text-muted-slate">
                    {selectedOrder.length === 3
                      ? 'All three options ranked. Ready to lock in.'
                      : `Rank ${3 - selectedOrder.length} more option${3 - selectedOrder.length === 1 ? '' : 's'} to unlock submission.`}
                  </p>
                  <button
                    type="button"
                    disabled={selectedOrder.length !== 3}
                    onClick={handleLockIn}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy text-cream font-display font-bold text-sm tracking-wide hover:bg-navy/90 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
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

  // Facilitator / Projector Stage View (Strict No-Spoilers)
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Scenario Slide for Projection */}
        <div className="lg:col-span-7 editorial-card overflow-hidden">
          <div className="p-4 sm:p-5 bg-cream/40 border-b border-hairline">
            <MoveIllustration moveNumber={moveNumber} className="w-full h-44 sm:h-52" />
          </div>
          <div className="p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-slate mb-1">
              {move.timeMarker} · Move {moveNumber} of 5
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy mb-3">
              {move.title}
            </h1>
            <p className="text-base text-muted-slate leading-relaxed mb-5">
              {move.prompt}
            </p>

            <div className="space-y-2.5">
              {OPTION_KEYS.map((key) => (
                <div
                  key={key}
                  className="rounded-lg border border-hairline bg-cream/30 px-4 py-3 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-white border border-hairline text-navy font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {key}
                  </span>
                  <p className="text-sm text-navy leading-snug">{move.options[key]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Facilitator Lock-In Gate */}
        <div className="lg:col-span-5 editorial-card p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-slate mb-1">
              Cabinet Lock-In Gate
            </p>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display font-bold text-2xl text-navy">
                {lockedCount} / {totalParticipants} Locked In
              </h2>
              <span className="font-mono text-sm font-bold text-eco-teal">{lockPercent}%</span>
            </div>
            <div className="mt-2.5 w-full h-2.5 rounded-full bg-cream border border-hairline overflow-hidden">
              <div
                className="h-full bg-eco-teal transition-all duration-300"
                style={{ width: `${lockPercent}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-slate">
              Live Status
            </p>
            {state.participants.length === 0 ? (
              <p className="text-sm text-muted-slate py-4">No participants connected yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {state.participants.map((p) => {
                  const locked = p.lockedMoves.includes(moveNumber);
                  return (
                    <span
                      key={p.id}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                        locked
                          ? 'bg-[#EEF8F9] text-eco-teal border-eco-teal/30'
                          : 'bg-cream/60 text-muted-slate border-hairline'
                      }`}
                    >
                      {locked ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 opacity-60" />
                      )}
                      {p.nickname}
                      <span className="opacity-70 font-normal">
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
                <p className="text-[11px] text-center text-muted-slate">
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
