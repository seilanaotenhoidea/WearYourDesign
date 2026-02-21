'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuid } from 'uuid';
import { createRoom, loadSnapshot } from '@/lib/realtime/room';
import { supabase } from '@/lib/supabase';

function makeRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export default function HomePage() {
  const [roomCode, setRoomCode] = useState('');
  const [status, setStatus] = useState('');
  const router = useRouter();

  async function handleCreate() {
    const roomId = makeRoomCode();
    const participantId = uuid();
    localStorage.setItem('participantId', participantId);
    localStorage.setItem('hostRoomId', roomId);
    await createRoom(roomId, participantId);
    router.push(`/room/${roomId}`);
  }

  async function handleJoin() {
    const participantId = localStorage.getItem('participantId') ?? uuid();
    localStorage.setItem('participantId', participantId);

    const { data: room } = await supabase.from('rooms').select('*').eq('room_id', roomCode).maybeSingle();
    if (!room) return setStatus('Room not found');
    if (room.player_count >= 2) return setStatus('Room Full');

    await supabase.from('players').insert({ room_id: roomCode, participant_id: participantId, role: 'B' });
    await supabase.from('rooms').update({ player_count: 2 }).eq('room_id', roomCode);

    const started = Date.now();
    while (Date.now() - started < 8000) {
      const snapshot = await loadSnapshot(roomCode);
      if (snapshot) {
        router.push(`/room/${roomCode}`);
        return;
      }
      await new Promise((r) => setTimeout(r, 800));
    }
    setStatus('JOIN_ACK timeout, retry');
  }

  return (
    <div className="space-y-4">
      <header className="panel">
        <h1 className="text-3xl font-semibold">Eclipse: Between Two Worlds</h1>
        <p className="mt-2 text-sm text-slate-300">Jogo cooperativo para duas pessoas, progressão em 5 dias, estado persistente e sincronizado.</p>
      </header>

      <section className="panel flex flex-col gap-3">
        <button className="btn btn-primary" onClick={handleCreate}>Create Room</button>
        <div className="flex gap-2">
          <input className="w-full rounded-xl border border-violet/30 bg-black/20 px-3 py-2" placeholder="Room Code" value={roomCode} onChange={(e) => setRoomCode(e.target.value.toUpperCase())} />
          <button className="btn btn-ghost" onClick={handleJoin}>Join</button>
        </div>
        {status && <p className="text-xs text-amber-300">{status}</p>}
      </section>
    </div>
  );
}
