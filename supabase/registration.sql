-- Run only in the intended project after review. No public read/write policies.
create table if not exists public.registrations (
  id uuid primary key,
  created_at timestamptz not null default now(),
  team_name text not null,
  team_size integer not null check (team_size in (4, 5, 6)),
  members jsonb not null check (jsonb_typeof(members) = 'array' and jsonb_array_length(members) = team_size),
  abstract_path text not null unique,
  abstract_original_name text not null
);
alter table public.registrations enable row level security;
revoke all on table public.registrations from anon, authenticated;
-- Create the 'abstracts' bucket as PRIVATE in the dashboard. Grant no public policies.

grant insert on table public.registrations to service_role;
