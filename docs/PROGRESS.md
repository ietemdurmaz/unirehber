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
