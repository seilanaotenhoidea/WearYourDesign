'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { loadSnapshot, roomChannel } from '@/lib/realtime/room';
import type { PersistedState, PlayerRole, RealtimeEvent } from '@/lib/types';
import { nextState } from '@/lib/game/progression';
import { MissionCard } from '@/components/MissionCard';
import { WorldAlignment } from '@/components/WorldAlignment';
import { VoicePanel } from '@/components/VoicePanel';
import { DebugPanel } from '@/components/DebugPanel';

export default function RoomPage({ params }: { params: { roomId: string } }) {
  const roomId = params.roomId;
  const [state, setState] = useState<PersistedState | null>(null);
  const [role, setRole] = useState<PlayerRole>('A');
  const [connected, setConnected] = useState(1);
  const [lastEvent, setLastEvent] = useState('-');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const participantId = localStorage.getItem('participantId');
    async function boot() {
      const { data: player } = await supabase.from('players').select('role').eq('room_id', roomId).eq('participant_id', participantId).maybeSingle();
      if (player?.role) setRole(player.role as PlayerRole);
      const snap = await loadSnapshot(roomId);
      if (snap) setState(snap);
    }
    boot();

    const channel = roomChannel(roomId)
      .on('presence', { event: 'sync' }, () => {
        const presence = channel.presenceState();
        const count = Object.keys(presence).length;
        setConnected(count);
        setPaused(count < 2);
      })
      .on('broadcast', { event: 'room-event' }, ({ payload }: { payload: RealtimeEvent }) => {
        const ev = payload as RealtimeEvent;
        setLastEvent(ev.type);
        if (ev.type === 'STATE_SNAPSHOT' && ev.snapshot) setState(ev.snapshot);
      });

    channel.subscribe(async () => {
      await channel.track({ participantId: localStorage.getItem('participantId') });
      channel.send({ type: 'broadcast', event: 'room-event', payload: { type: 'SNAPSHOT_REQUEST', roomId, participantId: localStorage.getItem('participantId') } });
    });

    return () => {
      channel.untrack();
      channel.unsubscribe();
    };
  }, [roomId]);

  const unlockCountdown = useMemo(() => {
    if (!state) return 0;
    return Math.max(0, Math.ceil((state.dayUnlockAt - Date.now()) / 1000));
  }, [state]);

  if (!state) return <div className="panel">Loading room...</div>;

  async function persist(next: PersistedState) {
    setState(next);
    await supabase.from('rooms').update({ day_index: next.dayIndex, day_unlock_at: new Date(next.dayUnlockAt).toISOString(), dev_mode_enabled: next.devModeEnabled }).eq('room_id', roomId);
    await supabase.from('mission_progress').insert({ room_id: roomId, day_index: next.dayIndex, mission_index: next.missionIndex, mission_id: next.missionId, state_json: next, completed_bool: false });
    await supabase.from('session_logs').insert({ room_id: roomId, event_type: 'STATE_SNAPSHOT', payload_json: next });
  }

  async function handleReady() {
    if (!state) return;
    const next: PersistedState = { ...state, readiness: { ...state.readiness, [role]: true } };
    if (next.readiness.A && next.readiness.B) {
      const advanced = nextState(next);
      await persist(advanced);
      return;
    }
    await persist(next);
  }

  async function toggleDev() {
    if (role !== 'A' || !state) return;
    const next: PersistedState = { ...state, devModeEnabled: !state.devModeEnabled };
    await persist(next);
  }

  async function forceContinue() {
    if (!state || !state.devModeEnabled) return;
    await persist(nextState(state));
  }

  return (
    <div className="space-y-4">
      <header className="panel flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Room {roomId}</h1>
          <p className="text-sm text-slate-300">Participantes conectados: {connected}/2</p>
          {paused && <p className="text-sm text-amber-300">Connection Lost — jogo pausado até o retorno.</p>}
        </div>
        <button className="btn btn-ghost" onClick={toggleDev} disabled={role !== 'A'}>Accelerated Dev Mode: {state.devModeEnabled ? 'ON' : 'OFF'}</button>
      </header>

      <WorldAlignment state={state} />
      <MissionCard state={state} role={role} onReady={handleReady} />
      <VoicePanel roomId={roomId} enabled={connected === 2} />

      {unlockCountdown > 0 && (
        <section className="panel text-sm text-slate-300">
          Próximo layer desbloqueia em {unlockCountdown}s.
        </section>
      )}

      <DebugPanel state={state} role={role} connectedCount={connected} lastEvent={lastEvent} onForceContinue={forceContinue} />
    </div>
  );
}
