-- ÜniAlo Supabase PostgreSQL Şeması — sıfırdan kurulum
-- Rol Hiyerarşisi: founder (Kurucu) > admin (Admin) > moderator (Yönetici) > publisher (Yayınlayıcı) > student (Öğrenci)
--
-- Bu dosya schema + migration_v2 + migration_v3_admin + migration_v4_security + migration_v5_application_rpc
-- + migration_v6_listing_details son durumudur.
-- Yeni kurulumda sadece bu dosya (+ seed.sql) çalıştırılır. Mevcut veritabanı için
-- migration_v4_security.sql, migration_v5_application_rpc.sql ve migration_v6_listing_details.sql çalıştırın; düzeltmelerin listesi o dosyaların başındadır.
-- Not: listings.contact_phone bilinçli olarak herkese açıktır (ürün kararı: ilan iletişimi).

create extension if not exists "pgcrypto";

begin;

-- 1. Pilot Şehirler
create table if not exists public.cities (
  slug text primary key,
  name text not null,
  plate_code text not null,
  tagline text not null default '',
  universities text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Kullanıcı Profilleri
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student'
    check (role in ('founder', 'admin', 'moderator', 'publisher', 'student')),
  city_slug text,
  university text,
  created_at timestamptz not null default now(),
  username text unique,
  bio text not null default '',
  constraint profiles_full_name_length check (char_length(full_name) <= 100),
  constraint profiles_bio_length check (char_length(bio) <= 500),
  constraint profiles_university_length check (char_length(university) <= 200)
);

-- 3. İlanlar (Kiralık Ev/Oda, Yurt, Part-Time İş)
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  title text not null,
  category text not null check (category in ('ev-oda', 'yurt', 'part-time')),
  sub_category text not null,
  city_slug text not null references public.cities(slug),
  district text not null,
  university text not null,
  distance_to_campus text not null default '',
  price integer not null check (price >= 0),
  price_unit text not null default 'ay' check (price_unit in ('ay', 'saat', 'gun')),
  summary text not null,
  description text not null,
  features text[] not null default '{}',
  contact_name text not null,
  contact_phone text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'archived')),
  created_at timestamptz not null default now(),
  constraint listings_title_length check (char_length(title) between 1 and 150),
  constraint listings_summary_length check (char_length(summary) <= 500),
  constraint listings_description_length check (char_length(description) <= 5000),
  constraint listings_features_count check (cardinality(features) <= 20),
  constraint listings_contact_length
    check (char_length(contact_phone) <= 30 and char_length(contact_name) <= 100),
  constraint listings_text_length
    check (char_length(sub_category) <= 100 and char_length(district) <= 100
           and char_length(university) <= 200 and char_length(distance_to_campus) <= 100)
);

-- 4. Favoriler
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- 5. Yorumlar ve Puanlama (kullanıcı başına ilan başına tek yorum)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  constraint reviews_comment_length check (char_length(btrim(comment)) between 1 and 1000)
);
create unique index if not exists reviews_user_listing_key on public.reviews (user_id, listing_id);

-- 6. Yayınlayıcı Başvuruları (kullanıcı başına tek bekleyen başvuru)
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
  created_at timestamptz not null default now(),
  constraint publisher_applications_text_length
    check (char_length(btrim(organization_name)) between 2 and 150
           and char_length(btrim(phone)) between 7 and 30
           and char_length(note) <= 2000)
);
create unique index if not exists publisher_applications_one_pending_per_user
  on public.publisher_applications (user_id) where status = 'pending';
create index if not exists publisher_applications_user_id_idx on public.publisher_applications (user_id);

-- 7. İlan Şikayetleri (kullanıcı başına ilan başına tek açık şikayet)
create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  constraint listing_reports_reason_length check (char_length(btrim(reason)) between 3 and 1000)
);
create unique index if not exists listing_reports_one_open_per_user
  on public.listing_reports (user_id, listing_id) where status = 'open';
create index if not exists listing_reports_listing_id_idx on public.listing_reports (listing_id);

-- RLS Aktifleştirme
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.publisher_applications enable row level security;
alter table public.listing_reports enable row level security;

