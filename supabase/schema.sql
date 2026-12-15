-- UniRehber Supabase PostgreSQL Şeması (Faz 2 & Faz 3)
-- Rol Hiyerarşisi: founder (Kurucu) > admin (Admin) > moderator (Yönetici) > publisher (Yayınlayıcı) > student (Öğrenci)

create extension if not exists "pgcrypto";

-- 1. Kullanıcı Profilleri
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  role text not null default 'student'
    check (role in ('founder', 'admin', 'moderator', 'publisher', 'student')),
  city_slug text,
  university text,
  created_at timestamptz not null default now()
);

-- Yeni kayıt olan kullanıcı için otomatik profil oluşturma
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, city_slug)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    'student',
    new.raw_user_meta_data->>'city_slug'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Pilot Şehirler
create table if not exists public.cities (
  slug text primary key,
  name text not null,
  plate_code text not null,
  tagline text not null default '',
  universities text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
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
  created_at timestamptz not null default now()
);

-- 4. Favoriler
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- 5. Yorumlar ve Puanlama
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

-- Yardımcı yetki fonksiyonu
create or replace function public.is_staff(uid uuid)
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role in ('founder', 'admin', 'moderator')
  );
$$;

-- RLS Aktifleştirme
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;

-- Politikalar: cities
drop policy if exists "cities_public_read" on public.cities;
create policy "cities_public_read" on public.cities
  for select using (true);

-- Politikalar: profiles
drop policy if exists "profiles_read_own_or_staff" on public.profiles;
create policy "profiles_read_own_or_staff" on public.profiles
  for select using (auth.uid() = id or public.is_staff(auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Politikalar: listings
drop policy if exists "listings_read_approved_or_owner_or_staff" on public.listings;
create policy "listings_read_approved_or_owner_or_staff" on public.listings
  for select using (
    status = 'approved'
    or owner_id = auth.uid()
    or public.is_staff(auth.uid())
  );

drop policy if exists "listings_insert_authenticated" on public.listings;
create policy "listings_insert_authenticated" on public.listings
  for insert with check (auth.uid() = owner_id);

drop policy if exists "listings_update_owner_or_staff" on public.listings;
create policy "listings_update_owner_or_staff" on public.listings
  for update using (owner_id = auth.uid() or public.is_staff(auth.uid()));

drop policy if exists "listings_delete_owner_or_staff" on public.listings;
create policy "listings_delete_owner_or_staff" on public.listings
  for delete using (owner_id = auth.uid() or public.is_staff(auth.uid()));

-- Politikalar: favorites
drop policy if exists "favorites_manage_own" on public.favorites;
create policy "favorites_manage_own" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Politikalar: reviews
drop policy if exists "reviews_public_read" on public.reviews;
create policy "reviews_public_read" on public.reviews
  for select using (true);

drop policy if exists "reviews_insert_authenticated" on public.reviews;
create policy "reviews_insert_authenticated" on public.reviews
  for insert with check (auth.uid() = user_id);

drop policy if exists "reviews_delete_owner_or_staff" on public.reviews;
create policy "reviews_delete_owner_or_staff" on public.reviews
  for delete using (auth.uid() = user_id or public.is_staff(auth.uid()));
