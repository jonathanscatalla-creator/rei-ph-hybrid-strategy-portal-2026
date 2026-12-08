'use client';

import React, { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  Eraser,
  Eye,
  EyeOff,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  UserX,
  Users,
  Wifi,
} from 'lucide-react';
import { PHASES } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import type { PhaseId } from '@/types/workshop';

interface SessionControlBarProps {
  projectorMode: boolean;
  onToggleProjectorMode: () => void;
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
    clearBoard,
    resetSignUps,
    resetEntireSession,
  } = useWorkshop();

  const [copiedLink, setCopiedLink] = useState(false);
  const [resetMenuOpen, setResetMenuOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'board' | 'signups' | 'all' | null>(null);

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
            onClick={onToggleProjectorMode}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-navy text-cream hover:bg-navy/90 transition-colors"
            title="Hide admin controls for Zoom & projector screen-sharing"
          >
            <Eye className="w-3.5 h-3.5" />
            Projector Clean
          </button>

          {/* Clear Board / Reset Sign-Ups Popover Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setResetMenuOpen((prev) => !prev);
                setConfirmAction(null);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                resetMenuOpen
                  ? 'bg-red-50 text-red-700 border-red-300'
                  : 'border-hairline bg-white text-navy hover:text-red-700 hover:border-red-200'
              }`}
              title="Clear board outputs or reset participant sign-ups"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear / Reset
            </button>

            {resetMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#CBD5E1] bg-white shadow-lg p-2.5 z-50 space-y-1.5">
                <p className="px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                  Session Reset Controls
                </p>

                {/* 1. Clear Board Only */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirmAction === 'board') {
                      clearBoard();
                      setConfirmAction(null);
                      setResetMenuOpen(false);
                    } else {
                      setConfirmAction('board');
                    }
                  }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-xs transition-colors flex items-start gap-2.5 ${
                    confirmAction === 'board'
                      ? 'bg-amber-600 text-white'
                      : 'hover:bg-cream text-navy'
                  }`}
                >
                  <Eraser className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {confirmAction === 'board' ? 'Click again to Clear Board' : 'Clear Board Only'}
                    </p>
                    <p
                      className={`text-[11px] ${
                        confirmAction === 'board' ? 'text-white/90' : 'text-[#475569]'
                      }`}
                    >
                      Clears votes, reflections, news, puzzle &amp; links. Keeps sign-ups.
                    </p>
                  </div>
                </button>

                {/* 2. Reset Sign-Ups Only */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirmAction === 'signups') {
                      resetSignUps();
                      setConfirmAction(null);
                      setResetMenuOpen(false);
                    } else {
                      setConfirmAction('signups');
                    }
                  }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-xs transition-colors flex items-start gap-2.5 ${
                    confirmAction === 'signups'
                      ? 'bg-red-600 text-white'
                      : 'hover:bg-cream text-navy'
                  }`}
                >
                  <UserX className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {confirmAction === 'signups'
                        ? 'Click again to Reset Sign-Ups'
                        : 'Reset Sign-Ups (0 / 20)'}
                    </p>
                    <p
                      className={`text-[11px] ${
                        confirmAction === 'signups' ? 'text-white/90' : 'text-[#475569]'
                      }`}
                    >
                      Removes all signed-in participants and returns to Lobby.
                    </p>
                  </div>
                </button>

                {/* 3. Full Reset (Board + Sign-Ups) */}
                <button
                  type="button"
                  onClick={() => {
                    if (confirmAction === 'all') {
                      resetEntireSession();
                      setConfirmAction(null);
                      setResetMenuOpen(false);
                    } else {
                      setConfirmAction('all');
                    }
                  }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-xs transition-colors flex items-start gap-2.5 border-t border-hairline mt-1 pt-2.5 ${
                    confirmAction === 'all'
                      ? 'bg-red-700 text-white'
                      : 'hover:bg-red-50 text-red-700'
                  }`}
                >
                  <Trash2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      {confirmAction === 'all'
                        ? 'Click again for Full Reset'
                        : 'Full Reset (Board + Sign-Ups)'}
                    </p>
                    <p
                      className={`text-[11px] ${
                        confirmAction === 'all' ? 'text-white/90' : 'text-red-600/80'
                      }`}
                    >
                      Wipes everything for a completely fresh workshop.
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
