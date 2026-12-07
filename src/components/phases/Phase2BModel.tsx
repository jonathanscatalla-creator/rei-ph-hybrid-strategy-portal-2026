'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Radio, Sparkles } from 'lucide-react';
import { HORIZON_EXPLAINER_CARDS, HORIZON_META } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { computeVoiceProfile } from '@/lib/scoring';
import { ThreeHorizonsDiagram } from '@/components/illustrations/ThreeHorizonsDiagram';
import { PersonalVoiceProfileCard } from '@/components/phases/PersonalVoiceProfileCard';
import type { HorizonKey } from '@/types/workshop';

interface Phase2BModelProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

export function Phase2BModel({ role, projectorMode = false }: Phase2BModelProps) {
  const {
    state,
    currentParticipant,
    setFocusedHorizon,
    toggleSyncHorizonFocus,
  } = useWorkshop();

  // Independent local selection for participants (and initial default for facilitator)
  const [localSelected, setLocalSelected] = useState<HorizonKey | null>('H1');

  const isSyncedToParticipants = state.syncHorizonFocus;
  const activeHorizon: HorizonKey | null =
    role === 'facilitator'
      ? state.focusedHorizon
      : isSyncedToParticipants
        ? state.focusedHorizon
        : localSelected;

  const myPrimaryVoice = currentParticipant
    ? computeVoiceProfile(currentParticipant.rankings).primary
    : null;

  const handleSelect = (horizon: HorizonKey) => {
    if (role === 'facilitator') {
      setFocusedHorizon(state.focusedHorizon === horizon ? null : horizon);
    } else if (!isSyncedToParticipants) {
      setLocalSelected((prev) => (prev === horizon ? null : horizon));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Pinned Personalized Results Card on Participant Devices */}
      {role === 'participant' && currentParticipant && (
        <PersonalVoiceProfileCard participant={currentParticipant} compact />
      )}

      {/* Header */}
      <div className="editorial-card bg-navy text-cream p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-innovation-green mb-1.5">
            THE FRAMEWORK BEHIND YOUR MOVES
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight mb-2">
            The Three Horizons Model
          </h1>
          <p className="text-sm sm:text-base text-[#F1F5F9] leading-relaxed">
            Every healthy Steering Committee needs all three voices working in tension.
          </p>
        </div>

        {/* Facilitator "Sync Card Focus to Participants" Toggle (OFF by default) */}
        {role === 'facilitator' && !projectorMode && (
          <div className="shrink-0 bg-white/10 border border-white/15 rounded-xl p-3.5 flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={state.syncHorizonFocus}
              onClick={toggleSyncHorizonFocus}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                state.syncHorizonFocus ? 'bg-innovation-green' : 'bg-white/25'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  state.syncHorizonFocus ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
            <div className="leading-tight">
              <p className="text-xs font-bold text-white">Sync Card Focus to Participants</p>
              <p className="text-[11px] text-[#E2E8F0]">
                {state.syncHorizonFocus
                  ? 'ON — Your clicked card opens for everyone'
                  : 'OFF — Participants explore cards freely'}
              </p>
            </div>
          </div>
        )}

        {role === 'participant' && isSyncedToParticipants && (
          <div className="shrink-0 inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-xs font-semibold text-innovation-green">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Facilitator is spotlighting {activeHorizon ?? 'all horizons'}
          </div>
        )}
      </div>

      {/* Main Two-Column Interactive Stage: SVG Curve + 3 Expandable Horizon Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Top / Left Panel — Interactive Three Horizons SVG Curve */}
        <div className="lg:col-span-6 editorial-card p-4 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-slate">
              Interactive Curve · Click any horizon to focus
            </p>
            {activeHorizon && (role === 'facilitator' || !isSyncedToParticipants) && (
              <button
                type="button"
                onClick={() =>
                  role === 'facilitator' ? setFocusedHorizon(null) : setLocalSelected(null)
                }
                className="text-xs font-semibold text-global-blue hover:underline"
              >
                Show All Curves
              </button>
            )}
          </div>

          <ThreeHorizonsDiagram
            selectedHorizon={activeHorizon}
            onSelectHorizon={
              role === 'facilitator' || !isSyncedToParticipants ? handleSelect : undefined
            }
          />

          {/* Quick Horizon Selector Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {HORIZON_EXPLAINER_CARDS.map((card) => {
              const meta = HORIZON_META[card.code];
              const isSelected = activeHorizon === card.code;
              return (
                <button
                  key={card.code}
                  type="button"
                  disabled={role === 'participant' && isSyncedToParticipants}
                  onClick={() => handleSelect(card.code)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all disabled:cursor-default ${
                    isSelected
                      ? 'text-white shadow-sm'
                      : 'bg-cream/60 text-navy border-hairline hover:bg-cream'
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: meta.color, borderColor: meta.color }
                      : undefined
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: isSelected ? '#FFFFFF' : meta.color }}
                  />
                  {card.code} · {meta.name.replace('Voice of ', '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom / Right Panel — Three Clickable Expandable Horizon Cards */}
        <div className="lg:col-span-6 space-y-3.5">
          {HORIZON_EXPLAINER_CARDS.map((card) => {
            const meta = HORIZON_META[card.code];
            const isExpanded = activeHorizon === card.code;
            const isDimmed = activeHorizon !== null && !isExpanded;
            const isMyPrimary = role === 'participant' && myPrimaryVoice === card.code;

            return (
              <div
                key={card.code}
                className={`editorial-card overflow-hidden transition-all duration-200 ${
                  isExpanded
                    ? 'ring-2 shadow-editorial'
                    : isDimmed
                      ? 'opacity-70 hover:opacity-100'
                      : 'hover:border-navy/30'
                }`}
                style={{
                  borderLeft: `5px solid ${meta.color}`,
                  boxShadow: isExpanded ? `0 0 0 1px ${meta.color}` : undefined,
                }}
              >
                <button
                  type="button"
                  disabled={role === 'participant' && isSyncedToParticipants}
                  onClick={() => handleSelect(card.code)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 disabled:cursor-default"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className="text-xs font-extrabold px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: meta.color }}
                      >
                        {card.code}
                      </span>
                      <span className="text-xs font-semibold text-muted-slate">
                        {card.timeframe}
                      </span>
                      {isMyPrimary && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-eco-teal/15 text-eco-teal">
                          <Sparkles className="w-3 h-3" /> Your Primary Voice
                        </span>
                      )}
                    </div>
                    <h2 className="font-display font-extrabold text-lg sm:text-xl text-navy leading-tight">
                      {card.heading}
                    </h2>
                  </div>

                  <span className="shrink-0 w-8 h-8 rounded-full bg-cream border border-hairline flex items-center justify-center text-navy">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 space-y-3 border-t border-hairline/70 bg-cream/25">
                    <div className="rounded-lg bg-white border border-hairline p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-slate mb-1">
                        Core Role
                      </p>
                      <p className="text-sm text-navy leading-relaxed">{card.coreRole}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-lg bg-white border border-hairline p-3.5">
                        <p
                          className="text-[11px] font-bold uppercase tracking-wider mb-1"
                          style={{ color: meta.color }}
                        >
                          In the DOE Hot Seat
                        </p>
                        <p className="text-xs sm:text-sm text-navy leading-relaxed">
                          {card.doeHotSeat}
                        </p>
                      </div>

                      <div className="rounded-lg bg-white border border-hairline p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-eco-teal mb-1">
                          In REI PH
                        </p>
                        <p className="text-xs sm:text-sm text-navy leading-relaxed">
                          {card.inReiPh}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
