'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Send,
  Star,
  Tag,
} from 'lucide-react';
import { REFLECTION_COLUMNS } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import type { ReflectionColumn } from '@/types/workshop';

interface Phase3H1PulseProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

export function Phase3H1Pulse({ role, projectorMode = false }: Phase3H1PulseProps) {
  const {
    state,
    currentParticipant,
    addReflection,
    toggleStarReflection,
    setReflectionCluster,
    updateH1Config,
  } = useWorkshop();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPreRead, setEditingPreRead] = useState(false);
  const [draftSummary, setDraftSummary] = useState(state.h1Summary);
  const [draftUrl, setDraftUrl] = useState(state.h1PreReadUrl);

  const [columnDrafts, setColumnDrafts] = useState<Record<ReflectionColumn, string>>({
    changing: '',
    moreOf: '',
    differently: '',
    missing: '',
  });
  const [columnAnonymous, setColumnAnonymous] = useState<Record<ReflectionColumn, boolean>>({
    changing: false,
    moreOf: false,
    differently: false,
    missing: false,
  });

  const handlePostInColumn = (e: React.FormEvent, column: ReflectionColumn) => {
    e.preventDefault();
    const text = columnDrafts[column].trim();
    if (!text) return;
    addReflection({
      column,
      text,
      authorName:
        currentParticipant?.nickname ?? (role === 'facilitator' ? 'Facilitator' : 'Guest'),
      authorOrg: currentParticipant?.organization ?? 'Secretariat / Guest',
      isAnonymous: columnAnonymous[column],
    });
    setColumnDrafts((prev) => ({ ...prev, [column]: '' }));
  };

  const handleSavePreRead = () => {
    updateH1Config(draftSummary, draftUrl);
    setEditingPreRead(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Session Aim Banner */}
      <div className="editorial-card border-l-4 border-l-eco-teal p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-eco-teal mb-1">
            Phase 3 · Context &amp; H1 Baseline Pulse Check (10 Min)
          </p>
          <p className="font-display font-extrabold text-lg sm:text-xl text-navy leading-snug">
            Today: Envision REI PH&apos;s 2030 ambition and impact (stay out of the tactical).{' '}
            <span className="text-[#334155] font-semibold">
              January 26–27, 2027: Map how to get from H1 to H3.
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-navy hover:bg-navy/90 text-sm font-bold text-white transition-colors"
        >
          <BookOpen className="w-4 h-4 text-innovation-green" />
          H1 2026 Pre-Read
          {drawerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Collapsible H1 Pre-Read Drawer */}
      {drawerOpen && (
        <div className="editorial-card p-5 sm:p-6 bg-[#FAF5EE] border-[#E6D4BC] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-navy">
                H1 Baseline Summary · June 2026 MEL Recap &amp; 2026 Milestones
              </h2>
              <p className="text-xs text-[#475569]">
                Shared reference context to ground our reflections before leaping to 2030.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {state.h1PreReadUrl && (
                <a
                  href={state.h1PreReadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-hairline text-xs font-semibold text-global-blue hover:bg-cream"
                >
                  Open External Pre-Read Doc
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {role === 'facilitator' && !projectorMode && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftSummary(state.h1Summary);
                    setDraftUrl(state.h1PreReadUrl);
                    setEditingPreRead((prev) => !prev);
                  }}
                  className="px-3 py-1.5 rounded-md bg-navy text-white text-xs font-semibold"
                >
                  {editingPreRead ? 'Cancel Edit' : 'Edit Pre-Read'}
                </button>
              )}
            </div>
          </div>

          {editingPreRead ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  H1 2026 Summary Notes
                </label>
                <textarea
                  rows={5}
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  className="w-full rounded-lg border border-hairline bg-white p-3 text-sm text-navy"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  External Pre-Read URL
                </label>
                <input
                  type="url"
                  value={draftUrl}
                  onChange={(e) => setDraftUrl(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="w-full rounded-lg border border-hairline bg-white px-3 py-2 text-sm text-navy"
                />
              </div>
              <button
                type="button"
                onClick={handleSavePreRead}
                className="px-4 py-2 rounded-lg bg-eco-teal text-white text-xs font-bold"
              >
                Save Pre-Read Summary
              </button>
            </div>
          ) : (
            <div className="whitespace-pre-line text-sm text-navy leading-relaxed bg-white/80 rounded-lg border border-hairline p-4">
              {state.h1Summary || (
                <span className="text-[#475569] italic">
                  No H1 2026 pre-read notes added yet. Facilitators can click &ldquo;Edit
                  Pre-Read&rdquo; to paste the June 2026 MEL workshop recap and external doc link.
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4 Side-by-Side Reflection Panels — Each with its own composer & live cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {REFLECTION_COLUMNS.map((col) => {
          const cards = state.reflections.filter((r) => r.column === col.key);
          const draftVal = columnDrafts[col.key];
          const isAnon = columnAnonymous[col.key];

          return (
            <div key={col.key} className="editorial-card overflow-hidden flex flex-col">
              {/* Panel Question Header */}
              <div
                className="px-4 py-3.5 border-b border-hairline bg-cream/60 flex items-start justify-between gap-2"
                style={{ borderTop: `4px solid ${col.accent}` }}
              >
                <h2 className="font-display font-extrabold text-sm sm:text-base text-navy leading-snug">
                  {col.title}
                </h2>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-white border border-[#CBD5E1] text-navy shrink-0">
                  {cards.length}
                </span>
              </div>

              {/* Per-Panel Inline Composer */}
              {!projectorMode && (
                <form
                  onSubmit={(e) => handlePostInColumn(e, col.key)}
                  className="p-3 border-b border-hairline bg-[#F8FAFC] space-y-2"
                >
                  <textarea
                    rows={2}
                    aria-label={col.title}
                    value={draftVal}
                    onChange={(e) =>
                      setColumnDrafts((prev) => ({ ...prev, [col.key]: e.target.value }))
                    }
                    placeholder={col.placeholder}
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-navy placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-global-blue/30 resize-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isAnon}
                        onChange={(e) =>
                          setColumnAnonymous((prev) => ({
                            ...prev,
                            [col.key]: e.target.checked,
                          }))
                        }
                        className="rounded border-[#CBD5E1] text-global-blue focus:ring-global-blue"
                      />
                      Anonymous
                    </label>
                    <button
                      type="submit"
                      disabled={!draftVal.trim()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-global-blue text-white text-xs font-bold hover:bg-[#0040CC] disabled:opacity-40 transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Post Card
                    </button>
                  </div>
                </form>
              )}

              {/* Live Submitted Cards inside this Panel */}
              <div className="p-3 space-y-2.5 max-h-[540px] overflow-y-auto">
                {cards.length === 0 ? (
                  <p className="text-xs text-[#475569] text-center py-6 italic">
                    No reflections posted yet.
                  </p>
                ) : (
                  cards.map((card) => (
                    <div
                      key={card.id}
                      className={`rounded-lg border p-3 space-y-2 transition-colors ${
                        card.starred
                          ? 'bg-[#FFFDF5] border-hillside-ochre/60 shadow-sm'
                          : 'bg-white border-hairline'
                      }`}
                    >
                      <p className="text-sm text-navy leading-relaxed">{card.text}</p>

                      {card.clusterTag && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-eco-teal/10 text-eco-teal">
                          <Tag className="w-3 h-3" />
                          {card.clusterTag}
                        </span>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-hairline/70">
                        <span className="text-[11px] font-medium text-[#475569] truncate">
                          {card.isAnonymous
                            ? 'Anonymous'
                            : `${card.authorName} · ${card.authorOrg}`}
                        </span>

                        {role === 'facilitator' && !projectorMode && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const tag = window.prompt(
                                  'Cluster / theme tag (leave blank to clear):',
                                  card.clusterTag ?? ''
                                );
                                if (tag !== null) setReflectionCluster(card.id, tag);
                              }}
                              className="p-1 rounded hover:bg-cream text-[#475569] hover:text-navy"
                              title="Assign cluster theme tag"
                            >
                              <Tag className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleStarReflection(card.id)}
                              className={`p-1 rounded transition-colors ${
                                card.starred
                                  ? 'text-hillside-ochre'
                                  : 'text-[#475569] hover:text-hillside-ochre'
                              }`}
                              title={card.starred ? 'Unstar reflection' : 'Star highlight'}
                            >
                              <Star
                                className="w-4 h-4"
                                fill={card.starred ? '#A67A41' : 'none'}
                              />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
