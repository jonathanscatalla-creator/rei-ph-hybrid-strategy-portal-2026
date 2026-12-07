# REI Philippines — Hybrid Strategy Workshop Portal

Real-time, dual-role hybrid workshop portal built for the **REI PH Steering Committee Pre-Strategy Planning Session** (*December 9, 2026 · 1.5 Hours · Hybrid*), designed to feed directly into the **January 26–27, 2027** in-person strategy retreat.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons + Supabase Realtime** (with a zero-config **Local Demo / BroadcastChannel Fallback Mode**).

---

## Features & Workshop Sequence

- **Dual-Role Synced Views:**
  - **Facilitator Console & Projector Stage (`/facilitator` — default PIN: `REI2026`)**: Master Active Phase switcher, live countdown timer (`-1m` / `+1m` / Play / Pause / Reset), 20-seat capacity manager (`In-Room` vs. `Online`), **Projector Clean Mode** toggle, **Last-In, First-On-Mic** speaker queue (alternating Online & In-Room in reverse arrival order with *Mark Spoken* & *30s Grace Pass*), and full export suite.
  - **Participant View (`/` or `/join`)**: Mobile & desktop responsive, automatically synced to the Facilitator's active phase, with `localStorage` identity persistence.
- **All Workshop Phases:**
  - **Phase 0 (`Lobby & Sign-In`)**: *"Congratulations, Secretary!"* blind sign-in with silent arrival timestamping and 20-seat capacity cap (zero framework spoilers).
  - **Phase 1 (`Slides 1.1 – 1.5`)**: The 5-Move Blind Check-In with custom editorial SVG illustrations, neutral click-to-rank & drag-swap option cards, Facilitator lock-in gate, and hidden Three Horizons scoring engine (with Move 3 tie-breaker).
  - **Phase 2 (`The Reveal`)**: Pinned personal **Your Cabinet Voice Profile** card, Three Horizons SVG curve diagram, SteerComm Room Profile distribution chart, Live Cabinet Scoreboard, and Last-In, First-On-Mic spotlight.
  - **Phase 2B (`The Three Horizons Model`)**: Interactive clickable SVG curves + 3 expandable Horizon cards with optional Facilitator **Sync Card Focus to Participants** toggle.
  - **Phase 3 (`Context & H1 Baseline Pulse Check`)**: Collapsible/editable H1 2026 Pre-Read drawer + 4-column live reflection wall with anonymous option, starring, and cluster tagging.
  - **Phase 4 (`REI NEWS! 2030`)**: One-click **Auto-Generate Balanced Pairs** (cross-org, complementary Primary Voice, matching In-Room/Online) with drag-and-drop manual override, collaborative newspaper front-page editor with HTML5 Canvas sketchpad, and full-screen **Plenary Broadcast Mode**.
  - **Phase 5 (`The 7-Org 2030 Role Puzzle`)**: Interactive 7-org puzzle board + live **Collaboration Link Mapper** rendering curved SVG arcs across 2-org and 3-org partnerships.
  - **Phase 6 (`Synthesis & January 2027 Handoff`)**: Auto-compiled 4-module Executive Summary, Final Missing Pieces feed, and **Markdown Brief (`.md`)**, **Raw Archive (`.json`)**, and **Print / Save as PDF** exports.

---

## 1. Local Multi-Tab Mode (Zero Config)

Run locally and test multi-user real-time sync across multiple browser tabs without any cloud keys:

```bash
npm install
npm run dev
```

1. Open **`http://localhost:3000/facilitator`** and unlock with PIN **`REI2026`**.
2. Open one or more participant tabs at **`http://localhost:3000/join`** and sign in directly.
3. All phase changes, votes, reflections, newspaper drafts, sketches, and puzzle links sync instantaneously across tabs via `BroadcastChannel` + `localStorage`.

---

## 2. Live Hybrid Deployment (Vercel + Supabase Realtime)

To sync across remote Zoom participants and in-room laptops/phones on separate networks:

1. **Create a Supabase Project** at [supabase.com](https://supabase.com).
2. **Run the Schema Migration:** Open the Supabase SQL Editor and run [`supabase/schema.sql`](./supabase/schema.sql).
3. **Configure Environment Variables** (locally in `.env.local` or in Vercel Project Settings):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   NEXT_PUBLIC_FACILITATOR_PIN=REI2026
   ```
4. **Deploy to Vercel:** Push this repository to GitHub and import it in [vercel.com](https://vercel.com). Once the Supabase environment variables are present, the portal automatically switches from `Local Demo Sync` to `Supabase Live Sync`.
