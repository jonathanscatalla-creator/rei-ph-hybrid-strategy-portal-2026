'use client';

import React, { useMemo, useState } from 'react';
import { Compass, Layers, ShieldCheck, Sparkles, Target } from 'lucide-react';
import {
  HORIZON_META,
  VOICE_PAIRING_WRITEUPS,
  type VoicePairingKey,
} from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { computeVoiceProfile } from '@/lib/scoring';
import { ThreeHorizonsDiagram } from '@/components/illustrations/ThreeHorizonsDiagram';
import type { HorizonKey } from '@/types/workshop';

interface Phase2BModelProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

const HORIZONS: HorizonKey[] = ['H1', 'H2', 'H3'];
const ALL_PAIRINGS: VoicePairingKey[] = [
  'H1-H2',
  'H1-H3',
  'H2-H1',
  'H2-H3',
  'H3-H1',
  'H3-H2',
];

export function Phase2BModel({ role, projectorMode = false }: Phase2BModelProps) {
  const { state, currentParticipant } = useWorkshop();

  // Facilitator can inspect any logged-in participant OR any of the 6 voice pairings
  const [facSelectedParticipantId, setFacSelectedParticipantId] = useState<string | null>(null);
  const [facSelectedPairing, setFacSelectedPairing] = useState<VoicePairingKey>('H1-H3');

  // Determine which participant / profile is being explained on the left
  const activeParticipant = useMemo(() => {
    if (role === 'participant') return currentParticipant;
    if (facSelectedParticipantId) {
      return state.participants.find((p) => p.id === facSelectedParticipantId) ?? null;
    }
    return null;
  }, [role, currentParticipant, facSelectedParticipantId, state.participants]);

  const activeProfile = useMemo(() => {
    if (!activeParticipant) return null;
    const prof = computeVoiceProfile(activeParticipant.rankings);
    return prof.completedMoves > 0 ? prof : null;
  }, [activeParticipant]);

  const activePairingKey: VoicePairingKey = useMemo(() => {
    if (activeProfile) {
      const candidate = `${activeProfile.primary}-${activeProfile.secondary}` as VoicePairingKey;
      if (candidate in VOICE_PAIRING_WRITEUPS) return candidate;
    }
    return facSelectedPairing;
  }, [activeProfile, facSelectedPairing]);

  const writeup = VOICE_PAIRING_WRITEUPS[activePairingKey];
  const primaryMeta = HORIZON_META[writeup.primary];
  const secondaryMeta = HORIZON_META[writeup.secondary];
  const leastMeta = HORIZON_META[writeup.leastUsed];

  // Interactive Three Horizons graphic selection (defaults to user's Primary Voice, freely clickable)
  const [selectedHorizon, setSelectedHorizon] = useState<HorizonKey | null>(null);
  const displayedHorizon = selectedHorizon ?? writeup.primary;

  const handleToggleHorizon = (h: HorizonKey) => {
    setSelectedHorizon((prev) => (prev === h ? null : h));
  };

  const scoredParticipants = useMemo(
    () =>
      state.participants
        .map((p) => ({ participant: p, profile: computeVoiceProfile(p.rankings) }))
        .filter((e) => e.profile.completedMoves > 0),
    [state.participants]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Banner — Exact same geometry & styling as Slide 2 (Scoreboard) */}
      <div className="editorial-card border-l-4 border-l-eco-teal p-5 sm:p-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-eco-teal mb-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          What Your Voices Mean · Personal Three Horizons Profile
        </p>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-navy mb-1.5">
          {role === 'participant' && activeParticipant
            ? `${activeParticipant.nickname} (${activeParticipant.organization}) — ${writeup.archetype}`
            : activeParticipant
              ? `${activeParticipant.nickname} (${activeParticipant.organization}) — ${writeup.archetype}`
              : `Understanding Your Voice Pairing — ${writeup.archetype}`}
        </h1>
        <p className="text-sm sm:text-base text-[#334155] leading-relaxed max-w-4xl">
          Your 1st and 2nd voices reveal how you naturally show up in strategic conversations—and
          where partnering with other Steering Committee voices makes REI PH stronger.
        </p>
      </div>

      {/* Main Split Stage — Exact 7 / 5 alignment with Slide 2 (Scoreboard) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (lg:col-span-7): Personalized Voice Pairing Write-Up */}
        <div className="lg:col-span-7 space-y-4">
          {/* Facilitator Switcher (inspect any participant or any of the 6 voice pairings) */}
          {role === 'facilitator' && !projectorMode && (
            <div className="editorial-card p-4 space-y-3 bg-cream/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-navy">
                  Explore a Voice Pairing or Participant Profile
                </p>
                {scoredParticipants.length > 0 && (
                  <select
                    aria-label="Inspect a participant's voice explanation"
                    value={facSelectedParticipantId ?? ''}
                    onChange={(e) => {
                      setFacSelectedParticipantId(e.target.value || null);
                      setSelectedHorizon(null);
                    }}
                    className="text-xs font-bold text-navy bg-white border border-[#CBD5E1] rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-global-blue/30"
                  >
                    <option value="">Browse by Pairing (All 6 Combinations)</option>
                    {scoredParticipants.map(({ participant, profile }) => (
                      <option key={participant.id} value={participant.id}>
                        {participant.nickname} ({participant.organization}) — {profile.primary} +{' '}
                        {profile.secondary}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ALL_PAIRINGS.map((key) => {
                  const isActive = activePairingKey === key && !facSelectedParticipantId;
                  const item = VOICE_PAIRING_WRITEUPS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setFacSelectedParticipantId(null);
                        setFacSelectedPairing(key);
                        setSelectedHorizon(null);
                      }}
                      className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                        isActive
                          ? 'bg-navy text-white border-navy'
                          : 'bg-white text-navy border-[#CBD5E1] hover:border-navy'
                      }`}
                    >
                      {item.primary} 1st + {item.secondary} 2nd
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Main Voice Explanation Card */}
          <article className="editorial-card overflow-hidden">
            <div
              className="h-2 w-full"
              style={{
                background: `linear-gradient(90deg, ${primaryMeta.color} 0%, ${secondaryMeta.color} 100%)`,
              }}
            />

            <div className="p-5 sm:p-7 space-y-5">
              {/* Identity + Badges */}
              <div className="space-y-3 pb-4 border-b border-hairline">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-xs sm:text-sm font-extrabold px-3 py-1 rounded-lg text-white"
                    style={{ backgroundColor: primaryMeta.color }}
                  >
                    1st Voice: {writeup.primary} · {primaryMeta.name.replace('Voice of ', '')}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${secondaryMeta.bgClass} ${secondaryMeta.textClass} ${secondaryMeta.borderClass}`}
                  >
                    2nd Voice: {writeup.secondary} · {secondaryMeta.name.replace('Voice of ', '')}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-cream text-[#475569] border border-hairline">
                    Stretch Voice: {writeup.leastUsed} · {leastMeta.name.replace('Voice of ', '')}
                  </span>
                </div>

                <div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
                    {writeup.archetype}
                  </h2>
                  <p className="text-sm font-semibold text-[#475569] mt-0.5">
                    {writeup.headline}
                    {activeParticipant
                      ? ` · ${activeParticipant.nickname}, ${activeParticipant.organization}`
                      : ''}
                  </p>
                </div>

                {/* Personal Score Bars when viewing a scored participant */}
                {activeProfile && (
                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {HORIZONS.map((h) => {
                      const meta = HORIZON_META[h];
                      const pts =
                        h === 'H1'
                          ? activeProfile.h1
                          : h === 'H2'
                            ? activeProfile.h2
                            : activeProfile.h3;
                      const pct = Math.min(100, Math.round((pts / 10) * 100));
                      return (
                        <div
                          key={h}
                          className="rounded-lg border border-hairline bg-cream/50 px-3 py-2 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-navy">
                            <span>{h}</span>
                            <span className="font-mono">{pts} pts</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-white border border-hairline overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: meta.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Write-Up Sections */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-navy">
                    <Layers className="w-4 h-4 text-global-blue" />
                    What This Pairing Means
                  </h3>
                  <p className="text-sm sm:text-base text-[#192B41] leading-relaxed">
                    {writeup.whatItMeans}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-1.5">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-eco-teal">
                      <ShieldCheck className="w-4 h-4" />
                      Your Superpower in REI PH
                    </h3>
                    <p className="text-xs sm:text-sm text-[#192B41] leading-relaxed">
                      {writeup.reiPhSuperpower}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E6D4BC] bg-[#FAF5EE] p-4 space-y-1.5">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#8A6332]">
                      <Compass className="w-4 h-4" />
                      Your Stretch Voice ({writeup.leastUsed})
                    </h3>
                    <p className="text-xs sm:text-sm text-[#192B41] leading-relaxed">
                      {writeup.stretchVoiceNote}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-eco-teal/30 bg-[#EEF8F9] p-4 space-y-1">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00575F]">
                    <Target className="w-4 h-4" />
                    Question to Carry Into Today&apos;s 2030 Visioning
                  </h3>
                  <p className="text-sm font-semibold text-navy leading-relaxed">
                    &ldquo;{writeup.reflectionPrompt}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>

        {/* RIGHT COLUMN (lg:col-span-5): Exact Same Interactive Three Horizons Graphic as Slide 2 */}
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
                Reset to {writeup.primary}
              </button>
            )}
          </div>

          <ThreeHorizonsDiagram
            selectedHorizon={displayedHorizon}
            onSelectHorizon={handleToggleHorizon}
          />

          <div className="space-y-2.5 pt-1">
            {HORIZONS.map((h) => {
              const meta = HORIZON_META[h];
              const isSelected = displayedHorizon === h;
              const isDimmed = displayedHorizon !== null && !isSelected;
              const roleTag =
                h === writeup.primary
                  ? '1st Voice'
                  : h === writeup.secondary
                    ? '2nd Voice'
                    : 'Stretch Voice';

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
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <div className="flex items-center gap-2">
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
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-white border border-hairline text-navy">
                      {roleTag}
                    </span>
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
