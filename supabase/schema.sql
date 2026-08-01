-- ─────────────────────────────────────────────────────────────────────────────
-- Astra — cloud storage schema
-- ─────────────────────────────────────────────────────────────────────────────
--
-- Run this ONCE in your Supabase project:
--   Supabase dashboard → SQL Editor → New query → paste this → Run.
--
-- It creates one table that stores each user's entire Astra workspace (classes,
-- grades, assignments, syllabuses, notes, everything) as a single JSON document,
-- and locks it down with Row Level Security so a user can only ever read or
-- write their OWN row.

create table if not exists public.astra_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.astra_state enable row level security;

-- Each policy is scoped to the signed-in user (auth.uid()).
drop policy if exists "astra_state_select_own" on public.astra_state;
create policy "astra_state_select_own"
  on public.astra_state for select
  using (auth.uid() = user_id);

drop policy if exists "astra_state_insert_own" on public.astra_state;
create policy "astra_state_insert_own"
  on public.astra_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "astra_state_update_own" on public.astra_state;
create policy "astra_state_update_own"
  on public.astra_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "astra_state_delete_own" on public.astra_state;
create policy "astra_state_delete_own"
  on public.astra_state for delete
  using (auth.uid() = user_id);
