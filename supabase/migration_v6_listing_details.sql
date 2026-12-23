-- ÜniAlo migration v6: ilan ayrıntıları, Kırşehir, .edu.tr doğrulaması, iletişim mesajları.
--
-- SIRA: önce migration_v4_security.sql, sonra migration_v5_application_rpc.sql, en son bu dosya.
-- Yeni kurulumda schema.sql bu dosyanın son halini zaten içerir; ayrıca çalıştırmaya gerek yoktur.
-- Dosya tekrar çalıştırılabilir (idempotent).
-- v4 profiles/listings üzerinde doğrulanmamış (NOT VALID) CHECK bıraktıysa bu dosya hiçbir şey
-- uygulamadan durur ve kısıtları listeler.
--
-- 1. cities: Kırşehir eklenir (listings/publisher_applications city_slug FK'si için).
-- 2. listings: bills_included, furnished, travel_minutes, travel_mode, roommate_preference
--    (hepsi boş bırakılabilir, CHECK ile sınırlı) ve owner_edu_verified (yalnız sunucu yazar).
-- 3. profiles.edu_verified: auth.users'taki ONAYLI e-posta .edu.tr ile bitiyorsa true.
--    Hiçbir istemci (öğrenci, yayıncı, admin) bu alanı elle değiştiremez; tetikleyiciler hesaplar.
--    ÖNEMLİ: Supabase Auth > "Confirm email" (ve "Secure email change") açık olmalıdır. Kapalıysa
--    e-posta kayıt/değişim anında onaylı sayılır ve bu işaret sahiplik kanıtı olmaz. Ekip
--    auth.admin.updateUserById ile e-posta değiştirirse eski onay tarihi kalır; bunu yapmayın.
-- 4. contact_messages: iletişim formu. Doğrudan INSERT yok; yalnız submit_contact_message RPC'si
--    (uzunluk kontrolü; giriş yapanlara hesap başına saatte 5, anonimlere e-posta başına saatte 3
--    ve tüm anonim mesajlara 10 dakikada 30 sınırı).
--    Okuma/güncelleme/silme yalnız ekip (is_staff).
-- 5. publisher_applications: doğrudan UPDATE kapatılır; onay/red yalnız decide_publisher_application ile.
-- 6. anon/authenticated tablo izinleri açıkça verilir (Supabase artık otomatik vermiyor).

begin;

-- ---------------------------------------------------------------- 0. ön koşul
do $$
declare
  v_unvalidated text;
begin
  if to_regprocedure('public.is_staff(uuid)') is null
     or to_regprocedure('public.decide_publisher_application(uuid, boolean)') is null then
    raise exception 'Önce migration_v4_security.sql ve migration_v5_application_rpc.sql çalıştırılmalı';
  end if;

  -- Kısıtı ihlal eden satır hiç güncellenemez: aşağıdaki hesaplama ve sonraki e-posta onayları düşerdi.
  select string_agg(format('alter table %s validate constraint %I;', t.tbl, c.conname), ' ' order by t.tbl, c.conname)
  into v_unvalidated
  from (values ('public.profiles'), ('public.listings')) as t(tbl)
  join pg_constraint c on c.conrelid = t.tbl::regclass
  where c.contype = 'c' and not c.convalidated;
  if v_unvalidated is not null then
    raise exception 'v6 uygulanmadı: doğrulanmamış CHECK kısıtları var. Önce bu kısıtlara uymayan eski satırları düzeltin, sonra şunları çalıştırın: % Ardından bu dosyayı yeniden çalıştırın.', v_unvalidated;
  end if;
end;
$$;

-- ---------------------------------------------------------------- 1. Kırşehir
insert into public.cities (slug, name, plate_code, tagline, universities)
values (
  'kirsehir', 'Kırşehir', '40', 'Merkez ve Bağbaşı çevresinde öğrenci evi ve oda',
  array['Kırşehir Ahi Evran Üniversitesi']
)
on conflict (slug) do nothing;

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

-- ---------------------------------------------------------------- 5. başvuru kararı yalnız RPC ile
-- Doğrudan status güncellemesi rol yükseltmesini atlayıp başvuruyu "onaylı" bırakabiliyordu.
-- UPDATE izni de verilmez (aşağıda): v4 tekrar çalışıp politikayı geri getirse de UPDATE kapalı kalır.
drop policy if exists "applications_update_staff" on public.publisher_applications;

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
