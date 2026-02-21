export type PlayerRole = 'A' | 'B';

export type RealtimeEvent =
  | { type: 'JOIN_REQUEST'; roomId: string; participantId: string }
  | { type: 'JOIN_ACK'; accepted: boolean; snapshot?: PersistedState; reason?: string }
  | { type: 'SNAPSHOT_REQUEST'; roomId: string; participantId: string }
  | { type: 'STATE_SNAPSHOT'; snapshot: PersistedState }
  | { type: 'READINESS'; missionId: string; role: PlayerRole; ready: boolean }
  | { type: 'VOICE_SIGNAL'; signal: unknown }
  | { type: 'MISSION_ACTION'; missionId: string; payload: Record<string, unknown> };

export type WorldState = {
  light_shadow: number;
  stability: number;
  harmony: number;
  exploration: number;
  trust_resonance: number;
};

export type MissionState = {
  roomId: string;
  dayIndex: number;
  missionIndex: number;
  missionId: string;
  completed: boolean;
  readiness: Record<PlayerRole, boolean>;
  startedAtEpochMs: number;
};

export type PersistedState = {
  roomId: string;
  dayIndex: number;
  missionIndex: number;
  missionId: string;
  dayUnlockAt: number;
  devModeEnabled: boolean;
  world: WorldState;
  readiness: Record<PlayerRole, boolean>;
};
