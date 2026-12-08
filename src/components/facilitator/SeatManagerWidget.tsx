'use client';

import React, { useState } from 'react';
import { MapPin, UserMinus, UserX, Users, Wifi } from 'lucide-react';
import { useWorkshop } from '@/context/WorkshopContext';

export function SeatManagerWidget() {
  const {
    state,
    maxParticipants,
    isSessionFull,
    remainingSeats,
    removeParticipant,
    resetSignUps,
  } = useWorkshop();
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const sorted = [...state.participants].sort((a, b) => a.joinedAt - b.joinedAt);
  const pct = Math.min(100, Math.round((sorted.length / maxParticipants) * 100));

  return (
    <div className="editorial-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-hairline">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isSessionFull ? 'bg-red-600 text-white' : 'bg-navy text-cream'
            }`}
          >
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-navy leading-tight">
              Capacity &amp; Seat Manager ({sorted.length} / {maxParticipants} Occupied)
            </h3>
            <p className="text-xs text-muted-slate">
              {isSessionFull
                ? 'Session is at maximum 20-user capacity. Remove an inactive or duplicate seat to admit someone new.'
                : `${remainingSeats} simultaneous seat${remainingSeats === 1 ? '' : 's'} remaining.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {sorted.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirmClearAll) {
                  resetSignUps();
                  setConfirmClearAll(false);
                } else {
                  setConfirmClearAll(true);
                }
              }}
              onBlur={() => setConfirmClearAll(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold border transition-colors ${
                confirmClearAll
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
              }`}
            >
              <UserX className="w-3.5 h-3.5" />
              {confirmClearAll ? 'Confirm Reset All Sign-Ups?' : 'Reset All Sign-Ups'}
            </button>
          )}

          <div className="w-full sm:w-44 space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className={isSessionFull ? 'text-red-600' : 'text-navy'}>
                {isSessionFull ? 'FULL' : `${pct}% Filled`}
              </span>
              <span className="font-mono text-muted-slate">
                {sorted.length}/{maxParticipants}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-cream border border-hairline overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  isSessionFull
                    ? 'bg-red-600'
                    : sorted.length >= 16
                      ? 'bg-hillside-ochre'
                      : 'bg-eco-teal'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted-slate text-center py-4">
          All {maxParticipants} seats are currently open.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
          {sorted.map((p, idx) => (
            <div
              key={p.id}
              className="rounded-lg border border-hairline bg-cream/40 px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-muted-slate">
                    #{idx + 1}
                  </span>
                  <span className="font-semibold text-sm text-navy truncate">
                    {p.nickname}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-muted-slate truncate">
                  {p.attendance === 'Online' ? (
                    <Wifi className="w-3 h-3 text-global-blue shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 text-hillside-ochre shrink-0" />
                  )}
                  <span className="truncate">{p.organization}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeParticipant(p.id)}
                className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded border border-hairline bg-white text-[11px] font-semibold text-muted-slate hover:text-red-600 hover:border-red-200 transition-colors"
                title={`Remove ${p.nickname} to free a seat`}
              >
                <UserMinus className="w-3.5 h-3.5" />
                Free
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
