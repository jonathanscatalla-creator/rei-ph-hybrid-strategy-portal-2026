'use client';

import React, { useState } from 'react';
import { Link2, Lock, Plus, Puzzle, Trash2, Unlock } from 'lucide-react';
import { PUZZLE_ORG_META, PUZZLE_ORGS } from '@/data/workshopContent';
import { useWorkshop } from '@/context/WorkshopContext';
import type { PuzzleOrg } from '@/types/workshop';

interface Phase5RolePuzzleProps {
  role: 'participant' | 'facilitator';
  projectorMode?: boolean;
}

/** Coordinates on a 760x300 SVG constellation canvas for the 7 interlocking org puzzle nodes */
const NODE_POSITIONS: Record<PuzzleOrg, { x: number; y: number }> = {
  'Forum for the Future': { x: 380, y: 66 },
  'The CentRE': { x: 170, y: 112 },
  ICSC: { x: 590, y: 112 },
  'FES Philippines': { x: 115, y: 224 },
  'Oxfam Pilipinas': { x: 295, y: 238 },
  'Business & Human Rights Resource Centre (BHRRC)': { x: 475, y: 238 },
  'Ocean Energy Pathway (OEP)': { x: 645, y: 224 },
};

const LINK_COLORS = ['#004FFF', '#006D77', '#A67A41', '#4D9400', '#192B41'];

