-- IMPRTS · contas a receber (execução manual pelo operador no SQL Editor)
begin;
create table if not exists public.fiados (
 id uuid primary key, business text not null check (business in ('imprts','caleb')),
 person_name text not null, nickname text, phone text, instagram text, photo_path text,
 description text not null, amount numeric(12,2) not null check (amount > 0), repair_id uuid references public.repairs(id) on delete set null,
 paid boolean not null default false, created_by text not null, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), paid_at timestamptz
);
create index if not exists fiados_updated_at_idx on public.fiados(updated_at);
create index if not exists fiados_business_paid_created_idx on public.fiados(business,paid,created_at desc);
alter table public.fiados enable row level security;
drop policy if exists fiados_loja on public.fiados;
create policy fiados_loja on public.fiados for all to authenticated using (public.eh_loja()) with check (public.eh_loja());
grant select, insert, update on public.fiados to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('fiados','fiados',false,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do update set public=false;
drop policy if exists fiados_fotos_loja on storage.objects;
create policy fiados_fotos_loja on storage.objects for all to authenticated using (bucket_id='fiados' and public.eh_loja()) with check (bucket_id='fiados' and public.eh_loja());
do $$ begin alter publication supabase_realtime add table public.fiados; exception when others then null; end $$;
commit;
