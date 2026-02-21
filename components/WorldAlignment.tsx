'use client';

import type { PersistedState } from '@/lib/types';

export function WorldAlignment({ state }: { state: PersistedState }) {
  const progress = ((state.dayIndex - 1) * 7 + state.missionIndex) / 35;
  const opacity = 0.25 + progress * 0.6;
  return (
    <section className="panel relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet/30 to-fuchsia-500/20" style={{ opacity }} />
      <div className="relative">
        <h2 className="text-lg font-semibold">World Alignment</h2>
        <p className="text-sm text-slate-300">Do fragmentado ao convergente: suas decisões moldam arquitetura, energia e caminho moral.</p>
        <div className="mt-3 h-2 rounded-full bg-slate-800">
          <div className="h-2 rounded-full bg-gradient-to-r from-violet to-glow" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}
