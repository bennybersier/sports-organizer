-- -----------------------------------------------------------------------------
-- 0032 — a YouTube link per quarter
--
-- Clubs stream or upload their games, usually one video per quarter or one
-- stream with a start time for each. Stored beside the quarter scores, one
-- entry per period in the same order as `our_periods`, null where a quarter
-- has no video.
--
-- Its own column, and written only when the result form sends it, so a score
-- imported from a game sheet never wipes the links. The application accepts
-- YouTube addresses only and stores them as a plain watch link: they are shown
-- on the parents' page, and a free-text URL field would put anything there.
-- -----------------------------------------------------------------------------
alter table public.match_results
  add column if not exists period_videos text[];

alter table public.match_results
  drop constraint if exists match_results_period_videos_len;
alter table public.match_results
  add constraint match_results_period_videos_len
  check (period_videos is null or cardinality(period_videos) <= 8);

comment on column public.match_results.period_videos is
  'YouTube watch link per period, aligned with our_periods; null entries for periods without one.';