drop policy if exists "cities_public_read" on public.cities;
create policy "cities_public_read" on public.cities
  for select using (true);

-- ---------------------------------------------------------------- yardımcı fonksiyonlar
create or replace function public.is_staff(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('founder', 'admin', 'moderator')
  );
$$;

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('founder', 'admin')
  );
$$;

create or replace function public.can_publish(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('founder', 'admin', 'moderator', 'publisher')
  );
$$;

revoke execute on function public.is_staff(uuid), public.is_admin(uuid), public.can_publish(uuid)
  from public, anon;
grant execute on function public.is_staff(uuid), public.is_admin(uuid), public.can_publish(uuid)
  to authenticated, service_role;

-- ---------------------------------------------------------------- kayıt trigger'ı
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  base_username text;
  safe_city text;
  safe_name text;
begin
  base_username := left(regexp_replace(
    lower(coalesce(new.raw_user_meta_data->>'username', split_part(coalesce(new.email, ''), '@', 1))),
    '[^a-z0-9_.]', '', 'g'
  ), 30);
  if length(base_username) < 3 then
    base_username := 'uye_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;

  select c.slug into safe_city from public.cities c where c.slug = new.raw_user_meta_data->>'city_slug';
  safe_name := left(coalesce(new.raw_user_meta_data->>'full_name', ''), 100);

  begin
    insert into public.profiles (id, full_name, email, username, role, city_slug)
    values (new.id, safe_name, coalesce(new.email, ''), base_username, 'student', safe_city)
    on conflict (id) do nothing;
  exception when unique_violation then
    begin
      insert into public.profiles (id, full_name, email, username, role, city_slug)
      values (new.id, safe_name, coalesce(new.email, ''),
              left(base_username, 21) || '_' || substr(replace(new.id::text, '-', ''), 1, 8),
              'student', safe_city)
      on conflict (id) do nothing;
    exception when unique_violation then
      -- son çare: kayıt düşmesin, kullanıcı profilden username seçer
      insert into public.profiles (id, full_name, email, username, role, city_slug)
      values (new.id, safe_name, coalesce(new.email, ''), null, 'student', safe_city)
      on conflict (id) do nothing;
    end;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------- profiles koruması
create or replace function public.profiles_guard_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
  caller_role text;
begin
  if caller is null then
    return new; -- service role / SQL editor
  end if;

  -- v5: decide_publisher_application içinden, sadece hedef satırda student -> publisher
  if current_setting('unirehber.promote_applicant', true) = old.id::text
     and old.role = 'student' and new.role = 'publisher'
     and (to_jsonb(new) - 'role') = (to_jsonb(old) - 'role') then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.email is distinct from old.email
     or new.created_at is distinct from old.created_at then
    raise exception 'id, email ve created_at değiştirilemez' using errcode = '42501';
  end if;

  if new.username is distinct from old.username
     and (new.username is null or new.username !~ '^[a-z0-9_.]{3,30}$') then
    raise exception 'Geçersiz kullanıcı adı (3-30 karakter: a-z 0-9 _ .)' using errcode = '23514';
  end if;

  if caller = old.id then
    if new.role is distinct from old.role then
      raise exception 'Kendi rolünü değiştiremezsin' using errcode = '42501';
    end if;
    return new;
  end if;

  select p.role into caller_role from public.profiles p where p.id = caller;
  if caller_role = 'founder' then
    return new;
  end if;
  if caller_role = 'admin' and old.role not in ('founder', 'admin') and new.role <> 'founder' then
    return new;
  end if;
  raise exception 'Bu profili güncelleme yetkin yok' using errcode = '42501';
end;
$$;

drop trigger if exists profiles_guard_update on public.profiles;
create trigger profiles_guard_update
  before update on public.profiles
  for each row execute procedure public.profiles_guard_update();

-- ---------------------------------------------------------------- listings koruması
create or replace function public.listings_guard_update()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null or public.is_staff(caller) then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.owner_id is distinct from old.owner_id
     or new.created_at is distinct from old.created_at then
    raise exception 'İlan sahibi ve kimliği değiştirilemez' using errcode = '42501';
  end if;

  if new.status is distinct from old.status and new.status <> 'archived' then
    raise exception 'İlan durumu sadece arşivlenebilir' using errcode = '42501';
  end if;

  if new.status <> 'archived'
     and (to_jsonb(new) - 'status') is distinct from (to_jsonb(old) - 'status')
     and not public.can_publish(caller) then
    new.status := 'pending'; -- içerik değişti: tekrar moderasyona
  end if;
  return new;
