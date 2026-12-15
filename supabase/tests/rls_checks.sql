-- UniRehber RLS / güvenlik kontrolleri (pgTAP gerekmez).
-- Supabase SQL Editor'de veya psql ile (postgres / süper kullanıcı olarak) çalıştırın.
-- Her şey tek transaction içinde ve sonda ROLLBACK edilir: veritabanında iz bırakmaz.
-- Başarılı kontroller NOTICE "OK ..." basar; ilk başarısız kontrol "FAIL ..." hatasıyla durur.
-- Kullanıcı değiştirme: reset role + request.jwt.claims + set local role authenticated/anon.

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

create function pg_temp.expect_rows(stmt text, expected integer, label text) returns void
language plpgsql as $$
declare
  n integer;
begin
  execute stmt;
  get diagnostics n = row_count;
  if n <> expected then
    raise exception 'FAIL % : % satır beklendi, % geldi', label, expected, n;
  end if;
  raise notice 'OK   %', label;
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

grant execute on function pg_temp.expect_fail(text, text), pg_temp.expect_rows(text, integer, text),
  pg_temp.expect_true(boolean, text) to anon, authenticated;

-- ---------------------------------------------------------------- hazırlık (postgres olarak)
insert into public.cities (slug, name, plate_code) values ('rlstest', 'RLS Test', '00')
on conflict (slug) do nothing;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000f', 'kurucu@test.local',   '{"username":"rls_founder"}'),
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local',    '{"username":"rls_admin"}'),
  ('00000000-0000-0000-0000-00000000000b', 'admin2@test.local',   '{"username":"rls_admin2"}'),
  ('00000000-0000-0000-0000-00000000000c', 'mod@test.local',      '{"username":"rls_mod"}'),
  ('00000000-0000-0000-0000-00000000000d', 'pub@test.local',      '{"username":"rls_pub"}'),
  ('00000000-0000-0000-0000-000000000001', 'ogrenci@test.local',  '{"username":"rls_student","city_slug":"rlstest","full_name":"Öğrenci"}'),
  ('00000000-0000-0000-0000-000000000002', 'ogrenci2@test.local', '{"username":"rls_student","city_slug":"olmayan-sehir"}');

-- service role / SQL editor (auth.uid() null) rol atayabilir
update public.profiles set role = 'founder'   where id = '00000000-0000-0000-0000-00000000000f';
update public.profiles set role = 'admin'     where id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b');
update public.profiles set role = 'moderator' where id = '00000000-0000-0000-0000-00000000000c';
update public.profiles set role = 'publisher' where id = '00000000-0000-0000-0000-00000000000d';

insert into public.publisher_applications (id, user_id, applicant_type, organization_name, city_slug, phone, note) values
  ('20000000-0000-0000-0000-00000000000c', '00000000-0000-0000-0000-00000000000c', 'isveren', 'Mod Org', 'rlstest', '05550000001', ''),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'isveren', 'Org 2', 'rlstest', '05550000002', '');

select pg_temp.expect_true(
  (select city_slug = 'rlstest' and username = 'rls_student' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'kayıt: geçerli city_slug ve username yazıldı');
select pg_temp.expect_true(
  (select city_slug is null and username like 'rls_student_%' from public.profiles where id = '00000000-0000-0000-0000-000000000002'),
  'kayıt: bilinmeyen city_slug yok sayıldı, çakışan username sonek aldı');

-- ---------------------------------------------------------------- öğrenci
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_fail(
  $q$update public.profiles set role = 'founder' where id = '00000000-0000-0000-0000-000000000001'$q$,
  'öğrenci kendini founder yapamaz');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'publisher' where id = '00000000-0000-0000-0000-000000000001'$q$,
  'öğrenci kendini publisher yapamaz');
select pg_temp.expect_fail(
  $q$update public.profiles set email = 'x@y.z' where id = '00000000-0000-0000-0000-000000000001'$q$,
  'öğrenci email değiştiremez');
select pg_temp.expect_fail(
  $q$update public.profiles set username = 'Büyük Harf' where id = '00000000-0000-0000-0000-000000000001'$q$,
  'geçersiz username reddedilir');
select pg_temp.expect_rows(
  $q$update public.profiles set full_name = 'Yeni Ad', username = 'rls_ogrenci', bio = 'merhaba' where id = '00000000-0000-0000-0000-000000000001'$q$,
  1, 'öğrenci ad/username/bio güncelleyebilir');
select pg_temp.expect_rows(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-00000000000f'$q$,
  0, 'öğrenci başkasının profiline dokunamaz (0 satır)');

select pg_temp.expect_fail(
  $q$insert into public.listings (owner_id, title, category, sub_category, city_slug, district, university, price, summary, description, contact_name, contact_phone, status)
     values ('00000000-0000-0000-0000-000000000001', 'x', 'ev-oda', 'Oda', 'rlstest', 'M', 'U', 1, 's', 'd', 'n', '1', 'approved')$q$,
  'öğrenci onaylı ilan ekleyemez');
