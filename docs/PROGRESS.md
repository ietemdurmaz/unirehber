# UniRehber — İlerleme ve Karar Günlüğü

Bu dosya, proje boyunca alınan tüm kararları ve tamamlanan her adımı tarih sırasıyla kayıt altına alır.

---

## 2026-12-15 — Planlama ve Faz 0

### Alınan Kararlar
- **Teknoloji Yığını:** Next.js (App Router, TypeScript) + Tailwind CSS + Supabase (PostgreSQL, Auth, Storage).
- **Kullanıcı Hesabı:** Her kullanıcının kendi hesabını oluşturup oturum açabileceği yapı (Supabase Auth).
- **Kapsam:** MVP (Kiralık Ev/Oda, Yurtlar, Part-Time İşler, İlan Ekleme, Hesap/Oturum, Favoriler) → ardından Yorum & Puanlama, Şehir Rehberi, Harita.
- **Coğrafi Başlangıç:** Önce tek bir **pilot şehir** ile başlanacak *(pilot şehir Faz 1 öncesi belirlenecek)*.
- **Çalışma Kuralı:** Her faz öncesi kullanıcı onayı alınacak; her tamamlanan adım `README.md` ve `docs/PROGRESS.md` içine işlenip GitHub'a push edilecek.

### Tamamlanan İşler (Faz 0)
- Next.js 16 (App Router, TypeScript) + Tailwind CSS 4 proje iskeleti kuruldu.
- `@supabase/supabase-js` ve `@supabase/ssr` paketleri eklendi.
- Tarayıcı (`src/lib/supabase/client.ts`) ve sunucu (`src/lib/supabase/server.ts`) Supabase istemci yardımcıları oluşturuldu.
- `.env.example` şablonu eklendi.
- `README.md` ve `docs/PROGRESS.md` oluşturuldu.
- `npm run build` ile derleme doğrulandı ve ilk commit `main` dalına push edildi.

---

## 2026-12-15 — Faz 1 (Tasarım Sistemi ve 6 Pilot Şehir Prototipi)

### Alınan Kararlar
- **Pilot Şehirler (6):** Erzincan, İstanbul, Ankara, Manisa, Kocaeli ve Hakkari.

### Tamamlanan İşler (Faz 1)
- 6 pilot şehir, üniversiteleri ve örnek ev/yurt/part-time iş ilanları oluşturuldu (`src/types/listing.ts`, `src/data/pilotData.ts`).
- Mobil uyumlu `Navbar`, `Footer`, `ListingCard` ve anlık filtreleme sağlayan `ListingExplorer` bileşenleri geliştirildi.
- Ana sayfa (`/`), Barınma (`/barinma`), Part-Time İşler (`/is-ilanlari`), İlan Detay (`/ilan/[id]`), Giriş (`/giris`) ve Kayıt (`/kayit`) sayfaları oluşturuldu.
- `npm run build` doğrulandı ve `main` dalına push edildi.

---

## 2026-12-15 — Faz 2 (Supabase Şeması, Hesap Hiyerarşisi ve Yönetici Paneli)

### Alınan Kararlar
- **Hesap Hiyerarşisi (5 Seviye):** `founder` (Kurucu) > `admin` (Admin) > `moderator` (Yönetici) > `publisher` (Yayınlayıcı) > `student` (Öğrenci).
- **Canlı Önizleme:** Next.js geliştirme sunucusu port `3000` üzerinde canlı önizleme için açıldı.

### Tamamlanan İşler (Faz 2)
- Rol hiyerarşisi ve yetki matrisi tanımlandı (`src/types/roles.ts`).
- `profiles`, `cities`, `listings`, `favorites`, `reviews` tabloları, otomatik profil trigger'ı ve RLS güvenlik politikalarıyla `supabase/schema.sql` oluşturuldu.
- 6 pilot şehir için `supabase/seed.sql` hazırlandı.
- Etkileşimli Yönetici Paneli (`/admin`) ve İlan Ekleme formu (`/ilan-ekle`) eklendi, Navbar güncellendi.
- `npm run build` doğrulandı ve `main` dalına push edildi.

---

## 2026-12-15 — Arayüz Yenileme & Yönetici Paneli Güvenliği

### Tamamlanan İşler
- **Sade & Modern Arayüz:** Ana sayfa (`HeroSearch` arama çubuğu + ferah beyaz/slate tasarım), `Navbar`, `Footer` ve `ListingCard` sadeleştirilip modernize edildi.
- **Gerçek Supabase Auth:** `/giris` ve `/kayit` sayfaları gerçek `supabase.auth.signInWithPassword` ve `supabase.auth.signUp` ile bağlandı; `Navbar` aktif oturumu ve çıkış butonunu gösterecek şekilde güncellendi.
- **Kilitli Yönetim Paneli (`/admin`):** Herkese açık "Yönetim Paneli" linki Navbar'dan kaldırıldı (yalnızca `founder`, `admin`, `moderator` rollerine görünür). Yetkisiz veya giriş yapmamış kullanıcılar `/admin` sayfasına girdiğinde `403 Yetkisiz Erişim` ekranı ile engellenir.

---

## 2026-12-15 — Canlı Veritabanı İlan Ekleme & Supabase Durum Tespiti

### Tamamlanan İşler
- `/ilan-ekle` sayfası gerçek Supabase Auth kontrolü ve `listings` tablosuna doğrudan kayıt atacak şekilde güncellendi (`publisher` ve üstü roller otomatik `approved`, `student` ilanları `pending` olarak kaydedilir).
- Supabase REST bağlantısı test edildi; projenin şu an uyku modunda (`hibernation-pool` / HTTP 526) olduğu tespit edildi. Proje Supabase Dashboard üzerinden uyandırılıp `supabase/schema.sql` ve `supabase/seed.sql` çalıştırıldığında canlı veritabanı hemen aktif olur.

---

## 2026-12-15 — Faz 3 (Canlı Veritabanı, Favoriler, Yorumlar ve Canlı Admin Onayı)

### Tamamlanan İşler (Faz 3)
- Yeni Supabase projesi bağlandı ve 6 pilot şehir (`cities` tablosu) canlı olarak doğrulandı (`HTTP 200`).
- `src/lib/listings.ts` ve `ListingExplorer` canlı Supabase `listings` tablosundan onaylı ilanları çekecek şekilde bağlandı.
- `ListingInteractions` bileşeni ile ilan detay sayfalarına gerçek **Favorilere Ekle/Çıkar** ve **1–5 Yıldızlı Öğrenci Yorumları** eklendi.
- `/admin` paneli canlı Supabase `listings` tablosundaki ilanları listeleyip onaylama/reddetme yapacak şekilde bağlandı.
- `npm run build` doğrulandı ve `main` dalına push edildi (Vercel otomatik canlı yayını tetikledi).
