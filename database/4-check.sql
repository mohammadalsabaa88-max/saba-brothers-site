-- فحص للقراءة فقط: لا يغيّر شيئاً.
select 'admins count' item, count(*)::text value from public.admins
union all select 'RLS '||relname, relrowsecurity::text from pg_class where oid in ('public.admins'::regclass,'public.content'::regclass,'public.products'::regclass)
union all select 'policy '||tablename||'.'||policyname, cmd from pg_policies where schemaname='public' or (schemaname='storage' and tablename='objects')
union all select 'bucket '||id, coalesce(file_size_limit::text,'-')||' '||coalesce(allowed_mime_types::text,'-') from storage.buckets;
