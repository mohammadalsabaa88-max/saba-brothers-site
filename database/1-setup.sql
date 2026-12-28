create table public.admins(user_id uuid primary key references auth.users on delete cascade);
create table public.content(id int primary key check(id=1), data jsonb not null default '{}');
create table public.products(id bigint generated always as identity primary key,
 name_ar text not null, name_en text, desc_ar text, desc_en text, specs_ar text, specs_en text,
 images text[] not null default '{}', visible boolean not null default true, sort int not null default 0);
insert into public.content(id) values(1);

alter table public.admins enable row level security;
alter table public.content enable row level security;
alter table public.products enable row level security;
revoke all on public.admins, public.content, public.products from anon, authenticated;
grant select on public.content, public.products to anon, authenticated;
grant select on public.admins to authenticated;
grant update on public.content to authenticated;
grant insert, update, delete on public.products to authenticated;

create policy own_row on public.admins for select to authenticated using (user_id=(select auth.uid()));
create policy read_content on public.content for select using (true);
create policy edit_content on public.content for update to authenticated
 using (exists(select 1 from public.admins where user_id=(select auth.uid())))
 with check (exists(select 1 from public.admins where user_id=(select auth.uid())));
create policy read_products on public.products for select using (
 visible or exists(select 1 from public.admins where user_id=(select auth.uid())));
create policy admin_products on public.products for all to authenticated
 using (exists(select 1 from public.admins where user_id=(select auth.uid())))
 with check (exists(select 1 from public.admins where user_id=(select auth.uid())));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('media','media',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy admin_media on storage.objects for all to authenticated
 using (bucket_id='media' and exists(select 1 from public.admins where user_id=(select auth.uid())))
 with check (bucket_id='media' and exists(select 1 from public.admins where user_id=(select auth.uid())));
begin;
update storage.buckets set file_size_limit=52428800,
 allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
 where id='media';
-- Separate public access from admin-only queries on admins.
drop policy if exists read_products on public.products;
create policy read_products on public.products for select using (visible);
commit;
