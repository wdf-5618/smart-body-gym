-- Add per-site staff access without allowing users to grant themselves access.
-- A trusted project administrator inserts the owner's auth user id and site_key.
-- Public visitors retain INSERT-only access and cannot view or manage submissions.

create table public.client_site_admins (
  user_id uuid not null references auth.users(id) on delete cascade,
  site_key text not null check (site_key in ('school', 'gym', 'cafe')),
  created_at timestamptz not null default now(),
  primary key (user_id, site_key)
);

alter table public.client_site_admins enable row level security;
revoke all on table public.client_site_admins from anon, authenticated;
grant select on table public.client_site_admins to authenticated;

create policy "users can view their own client site access"
  on public.client_site_admins
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select, delete on table public.school_admissions_enquiries to authenticated;
grant select, delete on table public.gym_enquiries to authenticated;
grant select, delete on table public.cafe_enquiries to authenticated;

create policy "school admins can view admissions enquiries"
  on public.school_admissions_enquiries
  for select to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'school'
    )
  );

create policy "school admins can delete admissions enquiries"
  on public.school_admissions_enquiries
  for delete to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'school'
    )
  );

create policy "gym admins can view gym enquiries"
  on public.gym_enquiries
  for select to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'gym'
    )
  );

create policy "gym admins can delete gym enquiries"
  on public.gym_enquiries
  for delete to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'gym'
    )
  );

create policy "cafe admins can view cafe enquiries"
  on public.cafe_enquiries
  for select to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'cafe'
    )
  )
;

create policy "cafe admins can delete cafe enquiries"
  on public.cafe_enquiries
  for delete to authenticated
  using (
    exists (
      select 1 from public.client_site_admins
      where user_id = (select auth.uid()) and site_key = 'cafe'
    )
  );
