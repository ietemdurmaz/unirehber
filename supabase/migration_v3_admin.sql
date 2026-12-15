-- UniRehber v3 — Tam Yetkili Admin Paneli RLS Politikaları
-- Şehir ekleme/güncelleme ve başvuru/rapor silme yetkileri (sadece founder & admin / staff)

drop policy if exists "cities_staff_insert" on public.cities;
create policy "cities_staff_insert" on public.cities
  for insert with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('founder', 'admin')
    )
  );

drop policy if exists "cities_staff_update" on public.cities;
create policy "cities_staff_update" on public.cities
  for update using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('founder', 'admin')
    )
  );

drop policy if exists "applications_staff_delete" on public.publisher_applications;
create policy "applications_staff_delete" on public.publisher_applications
  for delete using (public.is_staff(auth.uid()));

drop policy if exists "reports_staff_delete" on public.listing_reports;
create policy "reports_staff_delete" on public.listing_reports
  for delete using (public.is_staff(auth.uid()));
