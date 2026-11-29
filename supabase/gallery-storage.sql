-- Adds managed photo uploads for the public gallery.
-- The bucket is public so gallery photos can be displayed without a visitor login.
-- Only accounts listed in public.site_admins can upload or delete files.

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery_images add column if not exists sort_order integer not null default 0;

alter table public.gallery_images enable row level security;
grant select on public.gallery_images to anon, authenticated;
grant insert, update, delete on public.gallery_images to authenticated;

drop policy if exists "Public can read gallery image records" on public.gallery_images;
create policy "Public can read gallery image records"
  on public.gallery_images for select to anon, authenticated using (true);
drop policy if exists "Admins can add gallery image records" on public.gallery_images;
create policy "Admins can add gallery image records"
  on public.gallery_images for insert to authenticated with check (public.is_site_admin());
drop policy if exists "Admins can update gallery image records" on public.gallery_images;
create policy "Admins can update gallery image records"
  on public.gallery_images for update to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Admins can delete gallery image records" on public.gallery_images;
create policy "Admins can delete gallery image records"
  on public.gallery_images for delete to authenticated using (public.is_site_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gallery-images',
  'gallery-images',
  true,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can upload gallery images" on storage.objects;
create policy "Admins can upload gallery images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery-images' and public.is_site_admin());
drop policy if exists "Admins can delete gallery images" on storage.objects;
create policy "Admins can delete gallery images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'gallery-images' and public.is_site_admin());
