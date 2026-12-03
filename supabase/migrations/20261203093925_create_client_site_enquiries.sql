-- Client website enquiry storage.
-- The same migration is kept in all three frontend repositories because they
-- share one dedicated Supabase project. Public visitors can INSERT only;
-- there are intentionally no public SELECT, UPDATE, or DELETE policies.

create table public.school_admissions_enquiries (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(btrim(parent_name)) between 2 and 100),
  student_name text check (student_name is null or char_length(btrim(student_name)) <= 100),
  phone text not null check (char_length(btrim(phone)) between 5 and 40),
  class_interest text not null check (char_length(btrim(class_interest)) between 2 and 80),
  preferred_contact text not null default 'Phone'
    check (preferred_contact in ('Phone', 'SMS', 'Messaging app')),
  message text not null default '' check (char_length(message) <= 700),
  consent boolean not null check (consent is true),
  created_at timestamptz not null default now()
);

create table public.gym_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  phone text not null check (char_length(btrim(phone)) between 5 and 40),
  email text check (email is null or char_length(email) <= 120),
  interest text not null check (char_length(btrim(interest)) between 2 and 100),
  experience text not null default '' check (char_length(experience) <= 100),
  preferred_contact text not null default 'Phone'
    check (preferred_contact in ('Phone', 'SMS', 'Email', 'Messaging app')),
  message text not null default '' check (char_length(message) <= 600),
  consent boolean not null check (consent is true),
  created_at timestamptz not null default now()
);

create table public.cafe_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  contact text not null check (char_length(btrim(contact)) between 2 and 80),
  email text check (email is null or char_length(email) <= 120),
  enquiry_type text not null check (char_length(btrim(enquiry_type)) between 2 and 100),
  desired_date date,
  desired_time time,
  party_size smallint check (party_size is null or party_size between 1 and 30),
  details text not null default '' check (char_length(details) <= 700),
  consent boolean not null check (consent is true),
  created_at timestamptz not null default now()
);

alter table public.school_admissions_enquiries enable row level security;
alter table public.gym_enquiries enable row level security;
alter table public.cafe_enquiries enable row level security;

revoke all on table public.school_admissions_enquiries from anon, authenticated;
revoke all on table public.gym_enquiries from anon, authenticated;
revoke all on table public.cafe_enquiries from anon, authenticated;

grant usage on schema public to anon;
grant insert (parent_name, student_name, phone, class_interest, preferred_contact, message, consent)
  on table public.school_admissions_enquiries to anon;
grant insert (name, phone, email, interest, experience, preferred_contact, message, consent)
  on table public.gym_enquiries to anon;
grant insert (name, contact, email, enquiry_type, desired_date, desired_time, party_size, details, consent)
  on table public.cafe_enquiries to anon;

create policy "public can submit school admissions enquiries"
  on public.school_admissions_enquiries
  for insert to anon
  with check (
    consent is true
    and char_length(btrim(parent_name)) between 2 and 100
    and char_length(btrim(phone)) between 5 and 40
    and char_length(btrim(class_interest)) between 2 and 80
  );

create policy "public can submit gym enquiries"
  on public.gym_enquiries
  for insert to anon
  with check (
    consent is true
    and char_length(btrim(name)) between 2 and 100
    and char_length(btrim(phone)) between 5 and 40
    and char_length(btrim(interest)) between 2 and 100
  );

create policy "public can submit cafe enquiries"
  on public.cafe_enquiries
  for insert to anon
  with check (
    consent is true
    and char_length(btrim(name)) between 2 and 100
    and char_length(btrim(contact)) between 2 and 80
    and char_length(btrim(enquiry_type)) between 2 and 100
  );