select pg_temp.expect_fail(
  $q$insert into public.listings (owner_id, title, category, sub_category, city_slug, district, university, price, summary, description, contact_name, contact_phone)
     values ('00000000-0000-0000-0000-00000000000d', 'x', 'ev-oda', 'Oda', 'rlstest', 'M', 'U', 1, 's', 'd', 'n', '1')$q$,
  'başkası adına ilan eklenemez');
select pg_temp.expect_fail(
  $q$insert into public.listings (owner_id, title, category, sub_category, city_slug, district, university, price, summary, description, contact_name, contact_phone)
     values ('00000000-0000-0000-0000-000000000001', repeat('x', 151), 'ev-oda', 'Oda', 'rlstest', 'M', 'U', 1, 's', 'd', 'n', '1')$q$,
  'başlık 150 karakteri aşamaz');
select pg_temp.expect_rows(
  $q$insert into public.listings (id, owner_id, title, category, sub_category, city_slug, district, university, price, summary, description, contact_name, contact_phone)
     values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Oda', 'ev-oda', 'Oda', 'rlstest', 'M', 'U', 1, 's', 'd', 'n', '1')$q$,
  1, 'öğrenci pending ilan ekleyebilir');
select pg_temp.expect_fail(
  $q$update public.listings set status = 'approved' where id = '10000000-0000-0000-0000-000000000001'$q$,
  'öğrenci kendi ilanını onaylayamaz');
select pg_temp.expect_fail(
  $q$update public.listings set owner_id = '00000000-0000-0000-0000-00000000000d' where id = '10000000-0000-0000-0000-000000000001'$q$,
  'öğrenci ilan sahibini değiştiremez');
select pg_temp.expect_fail(
  $q$insert into public.reviews (listing_id, user_id, rating, comment) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 5, 'iyi')$q$,
  'onaysız ilana yorum yapılamaz');
select pg_temp.expect_fail(
  $q$insert into public.publisher_applications (user_id, applicant_type, organization_name, city_slug, phone, note, status)
     values ('00000000-0000-0000-0000-000000000001', 'ev-sahibi', 'Org', 'rlstest', '05550000000', 'not', 'approved')$q$,
  'başvuru onaylı olarak eklenemez');
select pg_temp.expect_rows(
  $q$insert into public.publisher_applications (id, user_id, applicant_type, organization_name, city_slug, phone, note, status)
     values ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'ev-sahibi', 'Org', 'rlstest', '05550000000', 'not', 'pending')$q$,
  1, 'öğrenci başvuru yapabilir');
select pg_temp.expect_fail(
  $q$select public.decide_publisher_application('20000000-0000-0000-0000-000000000001', true)$q$,
  'öğrenci kendi başvurusunu onaylayamaz (RPC)');
select pg_temp.expect_true(
  (select role = 'student' from public.profiles where id = '00000000-0000-0000-0000-000000000001'),
  'başarısız RPC rolü değiştirmez');
select pg_temp.expect_fail(
  $q$insert into public.publisher_applications (user_id, applicant_type, organization_name, city_slug, phone, note)
     values ('00000000-0000-0000-0000-000000000001', 'ev-sahibi', 'Org', 'rlstest', '05550000000', 'ikinci')$q$,
  'ikinci bekleyen başvuru reddedilir');
select pg_temp.expect_fail(
  $q$insert into public.cities (slug, name, plate_code) values ('hack', 'Hack', '99')$q$,
  'öğrenci şehir ekleyemez');

-- ---------------------------------------------------------------- moderatör
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_rows(
  $q$update public.listings set status = 'approved' where id = '10000000-0000-0000-0000-000000000001'$q$,
  1, 'moderatör ilanı onaylayabilir');
select pg_temp.expect_rows(
  $q$update public.profiles set role = 'publisher' where id = '00000000-0000-0000-0000-000000000001'$q$,
  0, 'moderatör rol değiştiremez (0 satır)');
select pg_temp.expect_true(
  public.decide_publisher_application('20000000-0000-0000-0000-000000000002', true) = 'publisher',
  'moderatör başvuruyu onaylar (RPC)');
select pg_temp.expect_true(
  (select a.status = 'approved' and p.role = 'publisher'
   from public.publisher_applications a join public.profiles p on p.id = a.user_id
   where a.id = '20000000-0000-0000-0000-000000000002'),
  'onay: başvuru approved ve kullanıcı publisher (atomik)');
select pg_temp.expect_fail(
  $q$select public.decide_publisher_application('20000000-0000-0000-0000-000000000002', false)$q$,
  'sonuçlanmış başvuru tekrar karara bağlanamaz');
select pg_temp.expect_fail(
  $q$select public.decide_publisher_application('20000000-0000-0000-0000-0000000000ff', true)$q$,
  'olmayan başvuru reddedilir');
select pg_temp.expect_rows(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-000000000002'$q$,
  0, 'RPC sonrası moderatör yine rol değiştiremez (0 satır)');

-- ---------------------------------------------------------------- öğrenci: onaylı ilanı düzenler -> pending
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_rows(
  $q$insert into public.reviews (listing_id, user_id, rating, comment) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 5, 'iyi')$q$,
  1, 'onaylı ilana yorum yapılabilir');
