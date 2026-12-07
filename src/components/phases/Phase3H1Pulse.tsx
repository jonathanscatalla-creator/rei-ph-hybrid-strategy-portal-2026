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

  const [selectedColumn, setSelectedColumn] = useState<ReflectionColumn>('changing');
  const [reflectionText, setReflectionText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleAddReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    addReflection({
      column: selectedColumn,
      text: reflectionText.trim(),
      authorName: currentParticipant?.nickname ?? (role === 'facilitator' ? 'Facilitator' : 'Guest'),
      authorOrg: currentParticipant?.organization ?? 'Secretariat / Guest',
      isAnonymous,
    });
    setReflectionText('');
  };

  const handleSavePreRead = () => {
    updateH1Config(draftSummary, draftUrl);
    setEditingPreRead(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Session Aim Banner */}
      <div className="editorial-card bg-navy text-cream p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-innovation-green mb-1">
            Phase 3 · Context &amp; H1 Baseline Pulse Check (10 Min)
          </p>
          <p className="font-display font-bold text-lg sm:text-xl leading-snug">
            Today: Envision REI PH&apos;s 2030 ambition and impact (stay out of the tactical).{' '}
            <span className="text-cream/80 font-normal">
              January 26–27, 2027: Map how to get from H1 to H3.
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-sm font-semibold text-white transition-colors"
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
              <p className="text-xs text-muted-slate">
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
                  className="px-3 py-1.5 rounded-md bg-navy text-cream text-xs font-semibold"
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
                <span className="text-muted-slate italic">
                  No H1 2026 pre-read notes added yet. Facilitators can click &ldquo;Edit Pre-Read&rdquo; to paste the June 2026 MEL workshop recap and external doc link.
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Submission Composer (shown for Participants & non-projector Facilitator) */}
      {!projectorMode && (
        <form onSubmit={handleAddReflection} className="editorial-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4">
              <label htmlFor="reflection-column" className="block text-xs font-semibold text-muted-slate mb-1">
                Reflection Column
              </label>
              <select
                id="reflection-column"
                value={selectedColumn}
                onChange={(e) => setSelectedColumn(e.target.value as ReflectionColumn)}
                className="w-full rounded-lg border border-hairline bg-cream/40 px-3 py-2.5 text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
              >
                {REFLECTION_COLUMNS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-8">
              <label htmlFor="reflection-input" className="block text-xs font-semibold text-muted-slate mb-1">
                Add a short reflection card
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="reflection-input"
                  type="text"
                  value={reflectionText}
                  onChange={(e) => setReflectionText(e.target.value)}
                  placeholder={
                    REFLECTION_COLUMNS.find((c) => c.key === selectedColumn)?.placeholder
                  }
                  className="flex-1 rounded-lg border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
                />
                <button
                  type="submit"
                  disabled={!reflectionText.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-global-blue text-white text-sm font-bold hover:bg-[#0040CC] disabled:opacity-40 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                  Post Card
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-muted-slate cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="rounded border-hairline text-global-blue focus:ring-global-blue"
              />
              Post anonymously (hide my name &amp; organization)
            </label>
            <span className="text-xs text-muted-slate">
              {state.reflections.length} total cards on wall
            </span>
          </div>
        </form>
      )}

      {/* 4-Column Live Reflection Wall */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {REFLECTION_COLUMNS.map((col) => {
          const cards = state.reflections.filter((r) => r.column === col.key);
          return (
            <div key={col.key} className="editorial-card overflow-hidden">
              <div
                className="px-4 py-3 border-b border-hairline bg-cream/50 flex items-start justify-between gap-2"
                style={{ borderTop: `3px solid ${col.accent}` }}
              >
                <h3 className="font-display font-bold text-sm sm:text-base text-navy leading-snug">
                  {col.title}
                </h3>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-white border border-hairline text-muted-slate shrink-0">
                  {cards.length}
                </span>
              </div>

              <div className="p-3 space-y-2.5 max-h-[540px] overflow-y-auto">
                {cards.length === 0 ? (
                  <p className="text-xs text-muted-slate text-center py-6 italic">
                    No reflections yet.
                  </p>
                ) : (
                  cards.map((card) => (
                    <div
                      key={card.id}
                      className={`rounded-lg border p-3 space-y-2 transition-colors ${
                        card.starred
                          ? 'bg-[#FFFDF5] border-hillside-ochre/50 shadow-sm'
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
                        <span className="text-[11px] text-muted-slate truncate">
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
                              className="p-1 rounded hover:bg-cream text-muted-slate hover:text-navy"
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
                                  : 'text-muted-slate/50 hover:text-hillside-ochre'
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
