-- OMA'S GAME 2.0 frontend compatibility columns.
-- Run in Supabase SQL Editor only after reviewing your existing table definitions.
-- These additions are safe when the columns already exist.
alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

alter table public.sport_profiles
  add column if not exists updated_at timestamptz not null default now();

alter table public.assessments
  add column if not exists assessment_type text,
  add column if not exists results jsonb,
  add column if not exists created_at timestamptz not null default now();

-- Keep the public sports catalogue readable; ordinary users should not write to it.
alter table public.sports enable row level security;
