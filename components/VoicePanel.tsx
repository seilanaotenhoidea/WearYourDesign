'use client';

import { useVoice } from '@/lib/voice/useVoice';

export function VoicePanel({ roomId, enabled }: { roomId: string; enabled: boolean }) {
  const { muted, status, toggleMute } = useVoice(roomId, enabled);
  return (
    <section className="panel">
      <h3 className="text-sm font-semibold">Voice Link</h3>
      <p className="text-xs text-slate-300">Status: {status}</p>
      <button className="btn btn-ghost mt-2" onClick={toggleMute}>{muted ? 'Unmute' : 'Mute'}</button>
      {status === 'failed' && <p className="mt-2 text-xs text-amber-300">Falha no áudio; jogo segue normalmente.</p>}
    </section>
  );
}
