'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, Sparkles } from 'lucide-react';
import { HORIZON_EXPLAINER_CARDS, HORIZON_META, MOVES } from '@/data/workshopContent';
import { computeVoiceProfile } from '@/lib/scoring';
import type { HorizonKey, Participant } from '@/types/workshop';

interface PersonalVoiceProfileCardProps {
  participant: Participant;
  compact?: boolean;
}

const HORIZONS: HorizonKey[] = ['H1', 'H2', 'H3'];

export function PersonalVoiceProfileCard({
  participant,
  compact = false,
}: PersonalVoiceProfileCardProps) {
  const [showMoveBreakdown, setShowMoveBreakdown] = useState(false);
  const profile = computeVoiceProfile(participant.rankings);

  if (profile.completedMoves === 0) {
    return (
      <div className="editorial-card p-5 border-eco-teal/30 bg-white">
        <p className="text-xs font-bold uppercase tracking-wider text-eco-teal mb-1">
          Your Cabinet Voice Profile
        </p>
        <p className="font-display font-bold text-lg text-navy">
          {participant.nickname} · {participant.organization}
        </p>
        <p className="text-sm text-muted-slate mt-1">
          You joined after the 5-move exercise, so your personal voice profile has no recorded moves
          yet. Explore the Three Horizons framework below!
        </p>
      </div>
    );
  }

  const primaryMeta = HORIZON_META[profile.primary];
  const secondaryMeta = HORIZON_META[profile.secondary];
  const leastMeta = HORIZON_META[profile.leastUsed];
  const primaryCard = HORIZON_EXPLAINER_CARDS.find((c) => c.code === profile.primary);
  const totalPoints = profile.h1 + profile.h2 + profile.h3;

  return (
    <section
      aria-label="Your Cabinet Voice Profile"
      className="editorial-card overflow-hidden border-navy/20 bg-white shadow-editorial"
    >
      {/* Top accent bar colored to participant's Primary Voice */}
      <div className="h-1.5 w-full" style={{ backgroundColor: primaryMeta.color }} />

      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          {/* Identity & Voice Badges */}
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-eco-teal">
                <Sparkles className="w-3.5 h-3.5" />
                Your Cabinet Voice Profile
              </span>
              <span className="text-xs text-muted-slate">
                · {participant.nickname} ({participant.organization})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Primary Voice — prominent colored badge */}
              <span
                className="inline-flex items-center gap-1.5 text-sm font-extrabold px-3 py-1 rounded-lg text-white shadow-sm"
                style={{ backgroundColor: primaryMeta.color }}
              >
                Primary: {profile.primary} · {primaryMeta.name.replace('Voice of ', '')}
              </span>

              {/* Secondary Voice — medium badge */}
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border ${secondaryMeta.bgClass} ${secondaryMeta.textClass} ${secondaryMeta.borderClass}`}
              >
                Secondary: {profile.secondary} · {secondaryMeta.name.replace('Voice of ', '')}
              </span>

              {/* Least-Used Voice — subtle muted pill */}
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-cream text-muted-slate border border-hairline">
                Least-Used: {profile.leastUsed} · {leastMeta.name.replace('Voice of ', '')}
              </span>
            </div>

            {profile.tieBrokenByMove3 && (
              <p className="text-[11px] text-muted-slate italic">
                Tie resolved via your Move 3 (Senate Hearing) ranking.
              </p>
            )}
          </div>

          {/* Total Score Summary */}
          <div className="shrink-0 text-left md:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-slate">
              Personal Score Breakdown
            </p>
            <p className="font-mono text-xs font-semibold text-navy">
              {totalPoints} pts across {profile.completedMoves} moves
            </p>
          </div>
        </div>

        {/* Clean Horizontal Progress Bars (totaling 15 pts) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {HORIZONS.map((h) => {
            const meta = HORIZON_META[h];
            const score = h === 'H1' ? profile.h1 : h === 'H2' ? profile.h2 : profile.h3;
            const pctOfMax = Math.round((score / 10) * 100);
            const pctOfTotal = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
            const isPrimary = profile.primary === h;

            return (
              <div
                key={h}
                className={`rounded-lg border p-3 space-y-1.5 ${
                  isPrimary ? `${meta.bgClass} ${meta.borderClass}` : 'bg-cream/40 border-hairline'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-navy">
                    {h} · {meta.name.replace('Voice of ', '')}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-navy">
                    {score} pts{' '}
                    <span className="text-[10px] font-normal text-muted-slate">
                      ({pctOfTotal}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white border border-hairline/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, pctOfMax)}%`,
                      backgroundColor: meta.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Coaching Reflection & Collapsible 5-Move Breakdown */}
        {!compact && (
          <div className="pt-2 border-t border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {primaryCard && (
              <p className="text-xs text-muted-slate flex items-start gap-1.5 leading-relaxed">
                <Compass className="w-4 h-4 text-eco-teal shrink-0 mt-0.5" />
                <span>
                  <strong className="text-navy">Cabinet Tip:</strong> {primaryCard.blindSpotTip}
                </span>
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowMoveBreakdown((prev) => !prev)}
              className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-global-blue hover:underline"
            >
              {showMoveBreakdown ? 'Hide My 5 Moves' : 'See How My 5 Moves Scored'}
              {showMoveBreakdown ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}

        {showMoveBreakdown && !compact && (
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
            {MOVES.map((m) => {
              const rank = participant.rankings[m.moveNumber];
              const firstOpt = rank?.[0];
              const firstHorizon = firstOpt ? m.horizonMap[firstOpt] : null;
              return (
                <div
                  key={m.moveNumber}
                  className="rounded-lg border border-hairline bg-cream/40 p-2.5 space-y-1"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-slate">
                    Move {m.moveNumber}
                  </p>
                  <p className="text-xs font-semibold text-navy line-clamp-1">{m.title}</p>
                  {firstOpt && firstHorizon ? (
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: HORIZON_META[firstHorizon].color }}
                    >
                      1st: Opt {firstOpt} → {firstHorizon}
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-slate italic">Skipped</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
