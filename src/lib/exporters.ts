import { HORIZON_META, PUZZLE_ORGS, REFLECTION_COLUMNS } from '@/data/workshopContent';
import { computeVoiceProfile } from '@/lib/scoring';
import type { HorizonKey, SessionState } from '@/types/workshop';

export function generateMarkdownBrief(state: SessionState): string {
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const profiles = state.participants.map((p) => ({
    participant: p,
    profile: computeVoiceProfile(p.rankings),
  }));

  const primaryCounts: Record<HorizonKey, number> = { H1: 0, H2: 0, H3: 0 };
  profiles.forEach(({ profile }) => {
    if (profile.completedMoves > 0) {
      primaryCounts[profile.primary] += 1;
    }
  });

  const lines: string[] = [
    '# REI PHILIPPINES — HYBRID STRATEGY WORKSHOP SYNTHESIS BRIEF',
    '',
    `**Event:** REI PH Steering Committee Pre-Strategy Planning Session (December 9, 2026)  `,
    `**Prepared For:** January 26–27, 2027 In-Person Strategy Retreat  `,
    `**Exported:** ${dateStr}  `,
    `**Participants:** ${state.participants.length} total (${state.participants.filter((p) => p.attendance === 'In-Room').length} In-Room · ${state.participants.filter((p) => p.attendance === 'Online').length} Online)`,
    '',
    '---',
    '',
    '## 1. SteerComm Three Horizons Voice Profile',
    '',
    `- **H1 — ${HORIZON_META.H1.name}:** ${primaryCounts.H1} primary voice(s)`,
    `- **H2 — ${HORIZON_META.H2.name}:** ${primaryCounts.H2} primary voice(s)`,
    `- **H3 — ${HORIZON_META.H3.name}:** ${primaryCounts.H3} primary voice(s)`,
    '',
    '| Participant | Organization | Mode | Primary Voice | Secondary Voice | H1 | H2 | H3 |',
    '| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |',
  ];

  for (const { participant, profile } of profiles) {
    lines.push(
      `| ${participant.nickname} | ${participant.organization} | ${participant.attendance} | **${profile.primary}** (${HORIZON_META[profile.primary].name}) | ${profile.secondary} | ${profile.h1} | ${profile.h2} | ${profile.h3} |`
    );
  }

  lines.push('', '---', '', '## 2. Context & H1 Baseline Pulse Check (2026)', '');

  const starredReflections = state.reflections.filter((r) => r.starred);
  if (starredReflections.length > 0) {
    lines.push('### Starred Highlights', '');
    for (const r of starredReflections) {
      const col = REFLECTION_COLUMNS.find((c) => c.key === r.column)?.title ?? r.column;
      const author = r.isAnonymous ? 'Anonymous' : `${r.authorName} (${r.authorOrg})`;
      const tag = r.clusterTag ? ` \`[${r.clusterTag}]\`` : '';
      lines.push(`- ★ **${col}**${tag}: ${r.text} — *${author}*`);
    }
    lines.push('');
  }

  for (const col of REFLECTION_COLUMNS) {
    const items = state.reflections.filter((r) => r.column === col.key);
    lines.push(`### ${col.title}`, '');
    if (items.length === 0) {
      lines.push('*No submissions recorded.*');
    } else {
      for (const r of items) {
        const author = r.isAnonymous ? 'Anonymous' : `${r.authorName} (${r.authorOrg})`;
        const star = r.starred ? '★ ' : '';
        const tag = r.clusterTag ? ` \`[${r.clusterTag}]\`` : '';
        lines.push(`- ${star}${r.text}${tag} — *${author}*`);
      }
    }
    lines.push('');
  }

  lines.push('---', '', '## 3. REI NEWS! 2030 — Headline Gallery', '');

  if (state.pairs.length === 0) {
    lines.push('*No pairs generated yet.*', '');
  } else {
    for (const pair of state.pairs) {
      const members = pair.memberIds
        .map((id) => state.participants.find((p) => p.id === id))
        .filter(Boolean)
        .map((p) => `${p!.nickname} (${p!.organization})`)
        .join(' & ');

      lines.push(
        `### Room ${pair.roomNumber} (${pair.attendance}) — ${pair.headline || 'Untitled Headline'}`,
        `*Editorial Desk:* ${members || 'Unassigned'}`,
        '',
        `**What had to happen for this headline to be true?**  `,
        pair.whatHadToHappen || '_Not recorded_',
        '',
        `**How is REI PH helping make this headline possible in 2030?**  `,
        pair.howReiHelps || '_Not recorded_',
        ''
      );
      if (pair.visualDescription) {
        lines.push(`**Front-Page Visual Concept:** ${pair.visualDescription}`, '');
      }
    }
  }

  lines.push('---', '', '## 4. The 7-Org 2030 Role Puzzle & Collaboration Links', '');

  for (const org of PUZZLE_ORGS) {
    const tile = state.puzzleTiles[org];
    lines.push(`### ${org}`);
    lines.push(tile?.roleText ? tile.roleText : '*No 2030 role recorded yet.*');
    lines.push('');
  }

  lines.push('### Mapped Cross-Org Collaboration Links', '');
  if (state.collabLinks.length === 0) {
    lines.push('*No collaboration links mapped yet.*', '');
  } else {
    for (const link of state.collabLinks) {
      lines.push(`- **${link.orgs.join(' + ')}:** ${link.label}`);
    }
    lines.push('');
  }

  lines.push('---', '', '## 5. Final Missing Pieces for January 26–27, 2027', '');
  if (state.missingPieces.length === 0) {
    lines.push('*No closing notes recorded.*', '');
  } else {
    for (const note of state.missingPieces) {
      lines.push(`- ${note.text} — *${note.authorName} (${note.authorOrg})*`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
