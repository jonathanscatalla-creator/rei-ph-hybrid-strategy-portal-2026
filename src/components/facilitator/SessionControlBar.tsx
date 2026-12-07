'use client';

import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Eye,
  EyeOff,
  MapPin,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  Wifi,
} from 'lucide-react';
import { PHASES } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import type { PhaseId } from '@/types/workshop';

interface SessionControlBarProps {
  projectorMode: boolean;
  onToggleProjectorMode: () => void;
  showSpeakerDrawer: boolean;
  onToggleSpeakerDrawer: () => void;
  showSeatManager: boolean;
  onToggleSeatManager: () => void;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SessionControlBar({
  projectorMode,
  onToggleProjectorMode,
  showSpeakerDrawer,
  onToggleSpeakerDrawer,
  showSeatManager,
  onToggleSeatManager,
}: SessionControlBarProps) {
  const {
    state,
    syncMode,
    maxParticipants,
    isSessionFull,
    setActivePhase,
    toggleTimer,
    adjustTimer,
    resetTimerForPhase,
    seedDemoCabinet,
    resetEntireSession,
  } = useWorkshop();

  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const inRoomCount = state.participants.filter((p) => p.attendance === 'In-Room').length;
  const onlineCount = state.participants.filter((p) => p.attendance === 'Online').length;

  const currentIdx = PHASES.findIndex((p) => p.id === state.activePhase);
  const isTimerLow = state.timer.secondsRemaining > 0 && state.timer.secondsRemaining <= 60;

  const handleCopyJoinLink = () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/join`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  if (projectorMode) {
    return (
      <div className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-hairline px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-sm tracking-wide uppercase text-navy">
            REI Philippines
          </span>
          <span className="text-hairline">|</span>
          <span className="text-sm font-medium text-muted-slate truncate">
            {PHASES[currentIdx]?.title}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            className={`font-mono text-base font-bold px-3 py-1 rounded-md border ${
              isTimerLow
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-cream text-navy border-hairline'
            }`}
          >
            {formatTime(state.timer.secondsRemaining)}
          </div>
          <button
            type="button"
            onClick={onToggleProjectorMode}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border border-hairline bg-white text-muted-slate hover:text-navy hover:bg-cream transition-colors"
            title="Exit Projector Clean Mode"
          >
            <EyeOff className="w-3.5 h-3.5" />
            Show Controls
          </button>
        </div>
      </div>
    );
  }

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-hairline shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Sync Status + Phase Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 pr-2 border-r border-hairline">
            <div className="w-7 h-7 rounded-md bg-navy text-cream font-display font-bold text-xs flex items-center justify-center">
              REI
            </div>
            <div className="leading-tight">
              <p className="font-display font-bold text-sm text-navy">Facilitator Console</p>
              <p className="text-[10px] font-medium text-muted-slate flex items-center gap-1">
                <Database className="w-2.5 h-2.5 text-eco-teal" />
                {syncMode === 'supabase' ? 'Supabase Live Sync' : 'Local Demo Sync'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => setActivePhase(PHASES[currentIdx - 1].id)}
              className="p-1.5 rounded-md border border-hairline bg-cream/50 text-navy hover:bg-cream disabled:opacity-35 transition-colors"
              title="Previous Phase"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <select
              aria-label="Master Active Phase"
              value={state.activePhase}
              onChange={(e) => setActivePhase(e.target.value as PhaseId)}
              className="text-xs sm:text-sm font-semibold text-navy bg-cream/60 border border-hairline rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-global-blue/30 max-w-[210px] sm:max-w-[260px]"
            >
              {PHASES.map((phase) => (
                <option key={phase.id} value={phase.id}>
                  {phase.shortLabel} — {phase.subtitle}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={currentIdx >= PHASES.length - 1}
              onClick={() => setActivePhase(PHASES[currentIdx + 1].id)}
              className="p-1.5 rounded-md border border-hairline bg-cream/50 text-navy hover:bg-cream disabled:opacity-35 transition-colors"
              title="Next Phase"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Live Countdown Timer */}
        <div className="flex items-center gap-1.5 bg-cream/70 border border-hairline rounded-lg px-2 py-1">
          <button
            type="button"
            onClick={() => adjustTimer(-60)}
            className="p-1 rounded hover:bg-white text-muted-slate hover:text-navy transition-colors"
            title="Subtract 1 minute"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <span
            className={`font-mono font-bold text-sm sm:text-base min-w-[54px] text-center ${
              isTimerLow ? 'text-red-600' : 'text-navy'
            }`}
          >
            {formatTime(state.timer.secondsRemaining)}
          </span>

          <button
            type="button"
            onClick={() => adjustTimer(60)}
            className="p-1 rounded hover:bg-white text-muted-slate hover:text-navy transition-colors"
            title="Add 1 minute"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleTimer}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              state.timer.isRunning
                ? 'bg-hillside-ochre text-white hover:bg-[#8A6332]'
                : 'bg-navy text-white hover:bg-navy/90'
            }`}
          >
            {state.timer.isRunning ? (
              <>
                <Pause className="w-3 h-3" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3 h-3" /> Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => resetTimerForPhase()}
            className="p-1 rounded hover:bg-white text-muted-slate hover:text-navy transition-colors"
            title="Reset timer to phase default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Participant Counters + Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSeatManager}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
              showSeatManager
                ? 'bg-navy text-cream border-navy'
                : isSessionFull
                  ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                  : 'bg-cream/70 text-navy border-hairline hover:bg-cream'
            }`}
            title="Manage 20-user capacity & free inactive seats"
          >
            <Users className="w-3.5 h-3.5" />
            <span>
              {state.participants.length}/{maxParticipants}
            </span>
            <span className="text-hairline hidden sm:inline">|</span>
            <span className="hidden sm:inline-flex items-center gap-0.5 text-hillside-ochre">
              <MapPin className="w-3 h-3" />
              {inRoomCount}
            </span>
            <span className="hidden sm:inline-flex items-center gap-0.5 text-global-blue">
              <Wifi className="w-3 h-3" />
              {onlineCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSpeakerDrawer}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
              showSpeakerDrawer
                ? 'bg-eco-teal text-white border-eco-teal'
                : 'bg-white text-navy border-hairline hover:bg-cream'
            }`}
            title="Toggle Last-In, First-On-Mic Speaker Queue"
          >
            <Mic className="w-3.5 h-3.5" />
            Mic Queue
          </button>

          <button
            type="button"
            onClick={handleCopyJoinLink}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border border-hairline bg-white text-navy hover:bg-cream transition-colors"
            title="Copy Participant /join URL"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-eco-teal" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Join Link
              </>
            )}
          </button>

          <button
            type="button"
            onClick={seedDemoCabinet}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border border-eco-teal/30 bg-[#EEF8F9] text-eco-teal hover:bg-eco-teal hover:text-white transition-colors"
            title="Seed 8 realistic sample participants across all phases for rehearsal"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Seed Demo Cabinet (8)
          </button>

          <button
            type="button"
            onClick={onToggleProjectorMode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-navy text-cream hover:bg-navy/90 transition-colors"
            title="Hide admin controls for Zoom & projector screen-sharing"
          >
            <Eye className="w-3.5 h-3.5" />
            Projector Clean
          </button>

          {confirmReset ? (
            <button
              type="button"
              onClick={() => {
                resetEntireSession();
                setConfirmReset(false);
              }}
              onBlur={() => setConfirmReset(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-red-600 text-white hover:bg-red-700"
            >
              Confirm Clear?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="p-1.5 rounded-md border border-hairline text-muted-slate hover:text-red-600 hover:border-red-200 transition-colors"
              title="Reset entire session to blank"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
