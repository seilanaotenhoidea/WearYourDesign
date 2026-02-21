# Eclipse: Between Two Worlds

Long-form cooperative romantic multiplayer web game for exactly two players.

## Stack
- Next.js App Router + TypeScript
- TailwindCSS
- Supabase Postgres + Realtime (Presence/Broadcast)
- WebRTC audio (in-room voice)

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure env:
   ```bash
   cp .env.example .env.local
   ```
   Fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Run SQL migration in Supabase SQL editor:
   - `supabase/migrations/001_eclipse_schema.sql`
4. Start app:
   ```bash
   npm run dev
   ```

## Architecture (short)
- Supabase DB is authoritative source of truth (`mission_progress.state_json` snapshot + normalized tables).
- Realtime Presence tracks online participants and pauses gameplay if one disconnects.
- Broadcast handles handshake and lightweight room events.
- Client reducer-style progression runs deterministic transitions and persists each transition.
- Epoch-based lock timer uses `rooms.day_unlock_at` and client-side remaining time calc.

## Multiplayer flow
- Host creates 6-char room code.
- Joiner joins by code.
- Third player gets blocked (`Room Full`).
- Participant identity stored in `localStorage.participantId`.
- Reconnect flow restores latest snapshot from `mission_progress`.

## Day lock + dev mode
- Production: next day unlock after 24h.
- Accelerated Dev Mode (host-only): 60s lock.
- Force Continue button available only when Dev Mode is ON.

## Voice
- Audio-only WebRTC panel auto-initializes when 2 players are present.
- Mute/unmute supported.
- If voice fails, gameplay still continues.

## Mission content
- `lib/game/missionCatalog.ts` defines 35 missions (7/day x 5 days).
- Each mission includes completion/failure/timeout/retry/fallback definitions.

## Test checklist
- Two phones on different networks:
  - Create room, join by code.
  - Verify both see same mission/day.
- Disconnect/reconnect within 120s:
  - Reload one device and confirm snapshot restoration.
- Third user rejection:
  - Attempt join from third browser and confirm `Room Full`.
- Dev accelerated full run:
  - Host enables Dev Mode, uses ready flow through all days.
- Persistence:
  - Refresh both players and validate day/mission remains aligned.

## Deploy
Deploy on Vercel or Netlify with env vars configured; connect Supabase project used in migration.
