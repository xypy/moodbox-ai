create extension if not exists vector with schema public;

create table if not exists public.moodbox_identities (
  id uuid primary key default gen_random_uuid(),
  anonymous_id text not null unique,
  nickname text not null,
  avatar_url text,
  gender text not null default 'unknown',
  auth_provider text not null default 'manual',
  wechat_openid text unique,
  wechat_unionid text unique,
  wechat_scope text,
  wechat_country text,
  wechat_province text,
  wechat_city text,
  session_id text not null unique,
  upload_token_hash text not null,
  persona_symbol text,
  role_profile jsonb,
  persona_image_url text,
  latest_report_id uuid,
  agent_installed_at timestamptz,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.moodbox_uploads (
  id uuid primary key default gen_random_uuid(),
  identity_id uuid not null references public.moodbox_identities(id) on delete cascade,
  source_path text not null,
  content text not null,
  checksum text,
  created_at timestamptz not null default now()
);

create table if not exists public.moodbox_upload_sections (
  id uuid primary key default gen_random_uuid(),
  upload_id uuid not null references public.moodbox_uploads(id) on delete cascade,
  heading text,
  content text not null,
  token_count integer,
  embedding vector(1536),
  created_at timestamptz not null default now()
);

create table if not exists public.moodbox_reports (
  id uuid primary key default gen_random_uuid(),
  identity_id uuid not null references public.moodbox_identities(id) on delete cascade,
  report jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.moodbox_identities
  add column if not exists persona_symbol text,
  add column if not exists role_profile jsonb,
  add column if not exists persona_image_url text,
  add column if not exists latest_report_id uuid,
  add column if not exists agent_installed_at timestamptz;

create table if not exists public.moodbox_matches (
  id uuid primary key default gen_random_uuid(),
  identity_id uuid not null references public.moodbox_identities(id) on delete cascade,
  mode text not null,
  partner_anonymous_id text not null,
  result jsonb not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.match_moodbox_upload_sections(
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  min_content_length int
)
returns table (
  id uuid,
  upload_id uuid,
  heading text,
  content text,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    moodbox_upload_sections.id,
    moodbox_upload_sections.upload_id,
    moodbox_upload_sections.heading,
    moodbox_upload_sections.content,
    (moodbox_upload_sections.embedding <#> query_embedding) * -1 as similarity
  from public.moodbox_upload_sections
  where length(moodbox_upload_sections.content) >= min_content_length
    and (moodbox_upload_sections.embedding <#> query_embedding) * -1 > match_threshold
  order by moodbox_upload_sections.embedding <#> query_embedding
  limit match_count;
end;
$$;

alter table public.moodbox_identities enable row level security;
alter table public.moodbox_uploads enable row level security;
alter table public.moodbox_upload_sections enable row level security;
alter table public.moodbox_reports enable row level security;
alter table public.moodbox_matches enable row level security;
