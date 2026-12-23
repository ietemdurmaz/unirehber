-- ÜniAlo migration v6 kontrolleri (pgTAP gerekmez). rls_checks.sql ile aynı düzen:
-- tek transaction, sonda ROLLBACK; ilk başarısız kontrol "FAIL ..." hatasıyla durur.

begin;

create function pg_temp.expect_fail(stmt text, label text) returns void
language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    raise notice 'OK   % (% %)', label, sqlstate, sqlerrm;
    return;
  end;
  raise exception 'FAIL % : hata bekleniyordu', label;
end;
$$;

create function pg_temp.expect_true(cond boolean, label text) returns void
language plpgsql as $$
begin
  if cond is not true then
    raise exception 'FAIL %', label;
  end if;
  raise notice 'OK   %', label;
end;
$$;

grant execute on function pg_temp.expect_fail(text, text), pg_temp.expect_true(boolean, text)
  to anon, authenticated;

-- ---------------------------------------------------------------- hazırlık (postgres olarak)
-- Sayım ve sınır kontrolleri mevcut mesajlardan etkilenmesin; sondaki ROLLBACK geri getirir.
delete from public.contact_messages;

insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000006a1', 'ogr@uni.edu.tr',       now(), '{"username":"v6_edu"}'),
  ('00000000-0000-0000-0000-0000000006a2', 'ogr2@ogr.uni.edu.tr',  null,  '{"username":"v6_unconfirmed"}'),
  ('00000000-0000-0000-0000-0000000006a3', 'kisi@gmail.com',       now(), '{"username":"v6_gmail"}'),
  ('00000000-0000-0000-0000-0000000006a4', 'x@notedu.tr',          now(), '{"username":"v6_fake"}'),
  ('00000000-0000-0000-0000-0000000006a5', 'mod6@test.local',      now(), '{"username":"v6_mod"}');
update public.profiles set role = 'publisher'
  where id in ('00000000-0000-0000-0000-0000000006a1', '00000000-0000-0000-0000-0000000006a3');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-0000000006a5';

select pg_temp.expect_true(exists (select 1 from public.cities where slug = 'kirsehir'), 'Kırşehir şehri var');
select pg_temp.expect_true(
  (select edu_verified from public.profiles where id = '00000000-0000-0000-0000-0000000006a1'),
  'onaylı .edu.tr adresi doğrulandı');
select pg_temp.expect_true(
  not (select edu_verified from public.profiles where id = '00000000-0000-0000-0000-0000000006a2'),
  'onaylanmamış .edu.tr adresi doğrulanmadı');
select pg_temp.expect_true(
  not (select edu_verified from public.profiles where id = '00000000-0000-0000-0000-0000000006a4'),
  'notedu.tr gibi benzer alan adı doğrulanmadı');

update auth.users set email_confirmed_at = now() where id = '00000000-0000-0000-0000-0000000006a2';
select pg_temp.expect_true(
  (select edu_verified from public.profiles where id = '00000000-0000-0000-0000-0000000006a2'),
  'e-posta onaylanınca işaret açıldı');

-- v6 ön koşulu: doğrulanmamış CHECK kalmışsa e-posta onayı bu satırlarda düşer.
select pg_temp.expect_true(
  not exists (select 1 from pg_constraint
    where conrelid in ('public.profiles'::regclass, 'public.listings'::regclass)
      and contype = 'c' and not convalidated),
  'profiles ve listings üzerinde doğrulanmamış CHECK yok');

select pg_temp.expect_true(
  public.is_edu_email(e, now()) = expected, format('is_edu_email(%L) = %s', e, expected))
from (values
  ('a@edu.tr', true), ('A@Ogr.Uni.EDU.TR', true),
  ('a@x.edu.tr@evil.com', false), ('a@evil.com@x.edu.tr', false), ('a@@x.edu.tr', false),
  ('@x.edu.tr', false), ('x.edu.tr', false), ('a@x.edu.tr.evil.com', false),
  (E'a@x.edu.tr\n@evil.com', false), ('', false)
) as t(e, expected);
select pg_temp.expect_true(not public.is_edu_email(null, now()), 'boş e-posta doğrulanmadı');

-- ---------------------------------------------------------------- istemci yazamaz
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a3","role":"authenticated"}', true);

select pg_temp.expect_fail(
  $q$update public.profiles set edu_verified = true where id = '00000000-0000-0000-0000-0000000006a3'$q$,
  'kullanıcı kendi edu_verified alanını açamaz');

insert into public.listings (id, owner_id, title, category, sub_category, city_slug, district, university,
  price, summary, description, contact_name, contact_phone, status, owner_edu_verified,
  bills_included, furnished, travel_minutes, travel_mode, roommate_preference)
values ('60000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000006a3', 'Gmail ilanı',
  'ev-oda', 'Daire', 'kirsehir', 'Bağbaşı', 'Kırşehir Ahi Evran Üniversitesi', 9000, 'ö', 'a', 'Ad',
  '05550000000', 'approved', true, true, false, 10, 'yurume', null);
