-- Allows a flight to link directly to a YouTube video, even when it has no review.
alter table public.flight_entries
  add column if not exists video_id text not null default '';