end;
$$;

drop trigger if exists listings_guard_update on public.listings;
create trigger listings_guard_update
  before update on public.listings
  for each row execute procedure public.listings_guard_update();

revoke execute on function public.handle_new_user(), public.profiles_guard_update(),
  public.listings_guard_update() from public, anon, authenticated;

-- ---------------------------------------------------------------- başvuru kararı (atomik RPC)
create or replace function public.decide_publisher_application(p_id uuid, p_approve boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  app_user uuid;
  user_role text;
begin
  if p_id is null or p_approve is null then
    raise exception 'Geçersiz parametre' using errcode = '22004';
  end if;
  if not public.is_staff((select auth.uid())) then
    raise exception 'Bu işlem için yetkin yok' using errcode = '42501';
  end if;

  select a.user_id into app_user
  from public.publisher_applications a
  where a.id = p_id and a.status = 'pending'
  for update;
  if not found then
    raise exception 'Başvuru bulunamadı veya zaten sonuçlandırılmış' using errcode = 'P0002';
  end if;

  update public.publisher_applications
  set status = case when p_approve then 'approved' else 'rejected' end
  where id = p_id;

  select p.role into user_role from public.profiles p where p.id = app_user for update;

  if p_approve and user_role = 'student' then
    perform set_config('unirehber.promote_applicant', app_user::text, true);
    update public.profiles set role = 'publisher' where id = app_user;
    perform set_config('unirehber.promote_applicant', '', true);
    user_role := 'publisher';
  end if;

  return user_role; -- başvuru sahibinin güncel rolü
end;
$$;

revoke execute on function public.decide_publisher_application(uuid, boolean) from public, anon;
grant execute on function public.decide_publisher_application(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------- indeksler
create index if not exists listings_status_created_at_idx on public.listings (status, created_at desc);
create index if not exists listings_approved_city_category_idx
  on public.listings (city_slug, category) where status = 'approved';
create index if not exists listings_owner_id_idx on public.listings (owner_id);
create index if not exists reviews_listing_id_created_at_idx on public.reviews (listing_id, created_at desc);
create index if not exists favorites_listing_id_idx on public.favorites (listing_id);

-- ---------------------------------------------------------------- politikalar
-- cities
drop policy if exists "cities_staff_insert" on public.cities;
create policy "cities_staff_insert" on public.cities
  for insert to authenticated
  with check ((select public.is_admin((select auth.uid()))));

drop policy if exists "cities_staff_update" on public.cities;
create policy "cities_staff_update" on public.cities
  for update to authenticated
  using ((select public.is_admin((select auth.uid()))))
  with check ((select public.is_admin((select auth.uid()))));

-- profiles
drop policy if exists "profiles_read_own_or_staff" on public.profiles;
create policy "profiles_read_own_or_staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "profiles_staff_update_role" on public.profiles;
drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles
  for update to authenticated
  using ((select public.is_admin((select auth.uid()))))
  with check ((select public.is_admin((select auth.uid()))));

-- listings
drop policy if exists "listings_read_approved_or_owner_or_staff" on public.listings;
drop policy if exists "listings_public_read_approved" on public.listings;
create policy "listings_public_read_approved" on public.listings
  for select to anon, authenticated
  using (status = 'approved');

drop policy if exists "listings_read_own_or_staff" on public.listings;
create policy "listings_read_own_or_staff" on public.listings
  for select to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

drop policy if exists "listings_insert_authenticated" on public.listings;
create policy "listings_insert_authenticated" on public.listings
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and (status = 'pending' or (status = 'approved' and (select public.can_publish((select auth.uid())))))
  );

drop policy if exists "listings_update_owner_or_staff" on public.listings;
create policy "listings_update_owner_or_staff" on public.listings
  for update to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))))
  with check (owner_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

drop policy if exists "listings_delete_owner_or_staff" on public.listings;
create policy "listings_delete_owner_or_staff" on public.listings
  for delete to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

-- favorites
drop policy if exists "favorites_manage_own" on public.favorites;
create policy "favorites_manage_own" on public.favorites
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- reviews
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated
  using (true);

drop policy if exists "reviews_insert_authenticated" on public.reviews;
create policy "reviews_insert_authenticated" on public.reviews
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.listings l where l.id = listing_id and l.status = 'approved')
  );

