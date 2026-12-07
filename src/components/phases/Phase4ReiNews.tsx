'use client';

import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  GripVertical,
  MapPin,
  Mic,
  Newspaper,
  PenTool,
  Radio,
  Shuffle,
  Type,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import { HORIZON_META } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import { computeVoiceProfile } from '@/lib/scoring';
import { SketchpadCanvas } from '@/components/phases/SketchpadCanvas';
import type { NewsPair, Participant } from '@/types/workshop';

interface Phase4ReiNewsProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

export function Phase4ReiNews({ role, projectorMode = false }: Phase4ReiNewsProps) {
  const {
    state,
    currentParticipant,
    autoGeneratePairs,
    moveParticipantToPair,
    updatePair,
    setBroadcastPair,
  } = useWorkshop();

  const [draggedParticipantId, setDraggedParticipantId] = useState<string | null>(null);

  const participantMap = useMemo(() => {
    const map = new Map<string, Participant>();
    state.participants.forEach((p) => map.set(p.id, p));
    return map;
  }, [state.participants]);

  // Order pairs for Plenary Broadcast using "Last-In, First-On-Mic" (latest joinedAt member first)
  const broadcastOrderedPairs = useMemo(() => {
    return [...state.pairs].sort((a, b) => {
      const maxA = Math.max(
        0,
        ...a.memberIds.map((id) => participantMap.get(id)?.joinedAt ?? 0)
      );
      const maxB = Math.max(
        0,
        ...b.memberIds.map((id) => participantMap.get(id)?.joinedAt ?? 0)
      );
      return maxB - maxA;
    });
  }, [state.pairs, participantMap]);

  const activeBroadcastPair = state.broadcastPairId
    ? broadcastOrderedPairs.find((p) => p.id === state.broadcastPairId) ?? null
    : null;

  const myPair = currentParticipant
    ? state.pairs.find((pair) => pair.memberIds.includes(currentParticipant.id)) ?? null
    : null;

  const renderMemberChips = (pair: NewsPair, draggable = false) =>
    pair.memberIds.map((id) => {
      const member = participantMap.get(id);
      if (!member) return null;
      const profile = computeVoiceProfile(member.rankings);
      const hMeta = HORIZON_META[profile.primary];

      return (
        <div
          key={id}
          draggable={draggable}
          onDragStart={() => draggable && setDraggedParticipantId(id)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-hairline bg-white text-xs ${
            draggable ? 'cursor-grab active:cursor-grabbing hover:border-navy/40' : ''
          }`}
        >
          {draggable && <GripVertical className="w-3 h-3 text-muted-slate/60" />}
          <span className="font-bold text-navy">{member.nickname}</span>
          <span className="text-muted-slate hidden sm:inline">({member.organization})</span>
          <span
            className="text-[10px] font-extrabold px-1.5 py-0.5 rounded text-white"
            style={{ backgroundColor: hMeta.color }}
          >
            {profile.primary}
          </span>
        </div>
      );
    });

  // Full-Screen Plenary Broadcast View (when Facilitator activates Broadcast Mode)
  if (activeBroadcastPair) {
    const idx = broadcastOrderedPairs.findIndex((p) => p.id === activeBroadcastPair.id);
    const prevPair = idx > 0 ? broadcastOrderedPairs[idx - 1] : null;
    const nextPair =
      idx < broadcastOrderedPairs.length - 1 ? broadcastOrderedPairs[idx + 1] : null;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-bold uppercase tracking-wider">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Plenary Broadcast · Anchor Order {idx + 1} of {broadcastOrderedPairs.length} (Last-In First)
          </div>

          {role === 'facilitator' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!prevPair}
                onClick={() => prevPair && setBroadcastPair(prevPair.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-hairline bg-white text-xs font-semibold text-navy disabled:opacity-35"
              >
                <ChevronLeft className="w-4 h-4" /> Prev Desk
              </button>
              <button
                type="button"
                disabled={!nextPair}
                onClick={() => nextPair && setBroadcastPair(nextPair.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-hairline bg-white text-xs font-semibold text-navy disabled:opacity-35"
              >
                Next Desk <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setBroadcastPair(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-navy text-cream text-xs font-semibold"
              >
                <X className="w-3.5 h-3.5" /> Exit Broadcast
              </button>
            </div>
          )}
        </div>

        {/* Broadsheet Front Page Presentation */}
        <article className="editorial-card bg-[#FFFDF9] p-6 sm:p-10 space-y-6 border-navy/20">
          <div className="text-center pb-4 newspaper-rule py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-muted-slate">
              Responsible Energy Initiative Philippines · Special Future Edition
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight text-navy my-1">
              REI NEWS! — 2030
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-muted-slate">
              <span>Issue 1, Volume 01</span>
              <span>•</span>
              <span>Room {activeBroadcastPair.roomNumber} ({activeBroadcastPair.attendance})</span>
              <span>•</span>
              <span>Live News Anchor Broadcast</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-eco-teal mr-1">
              <Mic className="w-3.5 h-3.5" /> Anchors:
            </span>
            {renderMemberChips(activeBroadcastPair)}
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-navy text-center leading-tight">
            {activeBroadcastPair.headline || 'Headline in progress...'}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-lg bg-white border border-hairline p-4">
                <h3 className="font-display font-bold text-sm uppercase tracking-wider text-eco-teal mb-2">
                  What had to happen for this headline to be true?
                </h3>
                <p className="text-sm sm:text-base text-navy whitespace-pre-line leading-relaxed">
                  {activeBroadcastPair.whatHadToHappen || '—'}
                </p>
              </div>

              <div className="rounded-lg bg-white border border-hairline p-4">
                <h3 className="font-display font-bold text-sm uppercase tracking-wider text-global-blue mb-2">
                  How is REI PH helping make this headline possible in 2030?
                </h3>
                <p className="text-sm sm:text-base text-navy whitespace-pre-line leading-relaxed">
                  {activeBroadcastPair.howReiHelps || '—'}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-lg bg-cream/60 border border-hairline p-4 h-full flex flex-col justify-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-slate mb-2">
                  Front-Page Visual
                </p>
                {activeBroadcastPair.useTextVisual || !activeBroadcastPair.drawingDataUrl ? (
                  <div className="rounded-lg bg-white border border-dashed border-hairline p-6 text-sm sm:text-base text-navy italic leading-relaxed">
                    {activeBroadcastPair.visualDescription || 'No front-page sketch or visual description added.'}
                  </div>
                ) : (
                  <img
                    src={activeBroadcastPair.drawingDataUrl}
                    alt="Front-page illustration sketch"
                    className="w-full rounded-lg border border-hairline bg-[#FDF8F0]"
                  />
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // PARTICIPANT VIEW: Assigned Partner + Collaborative Newspaper Front Page
  if (role === 'participant') {
    if (!myPair) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-10">
          <div className="editorial-card p-8 text-center space-y-3">
            <Newspaper className="w-10 h-10 text-eco-teal mx-auto" />
            <h1 className="font-display font-extrabold text-2xl text-navy">
              REI NEWS! 2030 — Editorial Desks Forming
            </h1>
            <p className="text-sm text-muted-slate">
              Waiting for the Facilitator to generate balanced Cross-Org &amp; Cross-Voice pairs.
              Your partner and breakout room will appear here automatically.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto px-4 py-5 sm:py-8 space-y-5">
        {/* Partner & Room Assignment Banner */}
        <div className="editorial-card bg-navy text-cream p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-innovation-green">
              Breakout Room {myPair.roomNumber} · {myPair.attendance} Desk
            </p>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl">
              Your REI NEWS! 2030 Editorial Team
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">{renderMemberChips(myPair)}</div>
        </div>

        {/* Collaborative Newspaper Front Page */}
        <div className="editorial-card bg-[#FFFDF9] p-5 sm:p-8 space-y-6">
          <div className="text-center newspaper-rule py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-slate">
              English or Tagalog Welcome · Live Synced with Your Partner
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-navy">
              REI NEWS! — 2030
            </h2>
            <p className="text-xs font-semibold text-muted-slate">Issue 1, Volume 01</p>
          </div>

          <div>
            <label htmlFor="news-headline" className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              1. News Headline
            </label>
            <input
              id="news-headline"
              type="text"
              value={myPair.headline}
              onChange={(e) => updatePair(myPair.id, { headline: e.target.value })}
              placeholder="Write your bold 2030 front-page headline..."
              className="w-full rounded-lg border border-hairline bg-white px-4 py-3 font-display font-extrabold text-lg sm:text-2xl text-navy placeholder:text-muted-slate/50 focus:outline-none focus:ring-2 focus:ring-global-blue/30"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="news-happened" className="block text-xs font-bold uppercase tracking-wider text-eco-teal mb-1.5">
                2. What had to happen for this headline to be true?
              </label>
              <textarea
                id="news-happened"
                rows={5}
                value={myPair.whatHadToHappen}
                onChange={(e) => updatePair(myPair.id, { whatHadToHappen: e.target.value })}
                placeholder="Key shifts, policies, community breakthroughs, or coalition wins..."
                className="w-full rounded-lg border border-hairline bg-white p-3.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-eco-teal/30"
              />
            </div>

            <div>
              <label htmlFor="news-rei" className="block text-xs font-bold uppercase tracking-wider text-global-blue mb-1.5">
                3. How is REI PH helping make this headline possible in 2030?
              </label>
              <textarea
                id="news-rei"
                rows={5}
                value={myPair.howReiHelps}
                onChange={(e) => updatePair(myPair.id, { howReiHelps: e.target.value })}
                placeholder="REI PH's unique catalytic contribution in 2030..."
                className="w-full rounded-lg border border-hairline bg-white p-3.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-navy">
                4. Draw Idea Here (Front-Page Illustration)
              </span>
              <div className="inline-flex rounded-lg border border-hairline bg-cream p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => updatePair(myPair.id, { useTextVisual: false })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                    !myPair.useTextVisual ? 'bg-navy text-cream' : 'text-muted-slate hover:text-navy'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" /> Sketchpad
                </button>
                <button
                  type="button"
                  onClick={() => updatePair(myPair.id, { useTextVisual: true })}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                    myPair.useTextVisual ? 'bg-navy text-cream' : 'text-muted-slate hover:text-navy'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" /> Describe Visual
                </button>
              </div>
            </div>

            {myPair.useTextVisual ? (
              <textarea
                rows={3}
                value={myPair.visualDescription}
                onChange={(e) => updatePair(myPair.id, { visualDescription: e.target.value })}
                placeholder="Describe the front-page photo or editorial cartoon you imagine..."
                className="w-full rounded-lg border border-hairline bg-white p-3.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
              />
            ) : (
              <SketchpadCanvas
                value={myPair.drawingDataUrl}
                onChange={(dataUrl) => updatePair(myPair.id, { drawingDataUrl: dataUrl })}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // FACILITATOR VIEW: Smart Pair Generator + Live Desk Gallery + Plenary Broadcast Launcher
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="editorial-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-eco-teal mb-1">
            Phase 4 · REI NEWS! 2030 (30 Min)
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">
            Cross-Org &amp; Cross-Voice Editorial Desks
          </h1>
          <p className="text-sm text-muted-slate mt-0.5">
            Auto-pairs across different organizations, complementary Primary Voices, and matching
            attendance (In-Room / Online). Drag any name pill to manually override.
          </p>
        </div>

        {!projectorMode && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={autoGeneratePairs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
            >
              <Shuffle className="w-4 h-4" />
              Auto-Generate Balanced Pairs
            </button>

            {broadcastOrderedPairs.length > 0 && (
              <button
                type="button"
                onClick={() => setBroadcastPair(broadcastOrderedPairs[0].id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-navy text-cream font-display font-bold text-sm hover:bg-navy/90 transition-colors"
              >
                <Radio className="w-4 h-4 text-innovation-green" />
                Plenary Broadcast Mode
              </button>
            )}
          </div>
        )}
      </div>

      {state.pairs.length === 0 ? (
        <div className="editorial-card p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-muted-slate/60 mx-auto" />
          <h2 className="font-display font-bold text-xl text-navy">No Editorial Pairs Yet</h2>
          <p className="text-sm text-muted-slate max-w-md mx-auto">
            Click <strong>Auto-Generate Balanced Pairs</strong> above to match logged-in
            participants across organizations and complementary Horizon Voices.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.pairs.map((pair) => (
            <div
              key={pair.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedParticipantId) {
                  moveParticipantToPair(draggedParticipantId, pair.id);
                  setDraggedParticipantId(null);
                }
              }}
              className="editorial-card bg-[#FFFDF9] p-5 space-y-4 hover:border-navy/30 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-hairline">
                <div className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-lg text-navy">
                    Room {pair.roomNumber}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      pair.attendance === 'Online'
                        ? 'bg-global-blue/10 text-global-blue'
                        : 'bg-hillside-ochre/15 text-hillside-ochre'
                    }`}
                  >
                    {pair.attendance === 'Online' ? (
                      <Wifi className="w-3 h-3" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    {pair.attendance}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setBroadcastPair(pair.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md bg-cream border border-hairline text-navy hover:bg-navy hover:text-cream transition-colors"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Broadcast Full-Screen
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {renderMemberChips(pair, !projectorMode)}
              </div>

              <div className="rounded-lg bg-white border border-hairline p-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-slate">
                  REI NEWS! — 2030 · Live Draft
                </p>
                <h3 className="font-display font-extrabold text-lg text-navy leading-snug">
                  {pair.headline || (
                    <span className="text-muted-slate/60 font-normal italic">
                      Drafting 2030 headline...
                    </span>
                  )}
                </h3>
                {pair.whatHadToHappen && (
                  <p className="text-xs text-muted-slate line-clamp-3 whitespace-pre-line">
                    {pair.whatHadToHappen}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
