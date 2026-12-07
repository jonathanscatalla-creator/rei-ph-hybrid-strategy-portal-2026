'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  UserMinus,
  Users,
  Wifi,
} from 'lucide-react';
import { ORGANIZATIONS } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import type { AttendanceMode, Organization } from '@/types/workshop';

interface Phase0LobbyProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

export function Phase0Lobby({ role, projectorMode = false }: Phase0LobbyProps) {
  const {
    state,
    currentParticipant,
    maxParticipants,
    isSessionFull,
    remainingSeats,
    joinSession,
    removeParticipant,
    advancePhase,
  } = useWorkshop();
  const [nickname, setNickname] = useState('');
  const [organization, setOrganization] = useState<Organization>(ORGANIZATIONS[0]);
  const [attendance, setAttendance] = useState<AttendanceMode>('In-Room');
  const [error, setError] = useState('');
  const [joinUrl, setJoinUrl] = useState('/join');

  useEffect(() => {
    setJoinUrl(`${window.location.origin}/join`);
  }, []);

  const sortedByArrival = [...state.participants].sort((a, b) => a.joinedAt - b.joinedAt);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setError('Please enter your nickname to take the oath.');
      return;
    }
    const result = joinSession({ nickname: nickname.trim(), organization, attendance });
    if (!result.ok) {
      setError(
        `Session is at full capacity (${maxParticipants}/${maxParticipants} seats). Please ask the Facilitator to free an inactive seat.`
      );
      return;
    }
    setError('');
  };

  if (role === 'participant') {
    if (currentParticipant) {
      return (
        <div className="max-w-xl mx-auto px-4 py-8 sm:py-12">
          <div className="editorial-card p-6 sm:p-8 text-center">
            <div className="w-14 h-14 rounded-full bg-eco-teal/10 text-eco-teal flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-eco-teal mb-2">
              Oath Taken · Cabinet Lobby
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy mb-2">
              Welcome, Secretary {currentParticipant.nickname}
            </h1>
            <p className="text-sm text-muted-slate mb-6">
              {currentParticipant.organization} ·{' '}
              <span className="font-semibold text-navy">{currentParticipant.attendance}</span>
            </p>

            <div className="rounded-lg bg-cream border border-hairline p-4 mb-6 text-left">
              <p className="text-sm font-medium text-navy leading-relaxed">
                You&apos;re checked in and synced to the live session. Your screen will automatically
                advance as soon as the Facilitator opens Move 1.
              </p>
            </div>

            <div className="text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-slate mb-2.5">
                Cabinet Members in Lobby ({sortedByArrival.length} / {maxParticipants} Seats)
              </p>
              <div className="flex flex-wrap gap-2">
                {sortedByArrival.map((p) => (
                  <span
                    key={p.id}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                      p.id === currentParticipant.id
                        ? 'bg-navy text-cream border-navy'
                        : 'bg-white text-navy border-hairline'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-innovation-green" />
                    {p.nickname}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-xl mx-auto px-4 py-6 sm:py-10">
        <div className="editorial-card overflow-hidden">
          <div className="bg-navy text-cream px-6 py-7 sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-cream/70">
                REI Philippines · December 9, 2026
              </p>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  isSessionFull
                    ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                    : 'bg-white/10 text-cream/90 border border-white/15'
                }`}
              >
                {sortedByArrival.length} / {maxParticipants} Seats Filled
              </span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight mb-3">
              Congratulations, Secretary!
            </h1>
            <p className="text-sm sm:text-base text-cream/85 leading-relaxed">
              Malacañang just called. Against your better judgment, you said yes—you are now the
              Secretary of the Department of Energy. Survive your term in five moves.
            </p>
          </div>

          {isSessionFull ? (
            <div className="p-6 sm:p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display font-extrabold text-2xl text-navy">
                  Session Full ({maxParticipants} / {maxParticipants} Capacity Reached)
                </h2>
                <p className="text-sm text-muted-slate leading-relaxed max-w-md mx-auto">
                  All {maxParticipants} simultaneous workshop seats are currently occupied. Please
                  let the Facilitator know—as soon as a duplicate or inactive seat is freed, this
                  sign-in form will unlock automatically.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              <div>
                <label
                  htmlFor="participant-nickname"
                  className="block text-sm font-semibold text-navy mb-1.5"
                >
                  Nickname <span className="text-red-600">*</span>
                </label>
                <input
                  id="participant-nickname"
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g., Marga, Carlo, Liza..."
                  className="w-full rounded-lg border border-hairline bg-white px-3.5 py-2.5 text-base text-navy placeholder:text-muted-slate/60 focus:outline-none focus:ring-2 focus:ring-global-blue/30 focus:border-global-blue"
                />
                {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
              </div>

              <div>
                <label
                  htmlFor="participant-org"
                  className="block text-sm font-semibold text-navy mb-1.5"
                >
                  Organization
                </label>
                <select
                  id="participant-org"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value as Organization)}
                  className="w-full rounded-lg border border-hairline bg-white px-3.5 py-2.5 text-base text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30 focus:border-global-blue"
                >
                  {ORGANIZATIONS.map((org) => (
                    <option key={org} value={org}>
                      {org}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-semibold text-navy mb-2">
                  How are you joining today?
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(['In-Room', 'Online'] as AttendanceMode[]).map((mode) => {
                    const selected = attendance === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setAttendance(mode)}
                        className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg border text-sm font-semibold transition-all ${
                          selected
                            ? 'bg-navy text-cream border-navy shadow-sm'
                            : 'bg-cream/40 text-navy border-hairline hover:bg-cream'
                        }`}
                      >
                        {mode === 'In-Room' ? (
                          <MapPin className="w-4 h-4" />
                        ) : (
                          <Wifi className="w-4 h-4" />
                        )}
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-global-blue text-white font-display font-bold text-base tracking-wide hover:bg-[#0040CC] transition-colors shadow-sm"
              >
                Take the Oath &amp; Enter Lobby
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-muted-slate">
                {remainingSeats} of {maxParticipants} simultaneous workshop seats available
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Facilitator / Projector Stage View
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="editorial-card overflow-hidden">
        <div className="bg-navy text-cream px-6 py-8 sm:px-10 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-cream/70 mb-2">
              REI Philippines Steering Committee · Hybrid Strategy Workshop
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight mb-3">
              Congratulations, Secretary!
            </h1>
            <p className="text-base sm:text-lg text-cream/85 leading-relaxed">
              Malacañang just called. Against your better judgment, you said yes—you are now the
              Secretary of the Department of Energy. Survive your term in five moves.
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 rounded-xl p-5 shrink-0 min-w-[240px]">
            <p className="text-xs font-semibold uppercase tracking-wider text-cream/70 mb-1">
              Participant Join Link
            </p>
            <p className="font-mono text-sm sm:text-base font-bold text-white break-all">
              {joinUrl}
            </p>
            <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-cream/80">
              <span>Sworn-In Cabinet</span>
              <span
                className={`font-display font-bold text-xl ${
                  isSessionFull ? 'text-red-300' : 'text-innovation-green'
                }`}
              >
                {state.participants.length} / {maxParticipants}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-eco-teal" />
              <h2 className="font-display font-bold text-xl text-navy">
                Live Cabinet Lobby ({sortedByArrival.length} / {maxParticipants})
              </h2>
            </div>
            {!projectorMode && (
              <button
                type="button"
                onClick={advancePhase}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
              >
                Open Move 1: Press Conference
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {sortedByArrival.length === 0 ? (
            <div className="rounded-xl border border-dashed border-hairline bg-cream/50 py-12 px-4 text-center">
              <p className="font-display font-semibold text-lg text-navy mb-1">
                Waiting for Cabinet Secretaries to take the oath...
              </p>
              <p className="text-sm text-muted-slate">
                Share <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-hairline">/join</code> or click{' '}
                <strong>Seed Demo Cabinet (8)</strong> in the top bar to rehearse solo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {sortedByArrival.map((p, idx) => {
                const timeStr = new Date(p.joinedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                return (
                  <div
                    key={p.id}
                    className="rounded-lg border border-hairline bg-cream/40 p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display font-bold text-base text-navy truncate">
                          {p.nickname}
                        </p>
                        <p className="text-xs text-muted-slate truncate">{p.organization}</p>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          p.attendance === 'Online'
                            ? 'bg-global-blue/10 text-global-blue'
                            : 'bg-hillside-ochre/15 text-hillside-ochre'
                        }`}
                      >
                        {p.attendance}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-muted-slate pt-1.5 border-t border-hairline/70">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {timeStr}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">#{idx + 1}</span>
                        {!projectorMode && (
                          <button
                            type="button"
                            onClick={() => removeParticipant(p.id)}
                            className="text-muted-slate hover:text-red-600 transition-colors"
                            title={`Remove ${p.nickname} to free seat`}
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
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