drop policy if exists "reviews_delete_owner_or_staff" on public.reviews;
create policy "reviews_delete_owner_or_staff" on public.reviews
  for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

-- publisher_applications
drop policy if exists "applications_read_own_or_staff" on public.publisher_applications;
create policy "applications_read_own_or_staff" on public.publisher_applications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff((select auth.uid()))));

drop policy if exists "applications_insert_own" on public.publisher_applications;
create policy "applications_insert_own" on public.publisher_applications
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');

drop policy if exists "applications_update_staff" on public.publisher_applications;
-- v6: UPDATE politikası ve izni yok; onay/red yalnız decide_publisher_application ile.

drop policy if exists "applications_staff_delete" on public.publisher_applications;
create policy "applications_staff_delete" on public.publisher_applications
  for delete to authenticated
  using ((select public.is_staff((select auth.uid()))));

-- listing_reports
drop policy if exists "reports_insert_authenticated" on public.listing_reports;
create policy "reports_insert_authenticated" on public.listing_reports
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'open');

drop policy if exists "reports_read_staff" on public.listing_reports;
create policy "reports_read_staff" on public.listing_reports
  for select to authenticated
  using ((select public.is_staff((select auth.uid()))));

drop policy if exists "reports_update_staff" on public.listing_reports;
create policy "reports_update_staff" on public.listing_reports
  for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));

drop policy if exists "reports_staff_delete" on public.listing_reports;
create policy "reports_staff_delete" on public.listing_reports
  for delete to authenticated
  using ((select public.is_staff((select auth.uid()))));

-- ================================================================ v6 (migration_v6_listing_details.sql)
-- ---------------------------------------------------------------- 2. ilan ayrıntıları
alter table public.listings
  add column if not exists bills_included boolean,
  add column if not exists furnished boolean,
  add column if not exists travel_minutes smallint,
  add column if not exists travel_mode text,
  add column if not exists roommate_preference text,
  add column if not exists owner_edu_verified boolean not null default false;

alter table public.listings drop constraint if exists listings_travel_check;
alter table public.listings add constraint listings_travel_check check (
  -- Both set or both empty; written so a NULL never slips through as "unknown".
  (travel_minutes is null) = (travel_mode is null)
  and (travel_minutes is null or (travel_minutes between 1 and 180 and travel_mode in ('yurume', 'otobus')))
);

alter table public.listings drop constraint if exists listings_roommate_preference_check;
alter table public.listings add constraint listings_roommate_preference_check check (
  roommate_preference is null or roommate_preference in ('kadin', 'erkek', 'farketmez')
);

-- ---------------------------------------------------------------- 3. .edu.tr doğrulaması
alter table public.profiles add column if not exists edu_verified boolean not null default false;

-- Saf kural: onaylı, tek @ içeren ve alan adı edu.tr ya da *.edu.tr olan adres.
create or replace function public.is_edu_email(p_email text, p_confirmed_at timestamptz)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_confirmed_at is not null
     and coalesce(lower(btrim(p_email)) ~ '^[^\s@]+@([a-z0-9-]+\.)*edu\.tr$', false);
$$;

-- profiles.edu_verified yalnız bu bayrak açıkken (sync fonksiyonları) değişebilir.
create or replace function public.profiles_guard_edu()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if coalesce(current_setting('unialo.edu_sync', true), '') = 'on' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.edu_verified := false;
  elsif new.edu_verified is distinct from old.edu_verified then
    raise exception 'edu_verified elle değiştirilemez' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_edu on public.profiles;
create trigger profiles_guard_edu
  before insert or update on public.profiles
  for each row execute procedure public.profiles_guard_edu();

