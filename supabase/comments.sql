-- Run this in the Supabase SQL Editor to enable shared visitor comments.
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  context text not null check (char_length(context) between 1 and 160),
  name text not null default 'Guest' check (char_length(name) between 1 and 60),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

alter table public.comments enable row level security;

create policy "Anyone can read comments"
  on public.comments for select to anon using (true);

create policy "Anyone can post comments"
  on public.comments for insert to anon
  with check (
    char_length(context) between 1 and 160
    and char_length(name) between 1 and 60
    and char_length(body) between 1 and 2000
  );

grant select, insert on public.comments to anon;
grant usage, select on sequence public.comments_id_seq to anon;
