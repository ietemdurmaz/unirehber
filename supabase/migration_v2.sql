-- UniRehber v2 Veritabanı Güncellemesi
-- 1) Instagram tarzı benzersiz @kullaniciadi (profiles.username)
-- 2) Yayınlayıcı Başvuruları (publisher_applications)
-- 3) İlan Şikayet / Raporlama (listing_reports)

-- 1. profiles tablosuna username ve bio eklenmesi
alter table public.profiles
  add column if not exists username text unique,
  add column if not exists bio text not null default '';

-- Mevcut kullanıcılar için boşsa varsayılan username üret
update public.profiles
set username = lower(regexp_replace(split_part(email, '@', 1), '[^a-zA-Z0-9_]', '', 'g')) || '_' || substr(id::text, 1, 4)
where username is null and email <> '';

-- Kayıt trigger'ını username'i de kaydedecek şekilde güncelle
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  raw_username text;
begin
  raw_username := lower(regexp_replace(
    coalesce(new.raw_user_meta_data->>'username', split_part(coalesce(new.email, 'user'), '@', 1)),
    '[^a-z0-9_.]',
    '',
    'g'
  ));
  if length(raw_username) < 3 then
    raw_username := 'uye_' || substr(new.id::text, 1, 6);
  end if;

  insert into public.profiles (id, full_name, email, username, role, city_slug)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    raw_username,
    'student',
    new.raw_user_meta_data->>'city_slug'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Admin / Kurucu rol güncelleme politikası
drop policy if exists "profiles_staff_update_role" on public.profiles;
create policy "profiles_staff_update_role" on public.profiles
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('founder', 'admin')
    )
  );

-- 2. Yayınlayıcı Başvuruları Tablosu
create table if not exists public.publisher_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  applicant_type text not null
    check (applicant_type in ('ev-sahibi', 'yurt-isletmesi', 'isveren', 'kampus-temsilcisi')),
  organization_name text not null,
  city_slug text not null references public.cities(slug),
  phone text not null,
  note text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.publisher_applications enable row level security;

drop policy if exists "applications_read_own_or_staff" on public.publisher_applications;
create policy "applications_read_own_or_staff" on public.publisher_applications
  for select using (user_id = auth.uid() or public.is_staff(auth.uid()));

drop policy if exists "applications_insert_own" on public.publisher_applications;
create policy "applications_insert_own" on public.publisher_applications
  for insert with check (user_id = auth.uid());

drop policy if exists "applications_update_staff" on public.publisher_applications;
create policy "applications_update_staff" on public.publisher_applications
  for update using (public.is_staff(auth.uid()));

-- 3. İlan Şikayet / Raporlama Tablosu
create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.listing_reports enable row level security;

drop policy if exists "reports_insert_authenticated" on public.listing_reports;
create policy "reports_insert_authenticated" on public.listing_reports
  for insert with check (auth.uid() = user_id);

drop policy if exists "reports_read_staff" on public.listing_reports;
create policy "reports_read_staff" on public.listing_reports
  for select using (public.is_staff(auth.uid()));

drop policy if exists "reports_update_staff" on public.listing_reports;
create policy "reports_update_staff" on public.listing_reports
  for update using (public.is_staff(auth.uid()));
