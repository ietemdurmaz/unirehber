-- UniRehber v5 — Yayınlayıcı başvurusu kararı (atomik RPC)
-- Sıra: ... -> migration_v4_security.sql -> bu dosya. Tekrar çalıştırılabilir (idempotent), tek transaction.
--
-- Sorun: v4 rol koruması (profiles_guard_update) yüzünden moderatör başvuru onaylayınca
-- öğrenci -> publisher güncellemesi engelleniyordu; başvuru durumu ve rol iki ayrı yazımdı.
-- Çözüm: public.decide_publisher_application(p_id, p_approve)
--  - çağıran staff olmalı (is_staff), sadece 'pending' başvuru, satır kilitli (for update);
--  - durum + (onayda) rol aynı transaction'da;
--  - rol sadece mevcut rol 'student' ise 'publisher' olur (staff/publisher rollerine dokunulmaz);
--  - koruma trigger'ı global kapatılmaz: fonksiyon transaction-local
--    `unirehber.promote_applicant` ayarına hedef kullanıcının id'sini yazar, trigger sadece o satırda,
--    sadece student -> publisher geçişinde ve başka hiçbir kolon değişmiyorsa izin verir; ayar
--    güncellemeden hemen sonra temizlenir. (Ayarı istemci set edemez: PostgREST keyfi SET çalıştırmaz.)

begin;

-- ---------------------------------------------------------------- profiles koruması (v4 + dar istisna)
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

revoke execute on function public.profiles_guard_update() from public, anon, authenticated;

-- ---------------------------------------------------------------- başvuru kararı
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

commit;
