'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { useWorkshop } from '@/context/WorkshopContext';
import { SessionControlBar } from '@/components/facilitator/SessionControlBar';
import { SpeakerQueueWidget } from '@/components/facilitator/SpeakerQueueWidget';
import { SeatManagerWidget } from '@/components/facilitator/SeatManagerWidget';
import { PhaseStage } from '@/components/PhaseStage';

const FACILITATOR_AUTH_KEY = 'rei_ph_facilitator_unlocked_v2';
const DEFAULT_PIN = process.env.NEXT_PUBLIC_FACILITATOR_PIN || 'REI2026';

export default function FacilitatorPage() {
  const { state, hydrated } = useWorkshop();
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [projectorMode, setProjectorMode] = useState(false);
  const [showSpeakerDrawer, setShowSpeakerDrawer] = useState(false);
  const [showSeatManager, setShowSeatManager] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.sessionStorage.getItem(FACILITATOR_AUTH_KEY) === 'true') {
        setUnlocked(true);
      }
    }
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim().toUpperCase() === DEFAULT_PIN.toUpperCase()) {
      setUnlocked(true);
      setPinError('');
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(FACILITATOR_AUTH_KEY, 'true');
      }
    } else {
      setPinError('Incorrect PIN. Default facilitator PIN is REI2026.');
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-sm font-medium text-muted-slate">Loading Facilitator Console...</p>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="editorial-card w-full max-w-md overflow-hidden">
          <div className="bg-navy text-cream px-6 py-6">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center mb-3">
              <ShieldCheck className="w-5 h-5 text-innovation-green" />
            </div>
            <h1 className="font-display font-extrabold text-2xl">Facilitator Console</h1>
            <p className="text-xs text-[#F1F5F9] mt-1">
              REI Philippines Hybrid Strategy Workshop · Master Stage &amp; Controls
            </p>
          </div>

          <form onSubmit={handleUnlock} className="p-6 space-y-4">
            <div>
              <label htmlFor="facilitator-pin" className="block text-sm font-semibold text-navy mb-1.5">
                Enter Facilitator PIN
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-muted-slate absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="facilitator-pin"
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="REI2026"
                  autoFocus
                  className="w-full rounded-lg border border-hairline bg-white pl-10 pr-3.5 py-2.5 text-base font-mono tracking-wider text-navy focus:outline-none focus:ring-2 focus:ring-global-blue/30"
                />
              </div>
              {pinError && <p className="mt-1.5 text-xs text-red-600">{pinError}</p>}
              <p className="mt-2 text-xs text-muted-slate">
                Default PIN: <code className="font-mono font-bold text-navy">REI2026</code>
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-global-blue text-white font-display font-bold text-sm hover:bg-[#0040CC] transition-colors"
            >
              Unlock Facilitator Console
            </button>

            <div className="pt-2 border-t border-hairline text-center">
              <Link
                href="/join"
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-slate hover:text-navy"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Participant View (/join)
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SessionControlBar
        projectorMode={projectorMode}
        onToggleProjectorMode={() => setProjectorMode((prev) => !prev)}
        showSpeakerDrawer={showSpeakerDrawer}
        onToggleSpeakerDrawer={() => setShowSpeakerDrawer((prev) => !prev)}
        showSeatManager={showSeatManager}
        onToggleSeatManager={() => setShowSeatManager((prev) => !prev)}
      />

      {showSeatManager && !projectorMode && (
        <div className="no-print max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <SeatManagerWidget />
        </div>
      )}

      {showSpeakerDrawer && !projectorMode && (
        <div className="no-print max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <SpeakerQueueWidget />
        </div>
      )}

      <main className="flex-1">
        <PhaseStage
          activePhase={state.activePhase}
          role="facilitator"
          projectorMode={projectorMode}
        />
      </main>
    </div>
  );
}
