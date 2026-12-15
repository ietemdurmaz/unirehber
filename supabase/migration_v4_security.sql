-- UniRehber v4 — Güvenlik / RLS sertleştirmesi
-- Sıra: schema.sql (eski) -> migration_v2.sql -> migration_v3_admin.sql -> bu dosya.
-- Tekrar çalıştırılabilir (idempotent). Tek transaction: hata olursa hiçbir şey uygulanmaz.
--
-- Düzeltmeler:
--  1. profiles: kullanıcı kendi rolünü (founder dahil) yükseltebiliyordu. BEFORE UPDATE trigger
--     (profiles_guard_update): id/email/created_at kilitli; kimse kendi rolünü değiştiremez;
--     rol değişikliği sadece founder veya admin (admin: founder veremez, founder/admin satırına dokunamaz);
--     JWT'siz çağrılar (service role / SQL editor) serbest. username formatı ^[a-z0-9_.]{3,30}$,
--     bio <= 500, full_name <= 100, university <= 200.
--  2. profiles_staff_update_role politikası profiles içinden profiles okuyordu (RLS özyinelemesi).
--     Yerine security definer public.is_admin(uid); cities politikaları da bunu kullanır.
--  3. is_staff: search_path = '' ve tam nitelikli; yardımcı fonksiyonlarda anon/public EXECUTE kaldırıldı.
--     Bu yüzden yardımcı fonksiyon kullanan tüm politikalar `to authenticated`; anon için
--     listings okuması ayrı politikaya (status = 'approved') bölündü.
--  4. listings: sahibi status='approved' ile ekleyip/güncelleyip moderasyonu atlayabiliyordu.
--     Insert: owner_id = uid ve (status = 'pending' veya publisher+). Update trigger
--     (listings_guard_update): staff dışı sahip owner_id/id/created_at değiştiremez, status'u sadece
--     'archived' yapabilir; publisher altı içerik düzenlerse ilan tekrar 'pending' olur.
--  5. reviews: (user_id, listing_id) benzersiz (eski kopyalar silinir, en yenisi kalır),
--     yorum 1..1000 karakter, sadece onaylı ilana yorum.
--  6. listing_reports.listing_id text -> uuid + FK (on delete cascade). Hiçbir ilana denk gelmeyen
--     satırlar silinmez, public.listing_reports_legacy tablosuna taşınır (RLS açık, politikasız).
--     reason 3..1000, kullanıcı başına ilan başına tek açık şikayet (eski açık kopyalar 'resolved').
--     Insert'te status = 'open' zorunlu.
--  7. publisher_applications: kullanıcı başına tek 'pending' başvuru (eski pending kopyalar 'rejected'),
--     uzunluk limitleri, insert'te status = 'pending' zorunlu.
--  8. listings uzunluk CHECK'leri (NOT VALID eklenir, sonra VALIDATE denenir; eski satır ihlal ediyorsa
--     WARNING basılır ve kısıt NOT VALID kalır — o satırlar düzeltilmeden güncellenemez)
--     ve sık sorgular için indeksler. Politikalarda (select auth.uid()) initplan formu.
--  9. contact_phone bilinçli olarak herkese açık kalır (ürün kararı: ilan iletişimi).
-- 10. handle_new_user: city_slug cities tablosunda yoksa yok sayılır; username çakışması kaydı
--     düşürmez (sonek eklenir, yine çakışırsa username null kalır). search_path = ''.
--
-- Bilinen sınır: moderator başvuru onaylayınca profiles.role güncellemesi (admin paneli) RLS
-- nedeniyle uygulanmaz; rol değişikliği founder/admin yetkisidir (v2'den beri böyle).

begin;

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

-- ---------------------------------------------------------------- 10. kayıt trigger'ı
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

-- ---------------------------------------------------------------- 1. profiles koruması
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

alter table public.profiles drop constraint if exists profiles_full_name_length;
alter table public.profiles add constraint profiles_full_name_length
  check (char_length(full_name) <= 100) not valid;
alter table public.profiles drop constraint if exists profiles_bio_length;
alter table public.profiles add constraint profiles_bio_length
  check (char_length(bio) <= 500) not valid;
alter table public.profiles drop constraint if exists profiles_university_length;
alter table public.profiles add constraint profiles_university_length
  check (char_length(university) <= 200) not valid;

-- ---------------------------------------------------------------- 4. listings koruması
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

-- ---------------------------------------------------------------- 8. listings CHECK'leri
alter table public.listings drop constraint if exists listings_title_length;
alter table public.listings add constraint listings_title_length
  check (char_length(title) between 1 and 150) not valid;
alter table public.listings drop constraint if exists listings_summary_length;
alter table public.listings add constraint listings_summary_length
  check (char_length(summary) <= 500) not valid;
alter table public.listings drop constraint if exists listings_description_length;
alter table public.listings add constraint listings_description_length
  check (char_length(description) <= 5000) not valid;
alter table public.listings drop constraint if exists listings_features_count;
alter table public.listings add constraint listings_features_count
  check (cardinality(features) <= 20) not valid;
alter table public.listings drop constraint if exists listings_contact_length;
alter table public.listings add constraint listings_contact_length
  check (char_length(contact_phone) <= 30 and char_length(contact_name) <= 100) not valid;
alter table public.listings drop constraint if exists listings_text_length;
alter table public.listings add constraint listings_text_length
  check (char_length(sub_category) <= 100 and char_length(district) <= 100
         and char_length(university) <= 200 and char_length(distance_to_campus) <= 100) not valid;

-- ---------------------------------------------------------------- 5. reviews
delete from public.reviews r
using public.reviews newer
where newer.user_id = r.user_id
  and newer.listing_id = r.listing_id
  and (newer.created_at, newer.id) > (r.created_at, r.id);

create unique index if not exists reviews_user_listing_key on public.reviews (user_id, listing_id);

alter table public.reviews drop constraint if exists reviews_comment_length;
alter table public.reviews add constraint reviews_comment_length
  check (char_length(btrim(comment)) between 1 and 1000) not valid;

-- ---------------------------------------------------------------- 6. listing_reports
do $$
declare
  moved integer;
begin
  if (select data_type from information_schema.columns
      where table_schema = 'public' and table_name = 'listing_reports' and column_name = 'listing_id') = 'text' then
    if exists (select 1 from public.listing_reports r
               where not exists (select 1 from public.listings l where l.id::text = lower(btrim(r.listing_id)))) then
      create table if not exists public.listing_reports_legacy as
        select * from public.listing_reports with no data;
      alter table public.listing_reports_legacy enable row level security;
      revoke all on public.listing_reports_legacy from anon, authenticated;
      comment on table public.listing_reports_legacy is
        'v4: listing_id hiçbir ilana denk gelmeyen eski şikayetler (uuid FK geçişinde taşındı). Sadece service role.';

      with moved_rows as (
        delete from public.listing_reports r
        where not exists (select 1 from public.listings l where l.id::text = lower(btrim(r.listing_id)))
        returning r.*
      )
      insert into public.listing_reports_legacy select * from moved_rows;
      get diagnostics moved = row_count;
      raise notice 'listing_reports: % satır listing_reports_legacy tablosuna taşındı', moved;
    end if;

    alter table public.listing_reports
      alter column listing_id type uuid using lower(btrim(listing_id))::uuid;
  end if;
end;
$$;

alter table public.listing_reports drop constraint if exists listing_reports_listing_id_fkey;
alter table public.listing_reports add constraint listing_reports_listing_id_fkey
  foreign key (listing_id) references public.listings(id) on delete cascade;

update public.listing_reports r
set status = 'resolved'
where r.status = 'open'
  and exists (
    select 1 from public.listing_reports newer
    where newer.status = 'open'
      and newer.user_id = r.user_id
      and newer.listing_id = r.listing_id
      and (newer.created_at, newer.id) > (r.created_at, r.id)
  );

alter table public.listing_reports drop constraint if exists listing_reports_reason_length;
alter table public.listing_reports add constraint listing_reports_reason_length
  check (char_length(btrim(reason)) between 3 and 1000) not valid;

create unique index if not exists listing_reports_one_open_per_user
  on public.listing_reports (user_id, listing_id) where status = 'open';
create index if not exists listing_reports_listing_id_idx on public.listing_reports (listing_id);

-- ---------------------------------------------------------------- 7. publisher_applications
update public.publisher_applications a
set status = 'rejected'
where a.status = 'pending'
  and exists (
    select 1 from public.publisher_applications newer
    where newer.status = 'pending'
      and newer.user_id = a.user_id
      and (newer.created_at, newer.id) > (a.created_at, a.id)
  );

create unique index if not exists publisher_applications_one_pending_per_user
  on public.publisher_applications (user_id) where status = 'pending';
create index if not exists publisher_applications_user_id_idx on public.publisher_applications (user_id);

alter table public.publisher_applications drop constraint if exists publisher_applications_text_length;
alter table public.publisher_applications add constraint publisher_applications_text_length
  check (char_length(btrim(organization_name)) between 2 and 150
         and char_length(btrim(phone)) between 7 and 30
         and char_length(note) <= 2000) not valid;

-- NOT VALID CHECK'leri doğrula; eski ihlal eden satır varsa uyar (o satırlar düzeltilene kadar
-- güncellenemez: düzeltip `alter table ... validate constraint ...` çalıştırın).
do $$
declare
  c record;
begin
  for c in
    select conrelid::regclass as tbl, conname
    from pg_constraint
    where connamespace = 'public'::regnamespace and contype = 'c' and not convalidated
  loop
    begin
      execute format('alter table %s validate constraint %I', c.tbl, c.conname);
    exception when check_violation then
      raise warning 'v4: % tablosunda % kısıtını ihlal eden eski satırlar var; düzeltip VALIDATE edin', c.tbl, c.conname;
    end;
  end loop;
end;
$$;

-- ---------------------------------------------------------------- 8. indeksler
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
create policy "applications_update_staff" on public.publisher_applications
  for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));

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

commit;
