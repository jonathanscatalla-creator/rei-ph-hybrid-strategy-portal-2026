'use client';

import React, { useState } from 'react';
import { Award, MapPin, Sparkles, Wifi } from 'lucide-react';
import { HORIZON_META } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { computeVoiceProfile } from '@/lib/scoring';
import { ThreeHorizonsDiagram } from '@/components/illustrations/ThreeHorizonsDiagram';
import { PersonalVoiceProfileCard } from '@/components/phases/PersonalVoiceProfileCard';
import { SpeakerQueueWidget } from '@/components/facilitator/SpeakerQueueWidget';
import type { HorizonKey } from '@/types/workshop';

interface Phase2RevealProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

const HORIZONS: HorizonKey[] = ['H1', 'H2', 'H3'];

export function Phase2Reveal({ role, projectorMode = false }: Phase2RevealProps) {
  const { state, currentParticipant } = useWorkshop();
  const [selectedHorizon, setSelectedHorizon] = useState<HorizonKey | null>(null);

  const entries = state.participants.map((participant) => ({
    participant,
    profile: computeVoiceProfile(participant.rankings),
  }));

  const primaryCounts: Record<HorizonKey, number> = { H1: 0, H2: 0, H3: 0 };
  entries.forEach(({ profile }) => {
    if (profile.completedMoves > 0) {
      primaryCounts[profile.primary] += 1;
    }
  });
  const totalScored = primaryCounts.H1 + primaryCounts.H2 + primaryCounts.H3;

  const handleToggleHorizon = (h: HorizonKey) => {
    setSelectedHorizon((prev) => (prev === h ? null : h));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Pinned Personalized Results Card at Top of Phase 2 for Participants */}
      {role === 'participant' && currentParticipant && (
        <PersonalVoiceProfileCard participant={currentParticipant} />
      )}

      {/* Reveal Header Banner — Dark Deep Navy Title on Crisp White Card */}
      <div className="editorial-card border-l-4 border-l-eco-teal p-5 sm:p-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-eco-teal mb-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          The Reveal · Cabinet Scoreboard &amp; Three Horizons Voices
        </p>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-navy mb-1.5">
          You just mapped your natural Three Horizons Voices.
        </h1>
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed max-w-4xl">
          Every decision you made as DOE Secretary reflected how you naturally balance{' '}
          <strong className="text-navy">Stability (H1)</strong>,{' '}
          <strong className="text-navy">Transition (H2)</strong>, and{' '}
          <strong className="text-navy">Transformation (H3)</strong>. Every voice is vital—a healthy
          coalition needs all three in creative tension.
        </p>
      </div>

      {/* Facilitator Last-In, First-On-Mic Spotlight */}
      {role === 'facilitator' && !projectorMode && <SpeakerQueueWidget compact />}

      {/* Main Split Stage: Scoreboard on the LEFT · Interactive 3 Horizons Graphic on the RIGHT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Live Cabinet Scoreboard + Room Profile Distribution */}
        <div className="lg:col-span-7 space-y-4">
          {/* Compact Room Voice Distribution Bar */}
          <div className="editorial-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-lg text-navy flex items-center gap-2">
                <Award className="w-5 h-5 text-eco-teal" />
                Live Cabinet Scoreboard ({entries.length})
              </h2>
              <span className="text-xs font-semibold text-[#475569]">
                {totalScored} scored · Move 3 breaks ties
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {HORIZONS.map((h) => {
                const meta = HORIZON_META[h];
                const count = primaryCounts[h];
                const pct = totalScored > 0 ? Math.round((count / totalScored) * 100) : 0;
                const active = selectedHorizon === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleToggleHorizon(h)}
                    className={`text-left rounded-lg border p-3 space-y-1.5 transition-all ${
                      active
                        ? `${meta.bgClass} ring-2`
                        : 'bg-cream/50 border-hairline hover:border-navy/40'
                    }`}
                    style={active ? { borderColor: meta.color } : undefined}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-navy">
                      <span>
                        {h} · {meta.name.replace('Voice of ', '')}
                      </span>
                      <span className="font-mono">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white border border-hairline overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: meta.color }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Participant Scoreboard Cards */}
          {entries.length === 0 ? (
            <div className="editorial-card p-10 text-center text-sm text-[#475569]">
              No participants have completed moves yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {entries.map(({ participant, profile }) => {
                const primaryMeta = HORIZON_META[profile.primary];
                const secondaryMeta = HORIZON_META[profile.secondary];
                const isDimmed =
                  selectedHorizon !== null &&
                  profile.completedMoves > 0 &&
                  profile.primary !== selectedHorizon;

                return (
                  <div
                    key={participant.id}
                    className={`editorial-card p-4 space-y-3 transition-opacity ${
                      isDimmed ? 'opacity-45' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-lg text-navy truncate">
                          {participant.nickname}
                        </h3>
                        <p className="text-xs text-[#475569] truncate">
                          {participant.organization}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          participant.attendance === 'Online'
                            ? 'bg-global-blue/10 text-global-blue'
                            : 'bg-hillside-ochre/15 text-hillside-ochre'
                        }`}
                      >
                        {participant.attendance === 'Online' ? (
                          <Wifi className="w-3 h-3" />
                        ) : (
                          <MapPin className="w-3 h-3" />
                        )}
                        {participant.attendance}
                      </span>
                    </div>

                    {profile.completedMoves === 0 ? (
                      <p className="text-xs text-[#475569] italic">No moves submitted yet.</p>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="text-xs font-bold px-2.5 py-0.5 rounded-md text-white"
                            style={{ backgroundColor: primaryMeta.color }}
                          >
                            1st: {profile.primary} · {primaryMeta.name}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-md border ${secondaryMeta.bgClass} ${secondaryMeta.textClass} ${secondaryMeta.borderClass}`}
                          >
                            2nd: {profile.secondary}
                          </span>
                        </div>

                        {/* Exact H1 / H2 / H3 Score Bars */}
                        <div className="space-y-1.5 pt-1">
                          {HORIZONS.map((h) => {
                            const val =
                              h === 'H1' ? profile.h1 : h === 'H2' ? profile.h2 : profile.h3;
                            const barPct = Math.round((val / 10) * 100);
                            return (
                              <div key={h} className="flex items-center gap-2 text-xs">
                                <span className="w-6 font-mono font-bold text-[#334155]">
                                  {h}
                                </span>
                                <div className="flex-1 h-2 rounded-full bg-cream overflow-hidden border border-hairline/70">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${Math.min(100, barPct)}%`,
                                      backgroundColor: HORIZON_META[h].color,
                                    }}
                                  />
                                </div>
                                <span className="w-6 font-mono font-bold text-navy text-right">
                                  {val}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Three Horizons Graphic & Clickable Voice Legend */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 editorial-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-eco-teal">
                Interactive Three Horizons Map
              </p>
              <h2 className="font-display font-bold text-lg text-navy">
                Click a curve to highlight voices
              </h2>
            </div>
            {selectedHorizon && (
              <button
                type="button"
                onClick={() => setSelectedHorizon(null)}
                className="text-xs font-bold text-global-blue hover:underline"
              >
                Show All
              </button>
            )}
          </div>

          <ThreeHorizonsDiagram
            selectedHorizon={selectedHorizon}
            onSelectHorizon={handleToggleHorizon}
          />

          <div className="space-y-2.5 pt-1">
            {HORIZONS.map((h) => {
              const meta = HORIZON_META[h];
              const isSelected = selectedHorizon === h;
              const isDimmed = selectedHorizon !== null && !isSelected;

              return (
                <button
                  key={h}
                  type="button"
                  onClick={() => handleToggleHorizon(h)}
                  className={`w-full text-left rounded-lg border p-3.5 transition-all ${meta.bgClass} ${meta.borderClass} ${
                    isSelected ? 'ring-2 shadow-sm' : isDimmed ? 'opacity-55 hover:opacity-100' : ''
                  }`}
                  style={isSelected ? { boxShadow: `0 0 0 1px ${meta.color}` } : undefined}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="text-xs font-extrabold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.code}
                    </span>
                    <h3 className={`font-display font-bold text-sm sm:text-base ${meta.textClass}`}>
                      {meta.name}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-navy mb-0.5">{meta.tagline}</p>
                  <p className="text-xs text-[#334155] leading-relaxed">{meta.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
