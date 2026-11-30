-- One row of learning progress per signed-in learner.
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

-- Each learner can only see and change their own row.
create policy "read own progress" on public.progress
  for select using (auth.uid() = user_id);
create policy "insert own progress" on public.progress
  for insert with check (auth.uid() = user_id);
create policy "update own progress" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own progress" on public.progress
  for delete using (auth.uid() = user_id);

-- Keep rows small: a progress backup is a few kilobytes.
alter table public.progress add constraint progress_size check (pg_column_size(data) < 65536);
