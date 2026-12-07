'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, LogOut, MapPin, Shield, Wifi } from 'lucide-react';
import { PHASES } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { Phase0Lobby } from '@/components/phases/Phase0Lobby';
import { PhaseStage } from '@/components/PhaseStage';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ParticipantPortal() {
  const { state, hydrated, currentParticipant, leaveParticipantIdentity } = useWorkshop();
  const activePhaseDef = PHASES.find((p) => p.id === state.activePhase) ?? PHASES[0];

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-sm font-medium text-muted-slate">Connecting to live session...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean Participant Header — strictly spoiler-free during Phase 0 & Phase 1 */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-navy text-cream font-display font-bold text-xs flex items-center justify-center shrink-0">
              REI
            </div>
            <div className="min-w-0 leading-tight">
              <p className="font-display font-bold text-sm text-navy truncate">
                REI Philippines
              </p>
              <p className="text-[11px] text-muted-slate truncate">
                {activePhaseDef.isBlind
                  ? 'Cabinet Briefing · Live Session'
                  : activePhaseDef.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cream border border-hairline font-mono text-xs sm:text-sm font-bold text-navy">
              <Clock className="w-3.5 h-3.5 text-eco-teal" />
              {formatTimer(state.timer.secondsRemaining)}
            </div>

            {currentParticipant && (
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-cream/60 border border-hairline text-xs">
                <span className="font-semibold text-navy">{currentParticipant.nickname}</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    currentParticipant.attendance === 'Online'
                      ? 'text-global-blue'
                      : 'text-hillside-ochre'
                  }`}
                >
                  {currentParticipant.attendance === 'Online' ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <MapPin className="w-3 h-3" />
                  )}
                  {currentParticipant.attendance}
                </span>
                <button
                  type="button"
                  onClick={leaveParticipantIdentity}
                  className="text-muted-slate hover:text-red-600 ml-1"
                  title="Switch participant identity"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Synced Workshop Stage */}
      <main className="flex-1">
        {!currentParticipant ? (
          <Phase0Lobby role="participant" />
        ) : (
          <PhaseStage activePhase={state.activePhase} role="participant" />
        )}
      </main>

      {/* Discreet Footer with Facilitator Console link */}
      <footer className="no-print border-t border-hairline bg-white/70 py-3 px-4 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-muted-slate">
          <span>REI PH Steering Committee · Pre-Strategy Planning Session · Dec 9, 2026</span>
          <Link
            href="/facilitator"
            className="inline-flex items-center gap-1 font-semibold text-navy hover:text-global-blue transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Facilitator Console
          </Link>
        </div>
      </footer>
    </div>
  );
}