-- auth.users değişince (kayıt, e-posta onayı, e-posta değişimi) profili yeniden hesaplar.
create or replace function public.sync_edu_verified()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform set_config('unialo.edu_sync', 'on', true);
  update public.profiles
  set edu_verified = public.is_edu_email(new.email, new.email_confirmed_at)
  where id = new.id
    and edu_verified is distinct from public.is_edu_email(new.email, new.email_confirmed_at);
  perform set_config('unialo.edu_sync', '', true);
  return new;
end;
$$;

-- İsim sırası önemli: on_auth_user_created (profili oluşturur) bundan önce çalışır.
drop trigger if exists on_auth_user_edu_sync on auth.users;
create trigger on_auth_user_edu_sync
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute procedure public.sync_edu_verified();

-- listings.owner_edu_verified her yazımda sahibinin profilinden hesaplanır; istemci değeri yok sayılır.
create or replace function public.listings_set_owner_edu()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_verified boolean;
begin
  if tg_op = 'UPDATE' and new.owner_id is not distinct from old.owner_id then
    -- Kilit yok: ilan satırı zaten kilitli; profili beklemek profiles_propagate_edu ile kilitlenirdi.
    -- Profil aynı anda değişiyorsa propagate bu satırı commit sonrası yeniden günceller.
    select p.edu_verified into v_verified from public.profiles p where p.id = new.owner_id;
  else
    -- Yeni ilan/sahip: propagate bu satırı henüz göremez, eşzamanlı profil değişimi beklenir.
    select p.edu_verified into v_verified from public.profiles p where p.id = new.owner_id for share;
  end if;
  new.owner_edu_verified := coalesce(v_verified, false);
  return new;
end;
$$;

-- İsim sırası: listings_guard_update'ten sonra çalışır, son sözü bu söyler.
drop trigger if exists listings_set_owner_edu on public.listings;
create trigger listings_set_owner_edu
  before insert or update on public.listings
  for each row execute procedure public.listings_set_owner_edu();

-- Profil işareti değişince sahibin ilanları güncellenir.
create or replace function public.profiles_propagate_edu()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.listings set owner_edu_verified = new.edu_verified
  where owner_id = new.id and owner_edu_verified is distinct from new.edu_verified;
  return null;
end;
$$;

drop trigger if exists profiles_propagate_edu on public.profiles;
create trigger profiles_propagate_edu
  after update of edu_verified on public.profiles
  for each row execute procedure public.profiles_propagate_edu();

revoke execute on function public.profiles_guard_edu(), public.sync_edu_verified(),
  public.listings_set_owner_edu(), public.profiles_propagate_edu() from public, anon, authenticated;

-- Mevcut kullanıcılar ve ilanlar için bir kerelik hesaplama.
select set_config('unialo.edu_sync', 'on', true);
update public.profiles p
set edu_verified = public.is_edu_email(u.email, u.email_confirmed_at)
from auth.users u
where u.id = p.id
  and p.edu_verified is distinct from public.is_edu_email(u.email, u.email_confirmed_at);
select set_config('unialo.edu_sync', '', true);

update public.listings l
set owner_edu_verified = coalesce(p.edu_verified, false)
from public.profiles p
where p.id = l.owner_id and l.owner_edu_verified is distinct from coalesce(p.edu_verified, false);

