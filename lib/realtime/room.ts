import { supabase } from '@/lib/supabase';
import type { PersistedState, RealtimeEvent } from '@/lib/types';

export function roomChannel(roomId: string) {
  return supabase.channel(`room:${roomId}`, { config: { presence: { key: roomId } } });
}

export async function broadcast(roomId: string, event: RealtimeEvent) {
  const channel = roomChannel(roomId);
  await channel.subscribe();
  await channel.send({ type: 'broadcast', event: 'room-event', payload: event });
  await channel.unsubscribe();
}

export async function createRoom(roomId: string, participantId: string) {
  const initial: PersistedState = {
    roomId,
    dayIndex: 1,
    missionIndex: 1,
    missionId: 'D1M1',
    dayUnlockAt: Date.now(),
    devModeEnabled: false,
    world: { light_shadow: 10, stability: 50, harmony: 20, exploration: 10, trust_resonance: 10 },
    readiness: { A: false, B: false }
  };

  await supabase.from('rooms').insert({ room_id: roomId, status: 'open', player_count: 1, day_index: 1, day_unlock_at: new Date().toISOString() });
  await supabase.from('players').insert({ room_id: roomId, participant_id: participantId, role: 'A' });
  await supabase.from('world_state').insert({ room_id: roomId, ...initial.world });
  await supabase.from('mission_progress').insert({ room_id: roomId, day_index: 1, mission_index: 1, mission_id: 'D1M1', state_json: initial, completed_bool: false });

  return initial;
}

export async function loadSnapshot(roomId: string): Promise<PersistedState | null> {
  const { data } = await supabase
    .from('mission_progress')
    .select('state_json')
    .eq('room_id', roomId)
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();
  return (data?.state_json as PersistedState | undefined) ?? null;
}
