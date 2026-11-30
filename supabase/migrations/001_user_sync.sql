-- Iqra Harf: optional accounts and cloud sync.
--
-- One row per learner and per kind of data. The app keeps everything in localStorage first and
-- merges with these rows (src/lib/merge.ts), so a row is a backup copy, never the only copy.
--
--   progress    lesson progress, best scores and exercise days      (iqraharf.progress.v1)
--   review      /revision spaced-repetition boxes and due dates      (iqraharf.review.v1)
--   recitation  the listening bookmark of the recitation session    (iqraharf.recitation.v1)
--   prefs       reader and appearance settings (theme, autoplay, translation, tajwid colours,
--               text size, reading surface, translation edition)
--   goals       daily reading goal and verses heard per day          (iqraharf.goals.v1)
--   favourites  favourite verses, surahs or lessons                  (iqraharf.favourites.v1)
--   bookmarks   verse bookmarks                                      (iqraharf.bookmarks.v1)
--   notes       personal notes                                       (iqraharf.notes.v1)
--   profile     display name                                         (iqraharf.profile.v1)
--
-- Run it once in the Supabase SQL editor (or with `supabase db push`). It is safe to run again.
-- It replaces the earlier 001_progress.sql, which was never deployed; if a `progress` table from
-- that file exists, its rows are copied in as kind 'progress' and the old table is left as it is.

create table if not exists public.user_data (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  kind       text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind),
  constraint user_data_kind check (kind in (
    'progress', 'review', 'recitation', 'prefs', 'goals', 'favourites', 'bookmarks', 'notes', 'profile'
  )),
  -- Keep rows small: the largest (notes) stays far below this.
  constraint user_data_size check (pg_column_size(data) < 262144)
);

comment on table public.user_data is 'Iqra Harf: one synced copy per learner and kind of data. See supabase/migrations/001_user_sync.sql.';

-- updated_at is set by the database, so a client clock cannot fake it.
create or replace function public.user_data_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists user_data_touch on public.user_data;
create trigger user_data_touch
  before insert or update on public.user_data
  for each row execute function public.user_data_touch();

-- Row Level Security: each signed-in learner sees and changes only their own rows.
alter table public.user_data enable row level security;

drop policy if exists "read own data" on public.user_data;
drop policy if exists "insert own data" on public.user_data;
drop policy if exists "update own data" on public.user_data;
drop policy if exists "delete own data" on public.user_data;

create policy "read own data" on public.user_data
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own data" on public.user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own data" on public.user_data
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own data" on public.user_data
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitors who are not signed in get nothing at all.
revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;

-- Carry over rows from the earlier draft table, if it was ever created.
do $$
begin
  if to_regclass('public.progress') is not null then
    insert into public.user_data (user_id, kind, data)
    select user_id, 'progress', data from public.progress
    on conflict (user_id, kind) do nothing;
  end if;
end;
$$;
