-- Apply to the correct Supabase project before deploying the updated registration API.
-- This expects the original constraint created by supabase/registration.sql.
-- The transaction rolls back if the expected constraint is absent or validation fails.
begin;
alter table public.registrations
  drop constraint registrations_team_size_check;
alter table public.registrations
  add constraint registrations_team_size_check check (team_size in (4, 5, 6));
commit;