select pg_temp.expect_true(
  not (select owner_edu_verified from public.listings where id = '60000000-0000-0000-0000-000000000001'),
  'ilan eklerken owner_edu_verified=true gönderimi yok sayıldı');

update public.listings set owner_edu_verified = true where id = '60000000-0000-0000-0000-000000000001';
select pg_temp.expect_true(
  not (select owner_edu_verified from public.listings where id = '60000000-0000-0000-0000-000000000001'),
  'güncellemede owner_edu_verified=true yok sayıldı');

select pg_temp.expect_fail(
  $q$update public.listings set travel_minutes = 10, travel_mode = null where id = '60000000-0000-0000-0000-000000000001'$q$,
  'ulaşım süresi tek başına yazılamaz');
select pg_temp.expect_fail(
  $q$update public.listings set travel_minutes = 500, travel_mode = 'otobus' where id = '60000000-0000-0000-0000-000000000001'$q$,
  'ulaşım süresi 180 dakikayı geçemez');
select pg_temp.expect_fail(
  $q$update public.listings set roommate_preference = 'x' where id = '60000000-0000-0000-0000-000000000001'$q$,
  'geçersiz ev arkadaşı tercihi reddedildi');

-- .edu.tr doğrulamalı yayıncının ilanı işaretli
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a1","role":"authenticated"}', true);
insert into public.listings (id, owner_id, title, category, sub_category, city_slug, district, university,
  price, summary, description, contact_name, contact_phone, status)
values ('60000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000006a1', 'Edu ilanı',
  'ev-oda', 'Ev arkadaşı', 'kirsehir', 'Merkez', 'Kırşehir Ahi Evran Üniversitesi', 5000, 'ö', 'a', 'Ad',
  '05550000000', 'approved');
select pg_temp.expect_true(
  (select owner_edu_verified from public.listings where id = '60000000-0000-0000-0000-000000000002'),
  'doğrulamalı sahibin ilanı işaretli');

-- ---------------------------------------------------------------- iletişim mesajları
select pg_temp.expect_fail(
  $q$insert into public.contact_messages (name, email, topic, message) values ('Ad', 'a@b.co', 'soru', 'merhaba dünya!')$q$,
  'tabloya doğrudan yazılamaz');
select pg_temp.expect_true(
  public.submit_contact_message('Ayşe', 'ayse@ornek.com', 'soru', 'Merhaba, bir sorum var.') is not null,
  'giriş yapmış kullanıcı RPC ile mesaj gönderebilir');
select pg_temp.expect_true(
  (select count(*) from public.contact_messages) = 0,
  'öğrenci/yayıncı mesajları okuyamaz');

reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select pg_temp.expect_true(
  public.submit_contact_message('Ali', 'ali@ornek.com', 'kvkk', 'Verilerimin silinmesini istiyorum.') is not null,
  'anonim ziyaretçi RPC ile mesaj gönderebilir');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('A', 'ali@ornek.com', 'soru', 'kısa')$q$,
  'çok kısa ad/mesaj reddedildi');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('Ali', 'gecersiz', 'soru', 'Bu mesaj yeterince uzun.')$q$,
  'geçersiz e-posta reddedildi');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('Ali', 'ali@ornek.com', 'reklam', 'Bu mesaj yeterince uzun.')$q$,
  'geçersiz konu reddedildi');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message(E'\t\r\n\t', 'ali@ornek.com', 'soru', 'Bu mesaj yeterince uzun.')$q$,
  'yalnız sekme/satır sonundan oluşan ad reddedildi');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('Ali', 'ali@ornek.com', 'soru', repeat(E'\r\n\t', 10))$q$,
  'yalnız sekme/satır sonundan oluşan mesaj reddedildi');
select public.submit_contact_message('Ali', 'ALI@ornek.com', 'soru', 'İkinci mesajım burada.');
select public.submit_contact_message('Ali', 'ali@ornek.com', 'soru', 'Üçüncü mesajım burada.');
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('Ali', 'ali@ornek.com', 'soru', 'Dördüncü mesajım burada.')$q$,
  'aynı adresten saatte 3 mesaj sınırı');
select pg_temp.expect_fail($q$select count(*) from public.contact_messages$q$, 'anonim mesajları okuyamaz');

reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a5","role":"authenticated"}', true);
select pg_temp.expect_true((select count(*) from public.contact_messages) = 4, 'ekip mesajları okuyabilir');

reset role;
-- genel sınır: 10 dakikada 30 mesaj
select set_config('request.jwt.claims', '{"role":"anon"}', true);
insert into public.contact_messages (name, email, topic, message)
select 'Toplu', 'toplu' || g || '@ornek.com', 'soru', 'Toplu deneme mesajı.' from generate_series(1, 27) g; -- 3 anonim mesajla birlikte 30
select pg_temp.expect_fail(
  $q$select public.submit_contact_message('Yeni', 'yeni@ornek.com', 'soru', 'Sınırı aşan mesaj.')$q$,
  'sistem genelinde 10 dakikada 30 mesaj sınırı');

