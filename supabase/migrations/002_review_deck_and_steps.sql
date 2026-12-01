-- Iqra Harf: two more kinds of synced learner data, on top of 001_user_sync.sql.
--
--   deck    the daily review deck: letters, lessons and tajwīd cards already learned, each with
--           its stage and next due day, plus review answers per day (iqraharf.deck.v1)
--   steps   how far the learner has read into each lesson, for "Resume at part 3"
--                                                                    (iqraharf.steps.v1)
--
-- Only the allowed kinds change: the table, its trigger and its Row Level Security policies from
-- 001 stay as they are (each signed-in learner reads and writes only their own rows; visitors who
-- are not signed in get nothing). They are restated below so this file is safe to run on its own
-- and to run again.
--
-- Run 001 first, then this file, in the Supabase SQL editor (or with `supabase db push`).

alter table public.user_data drop constraint if exists user_data_kind;
alter table public.user_data add constraint user_data_kind check (kind in (
  'progress', 'review', 'recitation', 'prefs', 'goals', 'favourites', 'bookmarks', 'notes', 'profile',
  'deck', 'steps'
));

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

revoke all on public.user_data from anon;
grant select, insert, update, delete on public.user_data to authenticated;
