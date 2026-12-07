import { createEmptySessionState } from '@/data/workshopContent';
import { generateBalancedPairs } from '@/lib/scoring';
import type { Participant, SessionState } from '@/types/workshop';

/**
 * Generates a realistic 8-participant Steering Committee demo cabinet
 * so facilitators can rehearse every phase, scoreboard, auto-pairing,
 * newspaper broadcast, puzzle links, and exports solo before the live session.
 */
export function createDemoCabinetState(
  currentPhase: SessionState['activePhase'] = 'phase-0'
): SessionState {
  const base = createEmptySessionState();
  const now = Date.now();
  const min = 60_000;

  // Staggered arrival times to demonstrate "Last-In, First-On-Mic" alternating Online & In-Room
  const participants: Participant[] = [
    {
      id: 'demo-p1',
      nickname: 'Marga',
      organization: 'Forum for the Future',
      attendance: 'In-Room',
      joinedAt: now - 14 * min,
      // Strong H3 (Transformation): M1:C, M2:B, M3:A, M4:B, M5:C
      rankings: {
        1: ['C', 'A', 'B'],
        2: ['B', 'C', 'A'],
        3: ['A', 'B', 'C'],
        4: ['B', 'A', 'C'],
        5: ['C', 'B', 'A'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p2',
      nickname: 'Carlo',
      organization: 'ICSC',
      attendance: 'In-Room',
      joinedAt: now - 12 * min,
      // Strong H2 (Transition): M1:A, M2:C, M3:B, M4:A, M5:B
      rankings: {
        1: ['A', 'C', 'B'],
        2: ['C', 'A', 'B'],
        3: ['B', 'A', 'C'],
        4: ['A', 'B', 'C'],
        5: ['B', 'C', 'A'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p3',
      nickname: 'Liza',
      organization: 'The CentRE',
      attendance: 'Online',
      joinedAt: now - 10 * min,
      // Strong H1 (Stability): M1:B, M2:A, M3:C, M4:C, M5:A
      rankings: {
        1: ['B', 'A', 'C'],
        2: ['A', 'C', 'B'],
        3: ['C', 'B', 'A'],
        4: ['C', 'A', 'B'],
        5: ['A', 'B', 'C'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p4',
      nickname: 'Rico',
      organization: 'FES Philippines',
      attendance: 'Online',
      joinedAt: now - 8 * min,
      // H3 primary, H2 secondary
      rankings: {
        1: ['C', 'A', 'B'],
        2: ['C', 'B', 'A'],
        3: ['A', 'B', 'C'],
        4: ['B', 'A', 'C'],
        5: ['C', 'B', 'A'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p5',
      nickname: 'Tessa',
      organization: 'Oxfam Pilipinas',
      attendance: 'In-Room',
      joinedAt: now - 6 * min,
      // H3 primary, H1 secondary
      rankings: {
        1: ['C', 'B', 'A'],
        2: ['B', 'A', 'C'],
        3: ['A', 'C', 'B'],
        4: ['B', 'C', 'A'],
        5: ['C', 'A', 'B'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p6',
      nickname: 'Paolo',
      organization: 'Business & Human Rights Resource Centre (BHRRC)',
      attendance: 'Online',
      joinedAt: now - 4 * min,
      // H2 primary, H3 secondary (demonstrates Move 3 tie-breaker capability)
      rankings: {
        1: ['A', 'C', 'B'],
        2: ['C', 'B', 'A'],
        3: ['B', 'A', 'C'],
        4: ['A', 'B', 'C'],
        5: ['B', 'C', 'A'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p7',
      nickname: 'Nina',
      organization: 'Ocean Energy Pathway (OEP)',
      attendance: 'In-Room',
      joinedAt: now - 2 * min,
      // H1 primary, H2 secondary
      rankings: {
        1: ['B', 'A', 'C'],
        2: ['A', 'C', 'B'],
        3: ['B', 'C', 'A'],
        4: ['C', 'A', 'B'],
        5: ['A', 'B', 'C'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
    {
      id: 'demo-p8',
      nickname: 'Jules',
      organization: 'Secretariat / Guest',
      attendance: 'Online',
      joinedAt: now - 35_000, // Last-in!
      // H2 primary, H1 secondary
      rankings: {
        1: ['A', 'B', 'C'],
        2: ['C', 'A', 'B'],
        3: ['B', 'C', 'A'],
        4: ['A', 'C', 'B'],
        5: ['B', 'A', 'C'],
      },
      lockedMoves: [1, 2, 3, 4, 5],
      spokenStatus: 'queued',
      graceCount: 0,
    },
  ];

  const pairs = generateBalancedPairs(participants);
  const sampleStories = [
    {
      headline:
        'LUZON & VISAYAS COMMUNITIES CO-OWN 40% OF NEW SOLAR-STORAGE GRIDS AS FISHERFOLK SAFEGUARDS BECOME LAW',
      whatHadToHappen:
        '• DOE, DENR, NCIP, and LGUs launched a unified open spatial registry before Green Energy Auctions.\n• Electric cooperatives unlocked concessional blended finance for community equity stakes.\n• Municipal waters and ancestral domains gained binding Free, Prior, and Informed Consent (FPIC) gates.',
      howReiHelps:
        'REI PH brokered the shared Responsible Siting Standard adopted by both developers and local governments, turning contentious hearings into co-designed island energy compacts.',
      visualDescription:
        'Split front-page illustration: coastal fisherfolk and solar microgrid engineers reviewing a shared digital sea-and-land map at dawn.',
    },
    {
      headline:
        'OFFSHORE WIND & MARINE SANCTUARIES CO-EXIST IN PHILIPPINE FIRST: "RESPONSIBLE DATA" COMPACT SETS ASEAN BENCHMARK',
      whatHadToHappen:
        '• Transparent ecological and livelihood baseline data became mandatory prior to offshore leasing.\n• Maritime LGUs co-chaired regional spatial planning councils alongside energy planners.\n• Developers adopted binding benefit-sharing funds tied to local blue-economy resilience.',
      howReiHelps:
        'REI PH convened OEP, FES, BHRRC, and Forum to co-create the Philippine Responsible Offshore Data Charter and train local LGU technical teams.',
      visualDescription:
        'Aerial view of offshore turbines framed well beyond a thriving coral reef and artisanal fishing boats, with a green "Verified Fair Siting" seal.',
    },
    {
      headline:
        'ZERO RED ALERTS FOR THREE STRAIGHT SUMMERS AS PROSUMER ROOFTOPS & ISLAND MICROGRIDS ANCHOR ARCHIPELAGIC STABILITY',
      whatHadToHappen:
        '• Use-It-or-Lose-It auction rules cleared speculative grid hoarding.\n• Distributed battery storage became bankable for rural electric cooperatives.\n• Households shifted from passive ratepayers to active clean-energy co-producers.',
      howReiHelps:
        'REI PH aligned policy advocates, technical grid analysts, and consumer groups behind one coherent "Stability + Transformation" narrative that won bipartisan backing.',
      visualDescription:
        'Bright barangay plaza powered by rooftop solar canopies and a community battery hub, with a smiling lineworker holding a "0 Red Alerts" tally board.',
    },
    {
      headline:
        'EPIRA 2.0 ENSHRINES "MOST-BENEFIT" ENERGY GOVERNANCE: HUMAN RIGHTS & BIODIVERSITY NOW CORE TO EVERY KILOWATT',
      whatHadToHappen:
        '• Civil society and progressive industry leaders jointly proved that social license lowers project delays and cost of capital.\n• Banks embedded REI PH human-rights and ecological due-diligence clauses into project finance.',
      howReiHelps:
        'REI PH served as the trusted neutral bridge—translating community lived realities into investor-grade and regulator-ready safeguards.',
      visualDescription:
        'Gavel resting beside a braided emblem of a leaf, a sun, and a transmission tower on the front page of the 2030 national edition.',
    },
  ];

  const enrichedPairs = pairs.map((pair, idx) => {
    const story = sampleStories[idx % sampleStories.length];
    return {
      ...pair,
      headline: story.headline,
      whatHadToHappen: story.whatHadToHappen,
      howReiHelps: story.howReiHelps,
      visualDescription: story.visualDescription,
      useTextVisual: true,
      updatedAt: now,
    };
  });

  const puzzleTiles = base.puzzleTiles;
  puzzleTiles['Forum for the Future'] = {
    org: 'Forum for the Future',
    roleText:
      'Stewarding systems-change foresight, holding neutral multi-stakeholder space, and connecting Philippine learnings to regional ASEAN & global responsible energy transitions.',
    lastEditedBy: 'Marga',
    updatedAt: now,
  };
  puzzleTiles['The CentRE'] = {
    org: 'The CentRE',
    roleText:
      'Leading applied research on community co-ownership models, grid reliability economics, and bankable distributed RE pathways for electric cooperatives.',
    lastEditedBy: 'Liza',
    updatedAt: now,
  };
  puzzleTiles['ICSC'] = {
    org: 'ICSC',
    roleText:
      'Driving climate-aligned energy policy reform, subnational energy transition planning, and bridging national grid resilience with vulnerable island communities.',
    lastEditedBy: 'Carlo',
    updatedAt: now,
  };
  puzzleTiles['FES Philippines'] = {
    org: 'FES Philippines',
    roleText:
      'Championing just transition labor dialogues, democratic energy governance, and progressive policy coalitions with unions, LGUs, and lawmakers.',
    lastEditedBy: 'Rico',
    updatedAt: now,
  };
  puzzleTiles['Oxfam Pilipinas'] = {
    org: 'Oxfam Pilipinas',
    roleText:
      'Centering gender justice, indigenous and fisherfolk voice, and equitable benefit-sharing so clean energy actively narrows inequality across rural Philippines.',
    lastEditedBy: 'Tessa',
    updatedAt: now,
  };
  puzzleTiles['Business & Human Rights Resource Centre (BHRRC)'] = {
    org: 'Business & Human Rights Resource Centre (BHRRC)',
    roleText:
      'Tracking corporate accountability, embedding binding human rights and FPIC benchmarks in renewable energy finance, and amplifying frontline community remedies.',
    lastEditedBy: 'Paolo',
    updatedAt: now,
  };
  puzzleTiles['Ocean Energy Pathway (OEP)'] = {
    org: 'Ocean Energy Pathway (OEP)',
    roleText:
      'Shaping responsible offshore wind and marine spatial planning standards that safeguard coastal biodiversity, fisheries, and local maritime livelihoods.',
    lastEditedBy: 'Nina',
    updatedAt: now,
  };

  return {
    ...base,
    activePhase: currentPhase,
    participants,
    reflections: [
      {
        id: 'demo-ref-1',
        column: 'changing',
        text: 'We are moving from reacting to individual power projects toward shaping systemic siting and auction standards together.',
        authorName: 'Carlo',
        authorOrg: 'ICSC',
        isAnonymous: false,
        starred: true,
        clusterTag: 'Coalition Maturity',
        createdAt: now - 5 * min,
      },
      {
        id: 'demo-ref-2',
        column: 'moreOf',
        text: 'Joint evidence briefs co-authored by technical grid groups and human-rights/community partners—regulators really listen when both speak as one.',
        authorName: 'Tessa',
        authorOrg: 'Oxfam Pilipinas',
        isAnonymous: false,
        starred: true,
        clusterTag: 'Joint Advocacy',
        createdAt: now - 4 * min,
      },
      {
        id: 'demo-ref-3',
        column: 'differently',
        text: 'Spend less SteerComm meeting time on status updates and more time on bold 3-to-5-year strategic bets.',
        authorName: 'Anonymous',
        authorOrg: 'FES Philippines',
        isAnonymous: true,
        starred: true,
        clusterTag: 'Governance Rhythm',
        createdAt: now - 3 * min,
      },
      {
        id: 'demo-ref-4',
        column: 'missing',
        text: 'Direct voices from electric cooperatives and coastal LGUs navigating Green Lane fast-track pressures on the ground.',
        authorName: 'Nina',
        authorOrg: 'Ocean Energy Pathway (OEP)',
        isAnonymous: false,
        starred: false,
        createdAt: now - 2 * min,
      },
    ],
    pairs: enrichedPairs,
    puzzleTiles,
    collabLinks: [
      {
        id: 'demo-link-1',
        orgs: ['The CentRE', 'Oxfam Pilipinas'],
        label: 'Groundbreaking community co-ownership & rural equity research',
        createdBy: 'Facilitator',
        createdAt: now - 2 * min,
      },
      {
        id: 'demo-link-2',
        orgs: ['FES Philippines', 'Ocean Energy Pathway (OEP)', 'Forum for the Future'],
        label: 'Forum on Responsible Data & Marine Spatial Planning in the Energy Transition',
        createdBy: 'Facilitator',
        createdAt: now - min,
      },
      {
        id: 'demo-link-3',
        orgs: ['ICSC', 'Business & Human Rights Resource Centre (BHRRC)'],
        label: 'Responsible Green Energy Auction safeguards & investor due-diligence tracker',
        createdBy: 'Facilitator',
        createdAt: now - 30_000,
      },
    ],
    missingPieces: [
      {
        id: 'demo-mp-1',
        text: 'Bring a visual map of 2027 DOE Green Energy Auction windows into our Jan 26–27 retreat so our H2 bridges land on real policy timelines.',
        authorName: 'Carlo',
        authorOrg: 'ICSC',
        createdAt: now - 15_000,
      },
    ],
    updatedAt: now,
  };
}