-- anonim sel giriş yapmış kullanıcıyı engellemez; ekip mesaj metnini değiştiremez
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a3","role":"authenticated"}', true);
select pg_temp.expect_true(
  public.submit_contact_message('Gmail', 'kisi@gmail.com', 'soru', 'Anonim sınır doluyken mesaj.') is not null,
  'anonim sınır doluyken giriş yapmış kullanıcı gönderebilir');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a5","role":"authenticated"}', true);
select pg_temp.expect_fail(
  $q$update public.contact_messages set message = 'değiştirildi' where true$q$,
  'ekip mesaj metnini değiştiremez');
update public.contact_messages set status = 'done' where true;
select pg_temp.expect_true(
  (select count(*) > 0 and bool_and(status = 'done') from public.contact_messages),
  'ekip mesaj durumunu değiştirebilir');

-- baştaki/sondaki boşluklar istemcideki trim() gibi silinir, içeridekiler kalır
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a1","role":"authenticated"}', true);
select pg_temp.expect_true(
  public.submit_contact_message(E'\tEdu Üye\r\n', E'\nTrim@ornek.com\t', 'soru', E'\r\n\u00a0İlk satır\nikinci satır\t') is not null,
  'çevresi boşluklu mesaj kabul edildi');
reset role;
select pg_temp.expect_true(
  exists (select 1 from public.contact_messages
    where email = 'trim@ornek.com' and name = 'Edu Üye' and message = E'İlk satır\nikinci satır'),
  'ad, e-posta ve mesaj kırpılarak saklandı');
-- tablo kısıtları RPC olmadan da aynı kuralı uygular
select pg_temp.expect_fail(
  $q$insert into public.contact_messages (name, email, topic, message) values (E'\t\n\r', 'a@b.co', 'soru', 'Yeterince uzun mesaj.')$q$,
  'tablo kısıtı boş görünen adı reddeder');
select pg_temp.expect_fail(
  $q$insert into public.contact_messages (name, email, topic, message) values ('Ad', 'a@b.co', 'soru', repeat(E'\n', 20))$q$,
  'tablo kısıtı boş görünen mesajı reddeder');

-- ---------------------------------------------------------------- yayıncı başvurusu yalnız RPC ile
insert into public.publisher_applications (id, user_id, applicant_type, organization_name, city_slug, phone, note) values
  ('60000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000006a2', 'isveren', 'V6 Org', 'kirsehir', '05550000000', ''),
  ('60000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000006a4', 'isveren', 'V6 Org 2', 'kirsehir', '05550000000', '');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000006a5","role":"authenticated"}', true);
select pg_temp.expect_fail(
  $q$update public.publisher_applications set status = 'approved' where id = '60000000-0000-0000-0000-0000000000a1'$q$,
  'ekip başvuru durumunu RPC dışında değiştiremez');
select pg_temp.expect_true(
  public.decide_publisher_application('60000000-0000-0000-0000-0000000000a1', true) = 'publisher',
  'RPC onayı çalışır');
select pg_temp.expect_true(
  public.decide_publisher_application('60000000-0000-0000-0000-0000000000a2', false) = 'student',
  'RPC reddi çalışır');
reset role;

-- ---------------------------------------------------------------- tablo izinleri tam olarak bunlar
-- Tablo izinleri + tablo genelinde olmayan UPDATE kolonları.
create function pg_temp.privs(r text, t text) returns text language sql as $$
  select concat_ws(' ',
    (select string_agg(p, ',' order by n)
     from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) with ordinality u(p, n)
     where has_table_privilege(r, t, p)),
    (select 'UPDATE(' || string_agg(attname, ',' order by attnum) || ')'
     from pg_attribute
     where attrelid = t::regclass and attnum > 0 and not attisdropped
       and not has_table_privilege(r, t, 'UPDATE') and has_column_privilege(r, t, attname, 'UPDATE')));
$$;
select pg_temp.expect_true(
  pg_temp.privs('anon', 'public.' || t) = a and pg_temp.privs('authenticated', 'public.' || t) = u,
  format('izinler: %s (anon: %s; authenticated: %s)', t,
    pg_temp.privs('anon', 'public.' || t), pg_temp.privs('authenticated', 'public.' || t)))
from (values
  ('cities',                 'SELECT', 'SELECT,INSERT,UPDATE'),
  ('profiles',               '',       'SELECT,UPDATE'),
  ('listings',               'SELECT', 'SELECT,INSERT,UPDATE,DELETE'),
  ('favorites',              '',       'SELECT,INSERT,DELETE'),
  ('reviews',                'SELECT', 'SELECT,INSERT,DELETE'),
  ('publisher_applications', '',       'SELECT,INSERT,DELETE'),
  ('listing_reports',        '',       'SELECT,INSERT,DELETE UPDATE(status)'),
  ('contact_messages',       '',       'SELECT,DELETE UPDATE(status)')
) as e(t, a, u);

rollback;
