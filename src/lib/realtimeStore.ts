import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import { createEmptySessionState } from '@/data/workshopContent';
import type { SessionState } from '@/types/workshop';

const STORAGE_KEY = 'rei_ph_workshop_state_v2';
const CHANNEL_NAME = 'rei-ph-hybrid-workshop-2026';
const SUPABASE_TABLE = 'workshop_sessions';
const DEFAULT_SESSION_ID = 'rei-ph-2026-12-09';

export type SyncMode = 'supabase' | 'local-demo';

let supabaseInstance: SupabaseClient | null = null;

export function getSyncMode(): SyncMode {
  if (
    typeof process !== 'undefined' &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return 'supabase';
  }
  return 'local-demo';
}

function getSupabaseClient(): SupabaseClient | null {
  if (getSyncMode() !== 'supabase') return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return supabaseInstance;
}

export function loadLocalSessionState(): SessionState {
  if (typeof window === 'undefined') return createEmptySessionState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptySessionState();
    const parsed = JSON.parse(raw) as SessionState;
    if (!parsed || typeof parsed !== 'object' || !parsed.activePhase) {
      return createEmptySessionState();
    }
    return parsed;
  } catch {
    return createEmptySessionState();
  }
}

export function saveLocalSessionState(state: SessionState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export interface RealtimeBridge {
  mode: SyncMode;
  publish: (state: SessionState) => Promise<void>;
  fetchLatest: () => Promise<SessionState>;
  destroy: () => void;
}

/**
 * Dual-mode real-time transport:
 * - If NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY are configured,
 *   syncs live across all remote & in-room devices via Supabase Realtime + Postgres persistence.
 * - Otherwise, automatically runs in zero-config Local Demo Mode using BroadcastChannel + localStorage
 *   so multiple browser tabs sync instantaneously with zero cloud keys.
 */
export function createRealtimeBridge(
  onRemoteState: (state: SessionState) => void
): RealtimeBridge {
  const mode = getSyncMode();
  const clientId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `client-${Math.random().toString(36).slice(2)}`;

  let bc: BroadcastChannel | null = null;
  let sbChannel: RealtimeChannel | null = null;

  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = (event: MessageEvent) => {
      const msg = event.data as { senderId?: string; state?: SessionState };
      if (msg?.senderId === clientId || !msg?.state) return;
      saveLocalSessionState(msg.state);
      onRemoteState(msg.state);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue) as SessionState;
        if (parsed?.activePhase) {
          onRemoteState(parsed);
        }
      } catch {
        // ignore malformed storage payload
      }
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    sbChannel = supabase
      .channel(CHANNEL_NAME, {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'state_sync' }, ({ payload }) => {
        const incoming = payload as { senderId?: string; state?: SessionState };
        if (incoming?.senderId === clientId || !incoming?.state) return;
        saveLocalSessionState(incoming.state);
        onRemoteState(incoming.state);
      })
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: SUPABASE_TABLE,
          filter: `id=eq.${DEFAULT_SESSION_ID}`,
        },
        (payload) => {
          const row = payload.new as { state?: SessionState } | undefined;
          if (row?.state) {
            saveLocalSessionState(row.state);
            onRemoteState(row.state);
          }
        }
      )
      .subscribe();
  }

  return {
    mode,
    async fetchLatest(): Promise<SessionState> {
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from(SUPABASE_TABLE)
            .select('state')
            .eq('id', DEFAULT_SESSION_ID)
            .maybeSingle();

          if (!error && data?.state) {
            const remote = data.state as SessionState;
            saveLocalSessionState(remote);
            return remote;
          }
        } catch {
          // Fallback to local state if Supabase table is not yet initialized
        }
      }
      return loadLocalSessionState();
    },
    async publish(state: SessionState): Promise<void> {
      saveLocalSessionState(state);
      bc?.postMessage({ senderId: clientId, state });

      if (supabase) {
        try {
          sbChannel?.send({
            type: 'broadcast',
            event: 'state_sync',
            payload: { senderId: clientId, state },
          });
          await supabase.from(SUPABASE_TABLE).upsert(
            {
              id: DEFAULT_SESSION_ID,
              state,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          );
        } catch {
          // Keep optimistic local + broadcast sync working even on flaky Wi-Fi
        }
      }
    },
    destroy() {
      bc?.close();
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorage);
      }
      if (supabase && sbChannel) {
        supabase.removeChannel(sbChannel);
      }
    },
  };
}
