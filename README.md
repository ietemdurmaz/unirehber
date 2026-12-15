# UniRehber

Üniversiteyi yeni kazanan veya farklı bir şehre taşınan öğrencilerin; **kiralık ev/oda**, **yurt (KYK & özel)**, **part-time iş** ve **şehir/kampüs rehberi** ihtiyaçlarını tek bir platformda toplayan web uygulaması.

## Özellikler (Planlanan)

### MVP
- **Şehir & Üniversite Seçimi:** 6 pilot şehirle başlangıç (**Erzincan, İstanbul, Ankara, Manisa, Kocaeli, Hakkari**), ardından tüm Türkiye şehirleri.
- **Barınma (Kiralık Ev / Oda & Yurtlar):** Fiyat, üniversiteye yakınlık ve tür (1+1, ev arkadaşı, KYK, özel yurt, kız/erkek/karma) filtreleri.
- **Part-Time İş İlanları:** Kategori (kafe, kurye, özel ders, uzaktan/freelance, kampüs içi), çalışma saatleri ve ücret filtreleri.
- **Kullanıcı Hesabı & Oturum (Supabase Auth):** Kayıt ol, giriş yap, profil yönetimi.
- **İlan Ekleme & Favoriler:** Giriş yapan kullanıcıların ilan ekleyip yönetebilmesi ve ilanları favorilere kaydedebilmesi.

### MVP Sonrası
- Yorum & Puanlama (yurtlar ve iş yerleri için)
- Şehir & Kampüs Rehberi (ulaşım, yemekhane, kütüphane, öğrenci indirimleri)
- Harita Görünümü
- Moderasyon / Admin Paneli

---

## Teknoloji Yığını

- **Frontend / Full-Stack:** Next.js (App Router, TypeScript) + Tailwind CSS
- **Veritabanı, Auth & Storage:** Supabase (PostgreSQL)
- **Yayınlama:** Vercel

---

## Proje İlerleme Durumu

| Faz | Açıklama | Durum |
| :--- | :--- | :--- |
| **Faz 0** | Proje kurulumu, Supabase istemci altyapısı, `README.md` ve `docs/PROGRESS.md` | ✅ Tamamlandı |
| **Faz 1** | Tasarım sistemi, mobil uyumlu ana iskelet ve 6 pilot şehir prototipi | ✅ Tamamlandı |
| **Faz 2** | Supabase SQL şeması, 5 seviyeli rol hiyerarşisi, Yönetici Paneli (`/admin`) ve İlan Ekle (`/ilan-ekle`) | ✅ Tamamlandı |
| **Faz 3** | Canlı Supabase Auth, gerçek DB ilan/favori/yorum akışı ve canlı `/admin` onay kuyruğu | ✅ Tamamlandı |
| **Faz 4** | Tanıtım ana sayfası, `@kullaniciadi` sistemi, Yayınlayıcı Başvurusu, Şehir Rehberi ve yasal sayfalar | ✅ Tamamlandı |

Detaylı adım ve karar günlüğü için: [docs/PROGRESS.md](./docs/PROGRESS.md)

---

## Yerel Kurulum

```bash
# 1. Bağımlılıkları kur
npm install

# 2. Ortam değişkenlerini ayarla
cp .env.example .env.local
# .env.local içine Supabase URL ve Anon Key değerlerini gir

# 3. Geliştirme sunucusunu başlat
npm run dev
```
