'use client';

import { getMission } from '@/lib/game/missionCatalog';
import type { PersistedState, PlayerRole } from '@/lib/types';

export function MissionCard({ state, role, onReady }: { state: PersistedState; role: PlayerRole; onReady: () => void }) {
  const mission = getMission(state.dayIndex, state.missionIndex);
  return (
    <section className="panel">
      <p className="text-xs uppercase tracking-widest text-slate-400">Day {state.dayIndex}</p>
      <h2 className="text-xl font-semibold">{mission.title}</h2>
      <p className="mt-2 text-sm text-slate-300">{mission.description}</p>
      <ul className="mt-3 space-y-1 text-xs text-slate-300">
        <li>Completion: {mission.completionCondition}</li>
        <li>Failure: {mission.failureCondition}</li>
        <li>Timeout: {mission.timeoutBehavior}</li>
        <li>Retry: {mission.retryPath}</li>
        <li>Fallback: {mission.safeFallback}</li>
      </ul>
      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-400">Você joga como {role}</p>
        <button className="btn btn-primary" onClick={onReady}>Mark Ready</button>
      </div>
    </section>
  );
}
