-- IMPRTS · contas a receber (execução manual pelo operador no SQL Editor)
begin;
create table if not exists public.clients (
 id uuid primary key, business text not null check (business in ('imprts','caleb')), name text not null,
 nickname text, phone text, instagram text, photo_path text, created_by text not null default '',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), archived_at timestamptz
);
create index if not exists clients_business_active_idx on public.clients(business,archived_at,name);
create index if not exists clients_phone_idx on public.clients(business,phone) where phone is not null;
alter table public.products add column if not exists client_id uuid references public.clients(id) on delete set null;
alter table public.repairs add column if not exists client_id uuid references public.clients(id) on delete set null;
create table if not exists public.fiados (
 id uuid primary key, business text not null check (business in ('imprts','caleb')),
 person_name text, nickname text, phone text, instagram text, photo_path text,
 description text not null, amount numeric(12,2) not null check (amount > 0), repair_id uuid references public.repairs(id) on delete set null,
 client_id uuid references public.clients(id) on delete set null,
 paid boolean not null default false, created_by text not null, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), paid_at timestamptz
);
alter table public.fiados add column if not exists client_id uuid references public.clients(id) on delete set null;
alter table public.fiados alter column person_name drop not null;
with legacy as (
 select f.*,
  md5(f.business || '|' || lower(trim(f.person_name)) || '|' ||
      coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)) as identity_hash
 from public.fiados f where f.person_name is not null and f.client_id is null
), mapped as (
 select *, (substr(identity_hash,1,8)||'-'||substr(identity_hash,9,4)||'-'||substr(identity_hash,13,4)||'-'||substr(identity_hash,17,4)||'-'||substr(identity_hash,21,12))::uuid as stable_client_id
 from legacy
)
insert into public.clients(id,business,name,nickname,phone,instagram,photo_path,created_by,created_at,updated_at)
select stable_client_id,business,person_name,nickname,phone,instagram,photo_path,created_by,created_at,updated_at from mapped
on conflict (id) do nothing;
with legacy as (
 select f.id as fiado_id,
  (substr(md5(f.business || '|' || lower(trim(f.person_name)) || '|' || coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)),1,8)||'-'||
   substr(md5(f.business || '|' || lower(trim(f.person_name)) || '|' || coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)),9,4)||'-'||
   substr(md5(f.business || '|' || lower(trim(f.person_name)) || '|' || coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)),13,4)||'-'||
   substr(md5(f.business || '|' || lower(trim(f.person_name)) || '|' || coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)),17,4)||'-'||
   substr(md5(f.business || '|' || lower(trim(f.person_name)) || '|' || coalesce(nullif(regexp_replace(coalesce(f.phone,''), '\D', '', 'g'), ''), f.id::text)),21,12))::uuid as stable_client_id
 from public.fiados f where f.person_name is not null and f.client_id is null
)
update public.fiados f set client_id=l.stable_client_id from legacy l where l.fiado_id=f.id;
create index if not exists fiados_updated_at_idx on public.fiados(updated_at);
create index if not exists fiados_business_paid_created_idx on public.fiados(business,paid,created_at desc);
alter table public.clients enable row level security;
drop policy if exists clients_loja on public.clients;
create policy clients_loja on public.clients for all to authenticated using (public.eh_loja()) with check (public.eh_loja());
grant select, insert, update, delete on public.clients to authenticated;
do $$ begin alter publication supabase_realtime add table public.clients; exception when others then null; end $$;
alter table public.fiados enable row level security;
drop policy if exists fiados_loja on public.fiados;
create policy fiados_loja on public.fiados for all to authenticated using (public.eh_loja()) with check (public.eh_loja());
grant select, insert, update on public.fiados to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('fiados','fiados',false,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do update set public=false;
drop policy if exists fiados_fotos_loja on storage.objects;
create policy fiados_fotos_loja on storage.objects for all to authenticated using (bucket_id='fiados' and public.eh_loja()) with check (bucket_id='fiados' and public.eh_loja());
do $$ begin alter publication supabase_realtime add table public.fiados; exception when others then null; end $$;
commit;
