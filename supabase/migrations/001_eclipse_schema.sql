create extension if not exists pgcrypto;

create table if not exists public.rooms (
  room_id text primary key check (room_id ~ '^[A-Z0-9]{6}$'),
  created_at timestamptz not null default now(),
  status text not null default 'open',
  player_count int not null default 0 check (player_count between 0 and 2),
  last_active_at timestamptz not null default now(),
  day_index int not null default 1 check (day_index between 1 and 5),
  day_unlock_at timestamptz not null default now(),
  dev_mode_enabled boolean not null default false
);

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.rooms(room_id) on delete cascade,
  participant_id text not null,
  role text not null check (role in ('A','B')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique(room_id, participant_id),
  unique(room_id, role)
);

create table if not exists public.world_state (
  room_id text primary key references public.rooms(room_id) on delete cascade,
  light_shadow int not null default 0,
  stability int not null default 50,
  harmony int not null default 0,
  exploration int not null default 0,
  trust_resonance int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.mission_progress (
  id bigserial primary key,
  room_id text not null references public.rooms(room_id) on delete cascade,
  day_index int not null,
  mission_index int not null,
  mission_id text not null,
  state_json jsonb not null,
  completed_bool boolean not null default false,
  completed_at timestamptz
);

create table if not exists public.decision_history (
  id bigserial primary key,
  room_id text not null references public.rooms(room_id) on delete cascade,
  day_index int not null,
  mission_id text not null,
  player_role text not null,
  choice_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.hidden_metrics (
  room_id text primary key references public.rooms(room_id) on delete cascade,
  harmony_growth int not null default 0,
  risk_balance int not null default 0,
  trust_stability int not null default 0,
  initiative_distribution int not null default 0,
  conflict_recovery int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.session_logs (
  id bigserial primary key,
  room_id text not null references public.rooms(room_id) on delete cascade,
  event_type text not null,
  payload_json jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.world_state enable row level security;
alter table public.mission_progress enable row level security;
alter table public.decision_history enable row level security;
alter table public.hidden_metrics enable row level security;
alter table public.session_logs enable row level security;

create or replace function public.member_of_room(target_room text)
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.players p
    where p.room_id = target_room
      and p.participant_id = current_setting('request.jwt.claims', true)::jsonb->>'participant_id'
  );
$$;

create policy "room read" on public.rooms for select using (public.member_of_room(room_id));
create policy "room write" on public.rooms for update using (public.member_of_room(room_id));
create policy "player rw" on public.players for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));
create policy "world rw" on public.world_state for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));
create policy "mission rw" on public.mission_progress for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));
create policy "decision rw" on public.decision_history for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));
create policy "hidden rw" on public.hidden_metrics for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));
create policy "session rw" on public.session_logs for all using (public.member_of_room(room_id)) with check (public.member_of_room(room_id));

create policy "room insert anon" on public.rooms for insert with check (true);
create policy "player insert anon" on public.players for insert with check (true);
create policy "world insert anon" on public.world_state for insert with check (true);
create policy "mission insert anon" on public.mission_progress for insert with check (true);
create policy "session insert anon" on public.session_logs for insert with check (true);
