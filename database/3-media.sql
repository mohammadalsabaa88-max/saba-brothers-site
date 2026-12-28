begin;
update storage.buckets set file_size_limit=52428800,
 allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
 where id='media';
-- Separate public access from admin-only queries on admins.
drop policy if exists read_products on public.products;
create policy read_products on public.products for select using (visible);
commit;
