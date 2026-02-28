create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  university text not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, university)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', ''),
    coalesce(new.raw_user_meta_data->>'university', '')
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = excluded.full_name,
    university = excluded.university;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user_profile();

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_name text,
  type text not null default 'university' check (type in ('university', 'college', 'user-added')),
  created_at timestamptz not null default now()
);

create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  institution text not null,
  category_id uuid references public.categories(id) on delete set null,
  course_name text not null,
  unit_code text not null,
  unit_name text not null,
  year int not null check (year between 1990 and 2100),
  semester smallint not null check (semester in (1, 2)),
  pdf_url text not null,
  storage_path text not null unique,
  original_file_name text not null,
  mime_type text not null default 'application/pdf',
  file_size bigint not null check (file_size > 0),
  downloads int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists papers_uploaded_by_idx on public.papers(uploaded_by);
create index if not exists papers_created_at_idx on public.papers(created_at desc);
create index if not exists papers_filter_idx on public.papers(institution, year, semester);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.papers enable row level security;

create policy if not exists "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy if not exists "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy if not exists "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy if not exists "categories_public_read"
on public.categories
for select
to anon, authenticated
using (true);

create policy if not exists "categories_auth_insert"
on public.categories
for insert
to authenticated
with check (true);

create policy if not exists "papers_public_read"
on public.papers
for select
to anon, authenticated
using (true);

create policy if not exists "papers_owner_insert"
on public.papers
for insert
to authenticated
with check (auth.uid() = uploaded_by);

create policy if not exists "papers_owner_update"
on public.papers
for update
to authenticated
using (auth.uid() = uploaded_by)
with check (auth.uid() = uploaded_by);

create policy if not exists "papers_owner_delete"
on public.papers
for delete
to authenticated
using (auth.uid() = uploaded_by);

create or replace function public.increment_paper_downloads(p_paper_id uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  next_downloads int;
begin
  update public.papers
  set downloads = downloads + 1
  where id = p_paper_id
  returning downloads into next_downloads;

  return next_downloads;
end;
$$;

revoke all on function public.increment_paper_downloads(uuid) from public;
grant execute on function public.increment_paper_downloads(uuid) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('papers', 'papers', true)
on conflict (id) do nothing;

create policy if not exists "papers_storage_public_read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'papers');

create policy if not exists "papers_storage_owner_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'papers'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy if not exists "papers_storage_owner_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'papers'
  and auth.uid()::text = (storage.foldername(name))[1]
)
with check (
  bucket_id = 'papers'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy if not exists "papers_storage_owner_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'papers'
  and auth.uid()::text = (storage.foldername(name))[1]
);
