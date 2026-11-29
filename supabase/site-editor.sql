-- Create an Auth user for yourself in Supabase before running the final INSERT.
-- Then copy that user's UUID from Authentication > Users into the INSERT below.

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.flight_entries (
  id text primary key,
  date date not null,
  from_code text not null check (char_length(from_code) = 3),
  to_code text not null check (char_length(to_code) = 3),
  airline text not null default '',
  flight text not null default '',
  aircraft text not null default '',
  registration text not null default '',
  video_id text not null default ''
);

create table if not exists public.airport_entries (
  code text primary key check (char_length(code) = 3),
  name text not null,
  city text not null,
  longitude double precision not null check (longitude between -180 and 180),
  latitude double precision not null check (latitude between -90 and 90)
);

create table if not exists public.review_ratings (
  slug text primary key,
  category_ratings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.review_entries (
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_assets (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  file_name text not null,
  alt_text text not null default '',
  content_type text not null,
  created_at timestamptz not null default now()
);

alter table public.site_admins enable row level security;
alter table public.flight_entries enable row level security;
alter table public.airport_entries enable row level security;
alter table public.review_ratings enable row level security;
alter table public.review_entries enable row level security;
alter table public.site_assets enable row level security;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.site_admins where user_id = auth.uid());
$$;

grant execute on function public.is_site_admin() to authenticated;
grant select on public.site_admins to authenticated;
grant select on public.flight_entries, public.airport_entries, public.review_ratings, public.review_entries, public.site_assets to anon, authenticated;
grant insert, update, delete on public.flight_entries, public.airport_entries, public.review_ratings, public.review_entries, public.site_assets to authenticated;

drop policy if exists "Admins can verify their own account" on public.site_admins;
create policy "Admins can verify their own account"
  on public.site_admins for select to authenticated using (user_id = auth.uid());

drop policy if exists "Public can read flights" on public.flight_entries;
create policy "Public can read flights" on public.flight_entries for select to anon, authenticated using (true);
drop policy if exists "Admins can insert flights" on public.flight_entries;
create policy "Admins can insert flights" on public.flight_entries for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update flights" on public.flight_entries;
create policy "Admins can update flights" on public.flight_entries for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete flights" on public.flight_entries;
create policy "Admins can delete flights" on public.flight_entries for delete to authenticated using (public.is_site_admin());

drop policy if exists "Public can read airports" on public.airport_entries;
create policy "Public can read airports" on public.airport_entries for select to anon, authenticated using (true);
drop policy if exists "Admins can insert airports" on public.airport_entries;
create policy "Admins can insert airports" on public.airport_entries for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update airports" on public.airport_entries;
create policy "Admins can update airports" on public.airport_entries for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete airports" on public.airport_entries;
create policy "Admins can delete airports" on public.airport_entries for delete to authenticated using (public.is_site_admin());

drop policy if exists "Public can read review ratings" on public.review_ratings;
create policy "Public can read review ratings" on public.review_ratings for select to anon, authenticated using (true);
drop policy if exists "Admins can insert review ratings" on public.review_ratings;
create policy "Admins can insert review ratings" on public.review_ratings for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update review ratings" on public.review_ratings;
create policy "Admins can update review ratings" on public.review_ratings for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete review ratings" on public.review_ratings;
create policy "Admins can delete review ratings" on public.review_ratings for delete to authenticated using (public.is_site_admin());

drop policy if exists "Public can read review entries" on public.review_entries;
create policy "Public can read review entries" on public.review_entries for select to anon, authenticated using (true);
drop policy if exists "Admins can insert review entries" on public.review_entries;
create policy "Admins can insert review entries" on public.review_entries for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update review entries" on public.review_entries;
create policy "Admins can update review entries" on public.review_entries for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete review entries" on public.review_entries;
create policy "Admins can delete review entries" on public.review_entries for delete to authenticated using (public.is_site_admin());

drop policy if exists "Public can read site assets" on public.site_assets;
create policy "Public can read site assets" on public.site_assets for select to anon, authenticated using (true);
drop policy if exists "Admins can insert site assets" on public.site_assets;
create policy "Admins can insert site assets" on public.site_assets for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update site assets" on public.site_assets;
create policy "Admins can update site assets" on public.site_assets for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete site assets" on public.site_assets;
create policy "Admins can delete site assets" on public.site_assets for delete to authenticated using (public.is_site_admin());

-- Run after creating your own Supabase Auth user, replacing the UUID.
-- insert into public.site_admins (user_id) values ('YOUR-AUTH-USER-UUID');
