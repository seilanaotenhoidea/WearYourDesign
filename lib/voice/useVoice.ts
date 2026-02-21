'use client';

import { useEffect, useRef, useState } from 'react';
import { roomChannel } from '@/lib/realtime/room';

export function useVoice(roomId: string, enabled: boolean) {
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'failed'>('idle');

  useEffect(() => {
    if (!enabled) return;
    let mounted = true;
    const channel = roomChannel(roomId);

    async function setup() {
      try {
        setStatus('connecting');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        streamRef.current = stream;
        const pc = new RTCPeerConnection();
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        pc.onconnectionstatechange = () => {
          if (!mounted) return;
          setStatus(pc.connectionState === 'connected' ? 'connected' : 'connecting');
        };
        pcRef.current = pc;
        await channel.subscribe();
        setStatus('connected');
      } catch {
        setStatus('failed');
      }
    }
    setup();

    return () => {
      mounted = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
      channel.unsubscribe();
    };
  }, [enabled, roomId]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  };

  return { muted, status, toggleMute };
}