export function Phase5RolePuzzle({ role, projectorMode = false }: Phase5RolePuzzleProps) {
  const {
    state,
    currentParticipant,
    updatePuzzleTile,
    addCollabLink,
    removeCollabLink,
    toggleCollabLinksUnlocked,
  } = useWorkshop();

  const [showLinkForm, setShowLinkForm] = useState(false);
  const [selectedOrgs, setSelectedOrgs] = useState<PuzzleOrg[]>([]);
  const [linkLabel, setLinkLabel] = useState('');
  const [activeLinkId, setActiveLinkId] = useState<string | null>(null);

  const canAddLinks = role === 'facilitator' || state.collabLinksUnlocked;
  const myOrg = currentParticipant?.organization;
  const editorName =
    currentParticipant?.nickname ?? (role === 'facilitator' ? 'Facilitator' : 'Guest');

  const toggleOrgSelection = (org: PuzzleOrg) => {
    setSelectedOrgs((prev) => {
      if (prev.includes(org)) return prev.filter((o) => o !== org);
      if (prev.length >= 3) return prev;
      return [...prev, org];
    });
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrgs.length < 2 || !linkLabel.trim()) return;
    addCollabLink(selectedOrgs, linkLabel.trim(), editorName);
    setSelectedOrgs([]);
    setLinkLabel('');
    setShowLinkForm(false);
  };

  const highlightedLink = state.collabLinks.find((l) => l.id === activeLinkId) ?? null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Prompt */}
      <div className="editorial-card border-l-4 border-l-eco-teal p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-eco-teal mb-1">
            <Puzzle className="w-3.5 h-3.5" />
            Phase 5 · The 7-Org 2030 Role Puzzle (30 Min)
          </p>
          <h1 className="font-display font-extrabold text-xl sm:text-3xl text-navy leading-snug">
            Not what your org currently has capacity to do—what do you HOPE your org&apos;s role in
            REI PH will be in 2030?
          </h1>
        </div>

        {!projectorMode && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {role === 'facilitator' && (
              <button
                type="button"
                onClick={toggleCollabLinksUnlocked}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cream border border-[#CBD5E1] text-xs font-bold text-navy hover:bg-[#F1F5F9]"
              >
                {state.collabLinksUnlocked ? (
                  <>
                    <Unlock className="w-3.5 h-3.5 text-eco-teal" /> Links Open to All
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-hillside-ochre" /> Facilitator-Only Links
                  </>
                )}
              </button>
            )}

            {canAddLinks && (
              <button
                type="button"
                onClick={() => setShowLinkForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Collaboration Link
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add Collaboration Link Form */}
      {showLinkForm && canAddLinks && !projectorMode && (
        <form
          onSubmit={handleCreateLink}
          className="editorial-card p-5 bg-[#EFF4FF] border-[#C7DAFF] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg text-navy flex items-center gap-2">
              <Link2 className="w-5 h-5 text-global-blue" />
              Map a 2-Org or 3-Org Collaboration Link
            </h2>
            <span className="text-xs font-semibold text-muted-slate">
              Selected: {selectedOrgs.length} / 3 (minimum 2)
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {PUZZLE_ORGS.map((org) => {
              const selected = selectedOrgs.includes(org);
              return (
                <button
                  key={org}
                  type="button"
                  onClick={() => toggleOrgSelection(org)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    selected
                      ? 'bg-global-blue text-white border-global-blue'
                      : 'bg-white text-navy border-hairline hover:border-global-blue/50'
                  }`}
                >
                  {PUZZLE_ORG_META[org].shortName}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={linkLabel}
              onChange={(e) => setLinkLabel(e.target.value)}
              placeholder='e.g., "CentRE + Oxfam: Groundbreaking co-ownership research"'
              className="flex-1 rounded-lg border border-hairline bg-white px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
            />
            <button
              type="submit"
              disabled={selectedOrgs.length < 2 || !linkLabel.trim()}
              className="px-5 py-2.5 rounded-lg bg-navy text-cream text-sm font-bold disabled:opacity-35"
            >
              Save Link
            </button>
          </div>
        </form>
      )}

      {/* Live Collaboration Link SVG Constellation Map */}
      <div className="editorial-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-navy">
              2030 Coalition Collaboration Map ({state.collabLinks.length} links)
            </h2>
            <p className="text-xs text-muted-slate">
              Click any collaboration pill below to highlight its connecting arc across the 7
              organizations.
            </p>
          </div>
          {activeLinkId && (
            <button
              type="button"
              onClick={() => setActiveLinkId(null)}
              className="text-xs font-semibold text-global-blue hover:underline"
            >
              Show All Links
            </button>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 760 296"
            className="w-full min-w-[540px] h-auto max-h-[280px] rounded-xl bg-cream/60 border border-hairline"
            role="img"
            aria-label="Interactive 7-organization 2030 collaboration link map"
          >
            {/* Curved SVG connector lines for every Collaboration Link */}
            {state.collabLinks.map((link, linkIdx) => {
              const color = LINK_COLORS[linkIdx % LINK_COLORS.length];
              const isDimmed = activeLinkId !== null && activeLinkId !== link.id;
              const pairs: [PuzzleOrg, PuzzleOrg][] = [];
              for (let i = 0; i < link.orgs.length; i++) {
                for (let j = i + 1; j < link.orgs.length; j++) {
                  pairs.push([link.orgs[i], link.orgs[j]]);
                }
              }

              return (
                <g
                  key={link.id}
                  opacity={isDimmed ? 0.14 : 0.9}
                  className="cursor-pointer transition-opacity"
                  onClick={() =>
                    setActiveLinkId((prev) => (prev === link.id ? null : link.id))
                  }
                >
                  {pairs.map(([a, b], pIdx) => {
                    const p1 = NODE_POSITIONS[a];
                    const p2 = NODE_POSITIONS[b];
                    const mx = (p1.x + p2.x) / 2;
                    const my = (p1.y + p2.y) / 2 - 26 - (linkIdx % 3) * 10;
                    return (
                      <path
                        key={`${a}-${b}-${pIdx}`}
                        d={`M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={activeLinkId === link.id ? 4 : 2.5}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* 7 Interlocking Puzzle Nodes */}
            {PUZZLE_ORGS.map((org) => {
              const pos = NODE_POSITIONS[org];
              const meta = PUZZLE_ORG_META[org];
              const isHighlighted =
                !highlightedLink || highlightedLink.orgs.includes(org);
              const isMine = myOrg === org;

              return (
                <g
                  key={org}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  opacity={isHighlighted ? 1 : 0.35}
                >
                  {/* Interlocking puzzle tab nubs */}
                  <circle cx="0" cy="-26" r="8" fill={meta.bgTint} stroke={meta.accent} strokeWidth="2" />
                  <circle cx="62" cy="0" r="8" fill={meta.bgTint} stroke={meta.accent} strokeWidth="2" />
                  <rect
                    x="-62"
                    y="-26"
                    width="124"
                    height="52"
                    rx="10"
                    fill={isMine ? meta.accent : '#FFFFFF'}
                    stroke={meta.accent}
                    strokeWidth={isMine ? 3 : 2}
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fill={isMine ? '#FFFFFF' : '#192B41'}
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="sans-serif"
                  >
                    {meta.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Clickable Link Pills */}
        {state.collabLinks.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {state.collabLinks.map((link, idx) => {
              const color = LINK_COLORS[idx % LINK_COLORS.length];
              const selected = activeLinkId === link.id;
              return (
                <div
                  key={link.id}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all ${
                    selected
                      ? 'bg-navy text-cream border-navy shadow-sm'
                      : 'bg-white text-navy border-hairline hover:border-navy/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveLinkId(selected ? null : link.id)}
                    className="inline-flex items-center gap-1.5 text-left"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-bold">
                      {link.orgs.map((o) => PUZZLE_ORG_META[o].shortName).join(' + ')}:
                    </span>
                    <span>{link.label}</span>
                  </button>
                  {role === 'facilitator' && !projectorMode && (
                    <button
                      type="button"
                      onClick={() => removeCollabLink(link.id)}
                      className="opacity-60 hover:opacity-100 hover:text-red-500 ml-1"
                      title="Remove link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive 7-Tile Interlocking Role Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {PUZZLE_ORGS.map((org) => {
          const tile = state.puzzleTiles[org];
          const meta = PUZZLE_ORG_META[org];
          const isMyOrg = myOrg === org;
          const isLinked = highlightedLink?.orgs.includes(org);

          return (
            <div
              key={org}
              className={`editorial-card relative p-4 sm:p-5 flex flex-col justify-between gap-3 transition-all ${
                isMyOrg
                  ? 'ring-2 ring-eco-teal shadow-editorial'
                  : isLinked
                    ? 'ring-2 ring-global-blue'
                    : ''
              }`}
              style={{
                borderTop: `4px solid ${meta.accent}`,
                backgroundColor: isMyOrg ? meta.bgTint : '#FFFFFF',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-navy leading-tight">
                    {org}
                  </h3>
                  {isMyOrg && (
                    <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-eco-teal text-white">
                      Your Organization Tile
                    </span>
                  )}
                </div>
                <Puzzle className="w-4 h-4 shrink-0" style={{ color: meta.accent }} />
              </div>

              <textarea
                rows={4}
                readOnly={projectorMode}
                value={tile?.roleText ?? ''}
                onChange={(e) => updatePuzzleTile(org, e.target.value, editorName)}
                placeholder={`What do we hope ${meta.shortName}'s role in REI PH will be in 2030?`}
                className="w-full rounded-lg border border-hairline bg-white/95 p-3 text-sm text-navy leading-relaxed focus:outline-none focus:ring-2 focus:ring-global-blue/30 resize-y"
              />

              <div className="flex items-center justify-between text-[11px] text-muted-slate">
                <span>
                  {tile?.lastEditedBy ? `Live edit by ${tile.lastEditedBy}` : 'Open for input'}
                </span>
                {tile?.updatedAt ? (
                  <span>
                    {new Date(tile.updatedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
