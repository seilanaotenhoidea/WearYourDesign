import { getMission } from './missionCatalog';
import type { PersistedState } from '../types';

export const DAY_LOCK_MS = 24 * 60 * 60 * 1000;
export const DEV_LOCK_MS = 60 * 1000;

export function canAccessDay(state: PersistedState, targetDay: number, now = Date.now()) {
  if (targetDay <= state.dayIndex) return true;
  return now >= state.dayUnlockAt;
}

export function nextState(state: PersistedState): PersistedState {
  const missionIndex = state.missionIndex + 1;
  if (missionIndex <= 7) {
    const mission = getMission(state.dayIndex, missionIndex);
    return { ...state, missionIndex, missionId: mission.missionId, readiness: { A: false, B: false } };
  }
  const nextDay = Math.min(5, state.dayIndex + 1);
  const mission = getMission(nextDay, 1);
  const lock = state.devModeEnabled ? DEV_LOCK_MS : DAY_LOCK_MS;
  return {
    ...state,
    dayIndex: nextDay,
    missionIndex: 1,
    missionId: mission.missionId,
    dayUnlockAt: Date.now() + lock,
    readiness: { A: false, B: false }
  };
}
