'use client';

import React, { useState } from 'react';
import {
  Download,
  FileJson,
  FileText,
  Printer,
  Send,
  Star,
  Sparkles,
} from 'lucide-react';
import { HORIZON_META, PUZZLE_ORG_META, PUZZLE_ORGS, REFLECTION_COLUMNS } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { downloadTextFile, generateMarkdownBrief } from '@/lib/exporters';
import { computeVoiceProfile } from '@/lib/scoring';
import { ThreeHorizonsDiagram } from '@/components/illustrations/ThreeHorizonsDiagram';
import type { HorizonKey } from '@/types/workshop';

interface Phase6SynthesisProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

const HORIZONS: HorizonKey[] = ['H1', 'H2', 'H3'];

export function Phase6Synthesis({ role, projectorMode = false }: Phase6SynthesisProps) {
  const { state, currentParticipant, addMissingPiece } = useWorkshop();
  const [missingNote, setMissingNote] = useState('');

  const profiles = state.participants.map((p) => ({
    participant: p,
    profile: computeVoiceProfile(p.rankings),
  }));

  const primaryCounts: Record<HorizonKey, number> = { H1: 0, H2: 0, H3: 0 };
  profiles.forEach(({ profile }) => {
    if (profile.completedMoves > 0) primaryCounts[profile.primary] += 1;
  });
  const totalScored = primaryCounts.H1 + primaryCounts.H2 + primaryCounts.H3;

  const starredReflections = state.reflections.filter((r) => r.starred);
  const displayReflections =
    starredReflections.length > 0 ? starredReflections : state.reflections.slice(0, 6);

  const handleExportMarkdown = () => {
    const md = generateMarkdownBrief(state);
    downloadTextFile(
      'REI-PH-2026-Strategy-Workshop-Synthesis-Brief.md',
      md,
      'text/markdown;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    downloadTextFile(
      'REI-PH-2026-Workshop-Session-Archive.json',
      JSON.stringify(state, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleSubmitMissing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!missingNote.trim()) return;
    addMissingPiece(
      missingNote.trim(),
      currentParticipant?.nickname ?? (role === 'facilitator' ? 'Facilitator' : 'Guest'),
      currentParticipant?.organization ?? 'Secretariat / Guest'
    );
    setMissingNote('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Executive Header & Export Suite */}
      <div className="editorial-card border-l-4 border-l-eco-teal p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-eco-teal mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Phase 6 · Synthesis &amp; January 26–27, 2027 Retreat Handoff
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-navy">
            REI Philippines 2030 Executive Brief
          </h1>
          <p className="text-sm text-[#334155] mt-1">
            Auto-compiled live from today&apos;s Steering Committee session ({state.participants.length}{' '}
            participants · {state.pairs.length} 2030 headlines · {state.collabLinks.length}{' '}
            collaboration links).
          </p>
        </div>

        {role === 'facilitator' && !projectorMode && (
          <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy text-white font-display font-bold text-sm hover:bg-navy/90 transition-colors"
            >
              <FileText className="w-4 h-4 text-innovation-green" />
              Export Markdown Brief (.md)
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cream border border-[#CBD5E1] text-navy font-display font-bold text-sm hover:bg-[#F1F5F9] transition-colors"
            >
              <FileJson className="w-4 h-4" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        )}
      </div>

      {/* Module 1: SteerComm Three Horizons Voice Profile */}
      <section className="editorial-card p-6 space-y-5 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
            1. SteerComm Three Horizons Voice Profile
          </h2>
          <span className="text-xs font-semibold text-muted-slate">
            {totalScored} scored profiles
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            {HORIZONS.map((h) => {
              const meta = HORIZON_META[h];
              const count = primaryCounts[h];
              const pct = totalScored > 0 ? Math.round((count / totalScored) * 100) : 0;
              return (
                <div key={h} className="space-y-1">
                  <div className="flex justify-between text-sm font-semibold text-navy">
                    <span>
                      {h} · {meta.name}
                    </span>
                    <span className="font-mono">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-cream border border-hairline overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: meta.color }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-2">
              <ThreeHorizonsDiagram />
            </div>
          </div>

          <div className="lg:col-span-7 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-hairline text-muted-slate">
                  <th className="py-2 pr-3 font-semibold">Participant</th>
                  <th className="py-2 pr-3 font-semibold">Organization</th>
                  <th className="py-2 pr-3 font-semibold">Primary</th>
                  <th className="py-2 pr-3 font-semibold">Secondary</th>
                  <th className="py-2 text-right font-mono font-semibold">H1 / H2 / H3</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {profiles.map(({ participant, profile }) => (
                  <tr key={participant.id}>
                    <td className="py-2 pr-3 font-semibold text-navy">{participant.nickname}</td>
                    <td className="py-2 pr-3 text-muted-slate">{participant.organization}</td>
                    <td className="py-2 pr-3">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: HORIZON_META[profile.primary].color }}
                      >
                        {profile.primary}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-semibold text-navy">{profile.secondary}</td>
                    <td className="py-2 text-right font-mono text-navy">
                      {profile.h1} / {profile.h2} / {profile.h3}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Module 2: H1 Pulse Check Highlights */}
      <section className="editorial-card p-6 space-y-4 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
            2. H1 Pulse Check Highlights (2026 Baseline)
          </h2>
          <span className="text-xs font-semibold text-muted-slate">
            {starredReflections.length} starred · {state.reflections.length} total cards
          </span>
        </div>

        {displayReflections.length === 0 ? (
          <p className="text-sm text-muted-slate italic">No H1 reflections recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {displayReflections.map((card) => {
              const colTitle =
                REFLECTION_COLUMNS.find((c) => c.key === card.column)?.title ?? card.column;
              return (
                <div
                  key={card.id}
                  className="rounded-lg border border-hairline bg-cream/40 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-eco-teal">
                    <span>{colTitle}</span>
                    {card.starred && <Star className="w-3.5 h-3.5 text-hillside-ochre fill-[#A67A41]" />}
                  </div>
                  <p className="text-sm text-navy leading-relaxed">{card.text}</p>
                  <p className="text-xs text-muted-slate">
                    — {card.isAnonymous ? 'Anonymous' : `${card.authorName} (${card.authorOrg})`}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Module 3: 2030 Headline Gallery */}
      <section className="editorial-card p-6 space-y-4 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
            3. REI NEWS! 2030 — Headline Gallery
          </h2>
          <span className="text-xs font-semibold text-muted-slate">
            {state.pairs.length} front-page editions
          </span>
        </div>

        {state.pairs.length === 0 ? (
          <p className="text-sm text-muted-slate italic">No 2030 headlines published yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.pairs.map((pair) => {
              const names = pair.memberIds
                .map((id) => state.participants.find((p) => p.id === id)?.nickname)
                .filter(Boolean)
                .join(' & ');
              return (
                <div
                  key={pair.id}
                  className="rounded-xl border border-hairline bg-[#FFFDF9] p-4 sm:p-5 space-y-2.5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-slate">
                    Room {pair.roomNumber} ({pair.attendance}) · {names || 'Editorial Desk'}
                  </p>
                  <h3 className="font-display font-extrabold text-lg text-navy leading-snug">
                    {pair.headline || 'Untitled Headline'}
                  </h3>
                  {pair.whatHadToHappen && (
                    <div className="text-xs text-navy/90 space-y-1">
                      <span className="font-bold text-eco-teal uppercase tracking-wider text-[10px]">
                        Key Enablers:
                      </span>
                      <p className="whitespace-pre-line">{pair.whatHadToHappen}</p>
                    </div>
                  )}
                  {pair.howReiHelps && (
                    <div className="text-xs text-navy/90 space-y-1 pt-1 border-t border-hairline/70">
                      <span className="font-bold text-global-blue uppercase tracking-wider text-[10px]">
                        REI PH Contribution:
                      </span>
                      <p className="whitespace-pre-line">{pair.howReiHelps}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Module 4: 2030 Role Puzzle & Collaboration Links */}
      <section className="editorial-card p-6 space-y-5 print-break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-navy">
            4. 2030 Role Puzzle &amp; Cross-Org Collaboration Links
          </h2>
          <span className="text-xs font-semibold text-muted-slate">
            7 Organizations · {state.collabLinks.length} Links
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PUZZLE_ORGS.map((org) => {
            const tile = state.puzzleTiles[org];
            const meta = PUZZLE_ORG_META[org];
            return (
              <div
                key={org}
                className="rounded-lg border border-hairline bg-white p-4 space-y-1.5"
                style={{ borderLeft: `4px solid ${meta.accent}` }}
              >
                <h3 className="font-display font-bold text-base text-navy">{org}</h3>
                <p className="text-xs sm:text-sm text-muted-slate leading-relaxed">
                  {tile?.roleText || 'No 2030 role recorded yet.'}
                </p>
              </div>
            );
          })}
        </div>

        {state.collabLinks.length > 0 && (
          <div className="pt-3 border-t border-hairline space-y-2">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-eco-teal">
              Mapped Collaboration Links
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {state.collabLinks.map((link) => (
                <div
                  key={link.id}
                  className="rounded-lg bg-cream/60 border border-hairline px-3.5 py-2.5 text-sm text-navy"
                >
                  <span className="font-bold text-global-blue">
                    {link.orgs.map((o) => PUZZLE_ORG_META[o].shortName).join(' + ')}:
                  </span>{' '}
                  {link.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Final Missing Pieces Box */}
      <section className="editorial-card p-6 space-y-4">
        <div className="border-b border-hairline pb-3">
          <h2 className="font-display font-extrabold text-xl text-navy">
            Final Missing Pieces Before Closing
          </h2>
          <p className="text-xs text-muted-slate">
            Anything else we must carry into our January 26–27, 2027 in-person retreat?
          </p>
        </div>

        {!projectorMode && (
          <form onSubmit={handleSubmitMissing} className="no-print flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={missingNote}
              onChange={(e) => setMissingNote(e.target.value)}
              placeholder="Share a final thought, question, or must-have input for January 2027..."
              className="flex-1 rounded-lg border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
            />
            <button
              type="submit"
              disabled={!missingNote.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-navy text-cream text-sm font-bold hover:bg-navy/90 disabled:opacity-40 transition-colors"
            >
              <Send className="w-4 h-4" />
              Add Note
            </button>
          </form>
        )}

        {state.missingPieces.length === 0 ? (
          <p className="text-sm text-muted-slate italic">No closing notes added yet.</p>
        ) : (
          <div className="space-y-2">
            {state.missingPieces.map((note) => (
              <div
                key={note.id}
                className="rounded-lg border border-hairline bg-cream/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <p className="text-sm text-navy">{note.text}</p>
                <span className="text-xs text-muted-slate shrink-0">
                  — {note.authorName} ({note.authorOrg})
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {role === 'participant' && (
        <div className="no-print flex justify-center">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-hairline bg-white text-xs font-semibold text-navy hover:bg-cream"
          >
            <Download className="w-3.5 h-3.5" />
            Download My Copy of the Synthesis Brief (.md)
          </button>
        </div>
      )}
    </div>
  );
}
