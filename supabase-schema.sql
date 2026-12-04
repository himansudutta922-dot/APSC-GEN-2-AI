-- Starter schema only; frontend cloud sync is not wired in this version.
create table if not exists public.apsc_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.apsc_progress enable row level security;
create policy "Users can read own progress" on public.apsc_progress for select using (auth.uid() = user_id);
create policy "Users can insert own progress" on public.apsc_progress for insert with check (auth.uid() = user_id);
create policy "Users can update own progress" on public.apsc_progress for update using (auth.uid() = user_id);