select pg_temp.expect_fail(
  $q$insert into public.reviews (listing_id, user_id, rating, comment) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 4, 'tekrar')$q$,
  'aynı ilana ikinci yorum reddedilir');
select pg_temp.expect_fail(
  $q$insert into public.listing_reports (listing_id, user_id, reason, status) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'sahte ilan', 'resolved')$q$,
  'şikayet resolved olarak eklenemez');
select pg_temp.expect_rows(
  $q$insert into public.listing_reports (listing_id, user_id, reason) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'sahte ilan')$q$,
  1, 'şikayet eklenebilir');
select pg_temp.expect_fail(
  $q$insert into public.listing_reports (listing_id, user_id, reason) values ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'yine sahte')$q$,
  'aynı ilana ikinci açık şikayet reddedilir');
select pg_temp.expect_rows(
  $q$update public.listings set title = 'Değişti' where id = '10000000-0000-0000-0000-000000000001'$q$,
  1, 'öğrenci içerik düzenleyebilir');
select pg_temp.expect_true(
  (select status = 'pending' from public.listings where id = '10000000-0000-0000-0000-000000000001'),
  'öğrenci düzenlemesi ilanı tekrar pending yapar');
select pg_temp.expect_rows(
  $q$update public.listings set status = 'archived' where id = '10000000-0000-0000-0000-000000000001'$q$,
  1, 'öğrenci ilanını arşivleyebilir');

-- ---------------------------------------------------------------- yayınlayıcı
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000d","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_rows(
  $q$insert into public.listings (id, owner_id, title, category, sub_category, city_slug, district, university, price, summary, description, contact_name, contact_phone, status)
     values ('10000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000d', 'Yurt', 'yurt', 'Yurt', 'rlstest', 'M', 'U', 1, 's', 'd', 'n', '1', 'approved')$q$,
  1, 'yayınlayıcı onaylı ilan ekleyebilir');
select pg_temp.expect_rows(
  $q$update public.listings set title = 'Yurt 2' where id = '10000000-0000-0000-0000-00000000000d'$q$,
  1, 'yayınlayıcı düzenleyebilir');
select pg_temp.expect_true(
  (select status = 'approved' from public.listings where id = '10000000-0000-0000-0000-00000000000d'),
  'yayınlayıcı düzenlemesi onayı korur');

-- ---------------------------------------------------------------- admin
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_rows(
  $q$update public.profiles set role = 'publisher' where id = '00000000-0000-0000-0000-000000000001'$q$,
  1, 'admin öğrenciyi publisher yapabilir');
select pg_temp.expect_true(
  public.decide_publisher_application('20000000-0000-0000-0000-00000000000c', true) = 'moderator',
  'RPC onayı moderatörün rolüne dokunmaz (staff düşürülmez/yükseltilmez)');
select pg_temp.expect_true(
  public.decide_publisher_application('20000000-0000-0000-0000-000000000001', false) = 'publisher',
  'RPC reddi mevcut rolü düşürmez');
select pg_temp.expect_true(
  (select count(*) = 2 from public.publisher_applications
   where id in ('20000000-0000-0000-0000-00000000000c', '20000000-0000-0000-0000-000000000001')
     and status = case when id = '20000000-0000-0000-0000-00000000000c'::uuid then 'approved' else 'rejected' end),
  'RPC başvuru durumlarını yazdı');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'founder' where id = '00000000-0000-0000-0000-000000000002'$q$,
  'admin founder yetkisi veremez');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-00000000000b'$q$,
  'admin başka admini düşüremez');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-00000000000f'$q$,
  'admin founderı düşüremez');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'founder' where id = '00000000-0000-0000-0000-00000000000a'$q$,
  'admin kendi rolünü değiştiremez');
select pg_temp.expect_rows(
  $q$insert into public.cities (slug, name, plate_code) values ('rlstest2', 'RLS Test 2', '01')$q$,
  1, 'admin şehir ekleyebilir');

-- ---------------------------------------------------------------- founder
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000f","role":"authenticated"}', true);
set local role authenticated;

select pg_temp.expect_rows(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-00000000000b'$q$,
  1, 'founder admini düşürebilir');
select pg_temp.expect_fail(
  $q$update public.profiles set role = 'student' where id = '00000000-0000-0000-0000-00000000000f'$q$,
  'founder da kendi rolünü değiştiremez');

-- ---------------------------------------------------------------- anon
reset role;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;

select pg_temp.expect_true(
  (select count(*) = 1 from public.listings where id in ('10000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-00000000000d')),
  'anon sadece onaylı ilanları görür');
select pg_temp.expect_true((select count(*) = 0 from public.profiles), 'anon profil göremez');
select pg_temp.expect_fail($q$select public.is_staff('00000000-0000-0000-0000-00000000000f')$q$, 'anon is_staff çağıramaz');
select pg_temp.expect_fail(
  $q$select public.decide_publisher_application('20000000-0000-0000-0000-000000000001', true)$q$,
  'anon başvuru RPC çağıramaz');

reset role;
rollback;
