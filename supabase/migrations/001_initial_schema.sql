-- ============================================================
-- Types / Enums
-- ============================================================
create type generation_status as enum (
  'pending',
  'transcribing',
  'generating',
  'completed',
  'failed'
);

-- ============================================================
-- Tables
-- ============================================================

create table public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.clients (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references public.users(id) on delete cascade,
  name                 text not null,
  voice_guide_url      text,
  voice_guide_content  text,
  tone_keywords        text[] not null default '{}',
  example_content      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table public.generations (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references public.users(id) on delete cascade,
  client_id                   uuid references public.clients(id) on delete set null,
  audio_file_path             text not null,
  audio_file_name             text not null,
  status                      generation_status not null default 'pending',
  transcript                  text,
  blog_output                 text,
  twitter_output              jsonb,
  linkedin_output             text,
  score                       integer check (score >= 0 and score <= 100),
  error_message               text,
  transcription_started_at    timestamptz,
  transcription_completed_at  timestamptz,
  generation_started_at       timestamptz,
  generation_completed_at     timestamptz,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

-- ============================================================
-- Indexes
-- ============================================================
create index idx_clients_user_id       on public.clients(user_id);
create index idx_generations_user_id   on public.generations(user_id);
create index idx_generations_client_id on public.generations(client_id);
create index idx_generations_status    on public.generations(status);
create index idx_generations_created   on public.generations(created_at desc);

-- ============================================================
-- updated_at trigger
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();

create trigger clients_updated_at
  before update on public.clients
  for each row execute function public.handle_updated_at();

create trigger generations_updated_at
  before update on public.generations
  for each row execute function public.handle_updated_at();

-- ============================================================
-- Auto-create user row on sign-up
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    email      = excluded.email,
    full_name  = excluded.full_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.users       enable row level security;
alter table public.clients     enable row level security;
alter table public.generations enable row level security;

-- users: can only read/update own row
create policy "users_select_own" on public.users
  for select using (auth.uid() = id);

create policy "users_update_own" on public.users
  for update using (auth.uid() = id);

-- clients: full CRUD on own rows
create policy "clients_select_own" on public.clients
  for select using (auth.uid() = user_id);

create policy "clients_insert_own" on public.clients
  for insert with check (auth.uid() = user_id);

create policy "clients_update_own" on public.clients
  for update using (auth.uid() = user_id);

create policy "clients_delete_own" on public.clients
  for delete using (auth.uid() = user_id);

-- generations: full CRUD on own rows
create policy "generations_select_own" on public.generations
  for select using (auth.uid() = user_id);

create policy "generations_insert_own" on public.generations
  for insert with check (auth.uid() = user_id);

create policy "generations_update_own" on public.generations
  for update using (auth.uid() = user_id);

create policy "generations_delete_own" on public.generations
  for delete using (auth.uid() = user_id);

-- ============================================================
-- Storage: audio-files bucket
-- ============================================================
insert into storage.buckets (id, name, public)
values ('audio-files', 'audio-files', false)
on conflict (id) do nothing;

-- Users can only access files under their own user_id folder
create policy "audio_select_own" on storage.objects
  for select using (
    bucket_id = 'audio-files' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "audio_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'audio-files' and
    auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "audio_delete_own" on storage.objects
  for delete using (
    bucket_id = 'audio-files' and
    auth.uid()::text = (storage.foldername(name))[1]
  );