-- ---------------------------------------------------------------- 4. iletişim mesajları
-- İstemcideki String.trim() ile aynı boşluk kümesi (btrim tek başına yalnız ASCII boşluğu siler).
create or replace function public.trim_whitespace(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(p_text, E' \t\n\u000b\f\r\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff');
$$;
-- CHECK'ler yazan rolle çalışır: ekip durum güncellerken de bu izne ihtiyaç duyar.
grant execute on function public.trim_whitespace(text) to authenticated, service_role;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  email text not null,
  topic text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  constraint contact_messages_email_format
    check (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  constraint contact_messages_topic check (topic in ('soru', 'ev-sahibi', 'kvkk', 'hata')),
  constraint contact_messages_status check (status in ('new', 'done'))
);
-- Tablo zaten varsa eski tanım kalmasın diye her çalıştırmada yeniden kurulur.
alter table public.contact_messages
  drop constraint if exists contact_messages_name_length,
  drop constraint if exists contact_messages_message_length,
  add constraint contact_messages_name_length
    check (char_length(public.trim_whitespace(name)) between 2 and 100),
  add constraint contact_messages_message_length
    check (char_length(public.trim_whitespace(message)) between 10 and 2000);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_email_created_at_idx
  on public.contact_messages (lower(email), created_at desc);
drop index if exists public.contact_messages_user_id_idx;
create index if not exists contact_messages_user_id_created_at_idx
  on public.contact_messages (user_id, created_at desc);

alter table public.contact_messages enable row level security;

-- Doğrudan yazma yok: tek giriş noktası aşağıdaki RPC. Ekip yalnızca durumu değiştirebilir;
-- mesajın kendisi (KVKK kaydı) değiştirilemez. İzinler "tablo izinleri" bölümünde.

drop policy if exists "contact_messages_staff_read" on public.contact_messages;
create policy "contact_messages_staff_read" on public.contact_messages
  for select to authenticated
  using ((select public.is_staff((select auth.uid()))));

drop policy if exists "contact_messages_staff_update" on public.contact_messages;
create policy "contact_messages_staff_update" on public.contact_messages
  for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));

drop policy if exists "contact_messages_staff_delete" on public.contact_messages;
create policy "contact_messages_staff_delete" on public.contact_messages
  for delete to authenticated
  using ((select public.is_staff((select auth.uid()))));

create or replace function public.submit_contact_message(
  p_name text, p_email text, p_topic text, p_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(public.trim_whitespace(coalesce(p_email, '')));
  v_uid uuid := (select auth.uid());
  v_id uuid;
begin
  -- Sınır kontrolleri yarışmasın diye mesaj yazımları sıraya girer (düşük hacimli tablo).
  perform pg_advisory_xact_lock(hashtext('public.contact_messages'));

  if v_uid is not null then
    -- Giriş yapmış kullanıcı: hesap başına sınır; anonim sel bu kullanıcıları engelleyemez.
    if (select count(*) from public.contact_messages
        where user_id = v_uid and created_at > now() - interval '1 hour') >= 5 then
      raise exception 'Son bir saatte çok mesaj gönderdin, biraz sonra tekrar dene' using errcode = 'P0001';
    end if;
  else
    -- Anonim: e-posta doğrulanmadığı için adres başına ve anonim mesajların toplamına sınır.
    -- shortcut: IP sınırı ve bot kontrolü yok; spam artarsa formu IP limitli bir sunucu rotasına taşı.
    if (select count(*) from public.contact_messages
        where user_id is null and created_at > now() - interval '10 minutes') >= 30 then
      raise exception 'Şu an çok fazla mesaj geliyor. Giriş yaparak gönderebilir ya da biraz sonra tekrar deneyebilirsin' using errcode = 'P0001';
    end if;
    if (select count(*) from public.contact_messages
        where lower(email) = v_email and user_id is null and created_at > now() - interval '1 hour') >= 3 then
      raise exception 'Bu adresten son bir saatte çok mesaj geldi' using errcode = 'P0001';
    end if;
  end if;

  insert into public.contact_messages (user_id, name, email, topic, message)
  values (v_uid, public.trim_whitespace(coalesce(p_name, '')), v_email, p_topic,
    public.trim_whitespace(coalesce(p_message, '')))
  returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.submit_contact_message(text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- 6. tablo izinleri
-- Supabase yeni tablolarda API rollerine artık otomatik izin vermiyor: izinler burada açıkça yazılır.
-- Her tablo önce sıfırlanır (kolon izinleri dahil), sonra yalnız RLS politikası ve istemci çağrısı olanlar verilir.
revoke all on public.cities, public.profiles, public.listings, public.favorites, public.reviews,
  public.publisher_applications, public.listing_reports, public.contact_messages
  from anon, authenticated;
grant select on public.cities, public.listings, public.reviews to anon;
grant select, insert, update on public.cities to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.listings to authenticated;
grant select, insert, delete on public.favorites, public.reviews, public.publisher_applications to authenticated;
grant select, insert, delete, update (status) on public.listing_reports to authenticated;
grant select, delete, update (status) on public.contact_messages to authenticated;

commit;
