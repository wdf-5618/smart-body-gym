alter table public.school_admissions_enquiries
  add constraint school_enquiry_phone_digits_check
  check (char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15);

alter table public.gym_enquiries
  add constraint gym_enquiry_phone_digits_check
  check (char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15);

alter table public.gym_enquiries
  add constraint gym_enquiry_email_format_check
  check (email is null or email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$');

alter table public.cafe_enquiries
  add constraint cafe_enquiry_email_format_check
  check (email is null or email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$');
