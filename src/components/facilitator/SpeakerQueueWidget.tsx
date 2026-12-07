'use client';

import React from 'react';
import { CheckCircle2, Clock, Mic, RotateCcw, Wifi, MapPin } from 'lucide-react';
import { useWorkshop } from '@/context/WorkshopContext';
import { buildSpeakerQueue } from '@/lib/scoring';

interface SpeakerQueueWidgetProps {
  compact?: boolean;
}

export function SpeakerQueueWidget({ compact = false }: SpeakerQueueWidgetProps) {
  const { state, markSpoken, giveGracePass, resetSpeakerQueue } = useWorkshop();
  const queue = buildSpeakerQueue(state.participants);
  const upNext = queue.find((p) => p.spokenStatus !== 'spoken') ?? null;

  return (
    <div className="editorial-card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hairline">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy text-cream flex items-center justify-center">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-navy leading-tight">
              Last-In, First-On-Mic Queue
            </h3>
            <p className="text-xs text-muted-slate">
              Reverse arrival order · Alternating Online &amp; In-Room
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSpeakerQueue}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-slate hover:text-navy px-2.5 py-1.5 rounded-md border border-hairline bg-cream/60 hover:bg-cream transition-colors"
          title="Reset all speaker statuses"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Queue
        </button>
      </div>

      {queue.length === 0 ? (
        <p className="text-sm text-muted-slate py-6 text-center">
          No participants signed in yet. Arrival timestamps will populate the mic queue automatically.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {upNext && (
            <div className="rounded-lg border border-eco-teal/30 bg-[#EEF8F9] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-eco-teal">
                    Spotlight · Up Next on Mic
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      upNext.attendance === 'Online'
                        ? 'bg-global-blue/10 text-global-blue'
                        : 'bg-hillside-ochre/15 text-hillside-ochre'
                    }`}
                  >
                    {upNext.attendance === 'Online' ? (
                      <Wifi className="w-3 h-3" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    {upNext.attendance}
                  </span>
                </div>
                <p className="font-display font-bold text-lg text-navy truncate">
                  {upNext.nickname}{' '}
                  <span className="font-sans font-normal text-sm text-muted-slate">
                    · {upNext.organization}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => giveGracePass(upNext.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border border-hairline bg-white text-navy hover:bg-cream transition-colors"
                >
                  <Clock className="w-3.5 h-3.5 text-hillside-ochre" />
                  30s Grace Pass
                </button>
                <button
                  type="button"
                  onClick={() => markSpoken(upNext.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-eco-teal text-white hover:bg-[#00575F] transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Spoken
                </button>
              </div>
            </div>
          )}

          {!compact && (
            <div className="divide-y divide-hairline max-h-64 overflow-y-auto pr-1">
              {queue.map((p, index) => {
                const isSpoken = p.spokenStatus === 'spoken';
                const arrivalTime = new Date(p.joinedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                });
                return (
                  <div
                    key={p.id}
                    className={`py-2 flex items-center justify-between gap-2 text-sm ${
                      isSpoken ? 'opacity-55' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-xs font-mono text-muted-slate text-right shrink-0">
                        {index + 1}.
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`font-semibold text-navy truncate ${
                              isSpoken ? 'line-through' : ''
                            }`}
                          >
                            {p.nickname}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                              p.attendance === 'Online'
                                ? 'bg-global-blue/10 text-global-blue'
                                : 'bg-hillside-ochre/15 text-hillside-ochre'
                            }`}
                          >
                            {p.attendance}
                          </span>
                          {p.graceCount > 0 && !isSpoken && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                              Grace ×{p.graceCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-slate truncate">
                          {p.organization} · In at {arrivalTime}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {!isSpoken && (
                        <button
                          type="button"
                          onClick={() => giveGracePass(p.id)}
                          className="text-[11px] font-medium px-2 py-1 rounded border border-hairline bg-white hover:bg-cream text-muted-slate hover:text-navy"
                          title="Give 30s Grace Pass"
                        >
                          30s Grace
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => markSpoken(p.id)}
                        className={`text-[11px] font-semibold px-2 py-1 rounded border transition-colors ${
                          isSpoken
                            ? 'border-hairline bg-cream text-muted-slate hover:text-navy'
                            : 'border-eco-teal/30 bg-eco-teal/10 text-eco-teal hover:bg-eco-teal hover:text-white'
                        }`}
                      >
                        {isSpoken ? 'Undo' : 'Spoken'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
