'use client';

import React from 'react';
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Pinned Personalized Results Card at Top of Phase 2 for Participants */}
      {role === 'participant' && currentParticipant && (
        <PersonalVoiceProfileCard participant={currentParticipant} />
      )}

      {/* Reveal Banner */}
      <div className="editorial-card overflow-hidden">
        <div className="bg-navy text-cream px-6 py-6 sm:px-8 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-innovation-green mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              The Reveal · Three Horizons Framework
            </p>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight mb-2">
              You just mapped your natural Three Horizons Voices.
            </h1>
            <p className="text-sm sm:text-base text-[#F1F5F9] leading-relaxed">
              Every decision you made as DOE Secretary reflected how you naturally balance{' '}
              <strong>Stability (H1)</strong>, <strong>Transition (H2)</strong>, and{' '}
              <strong>Transformation (H3)</strong>. Every voice is vital—a healthy coalition needs
              all three in creative tension.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <ThreeHorizonsDiagram />
          </div>
          <div className="lg:col-span-5 space-y-3">
            {HORIZONS.map((h) => {
              const meta = HORIZON_META[h];
              return (
                <div
                  key={h}
                  className={`rounded-lg border p-3.5 ${meta.bgClass} ${meta.borderClass}`}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="text-xs font-extrabold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.code}
                    </span>
                    <h3 className={`font-display font-bold text-base ${meta.textClass}`}>
                      {meta.name}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-navy mb-1">{meta.tagline}</p>
                  <p className="text-xs text-muted-slate leading-relaxed">{meta.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Facilitator Last-In, First-On-Mic Spotlight */}
      {role === 'facilitator' && !projectorMode && <SpeakerQueueWidget compact />}

      {/* Room Profile Chart + Live Cabinet Scoreboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Aggregate Room Profile Chart */}
        <div className="lg:col-span-4 editorial-card p-5 sm:p-6 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-slate">
              SteerComm Room Profile
            </p>
            <h2 className="font-display font-bold text-xl text-navy">
              Primary Voice Distribution
            </h2>
          </div>

          <div className="space-y-4 pt-1">
            {HORIZONS.map((h) => {
              const meta = HORIZON_META[h];
              const count = primaryCounts[h];
              const pct = totalScored > 0 ? Math.round((count / totalScored) * 100) : 0;
              return (
                <div key={h} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-navy">
                      {h} · {meta.name}
                    </span>
                    <span className="font-mono font-bold text-navy">
                      {count} <span className="text-xs text-muted-slate font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-cream border border-hairline overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-hairline text-xs text-muted-slate leading-relaxed">
            Scores are computed out of 15 points per participant (2 pts for 1st, 1 pt for 2nd).
            Ties break automatically via Move 3 (The Senate Hearing).
          </div>
        </div>

        {/* Participant Cards Grid */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-navy flex items-center gap-2">
              <Award className="w-5 h-5 text-eco-teal" />
              Live Cabinet Scoreboard ({entries.length})
            </h2>
          </div>

          {entries.length === 0 ? (
            <div className="editorial-card p-10 text-center text-sm text-muted-slate">
              No participants have completed moves yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {entries.map(({ participant, profile }) => {
                const primaryMeta = HORIZON_META[profile.primary];
                const secondaryMeta = HORIZON_META[profile.secondary];

                return (
                  <div key={participant.id} className="editorial-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-lg text-navy truncate">
                          {participant.nickname}
                        </h3>
                        <p className="text-xs text-muted-slate truncate">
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
                      <p className="text-xs text-muted-slate italic">No moves submitted yet.</p>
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
                                <span className="w-6 font-mono font-bold text-muted-slate">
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
      </div>
    </div>
  );
}
