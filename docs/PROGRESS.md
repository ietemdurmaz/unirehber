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

---

## 2026-12-15 — Faz 4 (UniRehber v2: Tanıtım Ana Sayfası, `@kullaniciadi`, Yayınlayıcı Başvurusu ve Yasal Sayfalar)

### Tamamlanan İşler (Faz 4)
- **Tanıtım Ana Sayfası (`/`):** Ana sayfa doğrudan ilan listesinden arındırılıp Hero, Nasıl Çalışır (3 adım), Platform Modülleri, 6 Pilot Şehir vitrini, Güven/Doğrulama bloğu ve SSS içeren profesyonel bir tanıtım sayfasına dönüştürüldü.
- **Genişletilmiş Navigasyon & `@kullaniciadi`:** Navbar'a `Keşfet`, `Ev & Oda`, `Yurtlar`, `Part-Time İşler`, `Şehir Rehberi`, `Yayınlayıcı Ol` sekmeleri ve sağ üste e-posta yerine Instagram tarzı `@kullaniciadi` açılır menüsü eklendi. Mobil alt navigasyon (`MobileBottomNav`) eklendi.
- **Yayınlayıcı Başvurusu (`/basvuru`) & Kilitli `/ilan-ekle`:** Öğrencilerin doğrudan ilan eklemesi engellendi; ilan ekleme yalnızca başvurusu onaylanan `publisher` ve üstü rollere açıldı. `/admin` paneline **Yayınlayıcı Başvuruları** (onayla → otomatik `publisher` rolü) ve **Şikayetler** sekmeleri eklendi.
- **Yeni Sayfalar:** `/kesfet` (fiyat sıralama + hızlı şehir çipleri), `/rehber` (6 pilot şehir yaşam & kampüs rehberi), `/profil` (`@kullaniciadi` düzenleme + hesap özeti), `/hakkimizda`, `/iletisim` ve 5 yasal sayfa (`/yasal/kullanim-kosullari`, `/yasal/gizlilik-politikasi`, `/yasal/kvkk`, `/yasal/cerez-politikasi`, `/yasal/ilan-kurallari`).
- **İlan Detay İyileştirmeleri:** Tek tıkla Telefonla Ara, WhatsApp'tan Yaz ve İlanı Şikayet Et eklendi.
- **Veritabanı Migration:** `supabase/migration_v2.sql` oluşturuldu (`profiles.username`, `publisher_applications`, `listing_reports`).
- **Önceki Teknik Düzeltmeler:** Git commit yazarı `ietemdurmaz` olarak ayarlandı (Vercel otomatik deploy engeli kalktı) ve `NEXT_PUBLIC_SUPABASE_URL` otomatik origin normalizasyonu eklendi.

---

## 2026-12-15 — Konsept A (Modern Marketplace Pro Arayüz Yenilemesi)

### Alınan Kararlar
- 3 görsel tasarım maketi arasından **Konsept A (Modern Marketplace Pro — Saf Beyaz + Kobalt Mavi `#2563EB`)** seçildi.

### Tamamlanan İşler
- `Plus Jakarta Sans` tipografisi, saf beyaz & buz grisi (`#F8FAFC`) zemin ve kobalt mavi (`#2563EB`) aksiyon paleti tüm siteye uygulandı.
- Ana sayfa (`/`), Konsept A düzenine göre sekmeli `HeroMarketplaceSearch` (Konaklama / Yarı Zamanlı İş), çift fotoğraflı modern vitrin, güven/istatistik bandı, 3 fotoğraflı platform modülü, 6 pilot şehir, yayınlayıcı çağrısı ve SSS ile yenilendi.
- `ListingCard` gerçek fotoğraflar, mavi fiyat rozeti ve "✓ Doğrulanmış İlan" etiketiyle yenilendi.
- `Navbar`, `Footer` ve `MobileBottomNav` Konsept A ile uyumlu hale getirildi.
- `npm run build` doğrulandı ve `main` dalına push edildi (Vercel otomatik güncellendi).

---

## 2026-12-15 — Sıfır Sahte Veri, Pilot Bilgilendirme Bandı ve Tam Yetkili `/admin`

### Tamamlanan İşler
- **Pilot / Deneme Sürümü Bilgilendirmesi:** Sitenin en üstüne `PilotBanner` eklendi ve `/katki` (Pilot Süreç & Katkı Sayfası) oluşturuldu.
- **Sıfır Sahte Veri:** `SAMPLE_LISTINGS` tamamen silindi. `/kesfet`, `/barinma`, `/is-ilanlari` ve `/ilan/[id]` yalnızca gerçek Supabase veritabanından onaylı ilanları çeker; ilan yoksa dürüst boş durum ekranı gösterilir.
- **Tam Yetkili Yönetim Merkezi (`/admin`):** 6 sekme eklendi — Başvurular (onayla/reddet/sil), İlanlar (onayla/arşivle/satır içi düzenle/kalıcı sil), Kullanıcılar (arama + rol değiştirme), Yorum Moderasyonu (silme), Şikayetler (çözüldü/sil) ve Pilot Şehir Yönetimi (aktif/pasif + yeni şehir ekleme).
- **Veritabanı Migration:** `supabase/migration_v3_admin.sql` eklendi.
- **Güvenlik (v4):** `supabase/migration_v4_security.sql` eklendi (rol yükseltme, moderasyon atlatma, RLS özyinelemesi, şikayet/yorum/başvuru kısıtları); `schema.sql` sıfırdan kurulum için güncellendi, kontroller `supabase/tests/rls_checks.sql`.
