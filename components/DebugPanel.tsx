'use client';

import type { PersistedState, PlayerRole } from '@/lib/types';

export function DebugPanel({
  state,
  role,
  connectedCount,
  lastEvent,
  onForceContinue
}: {
  state: PersistedState;
  role: PlayerRole;
  connectedCount: number;
  lastEvent: string;
  onForceContinue: () => void;
}) {
  if (!state.devModeEnabled) return null;
  return (
    <section className="panel mt-4 text-xs text-slate-300">
      <h3 className="mb-2 text-sm font-semibold text-slate-100">Debug Panel</h3>
      <div>room_id: {state.roomId}</div>
      <div>role: {role}</div>
      <div>connected_count: {connectedCount}</div>
      <div>day_index: {state.dayIndex}</div>
      <div>mission_index: {state.missionIndex}</div>
      <div>mission_id: {state.missionId}</div>
      <div>readiness_A: {String(state.readiness.A)}</div>
      <div>readiness_B: {String(state.readiness.B)}</div>
      <div>last_event: {lastEvent}</div>
      <button className="btn btn-ghost mt-3" onClick={onForceContinue}>Force Continue (Dev)</button>
    </section>
  );
}
