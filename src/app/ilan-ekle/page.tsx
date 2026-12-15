"use client";

import { useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";

export default function IlanEklePage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Yeni İlan Ekle</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kiralık ev, ev arkadaşı, yurt veya part-time iş ilanı paylaş. Yayınlayıcı ve üstü
          rollerin ilanları anında, öğrenci ilanları yönetici onayından sonra yayınlanır.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
            <strong>İlan taslağın alındı!</strong> Supabase anon key eklendiğinde ilanlar
            doğrudan veritabanına kaydedilip onay kuyruğuna düşecektir.
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-3 block font-semibold text-emerald-900 underline"
            >
              Yeni ilan formu aç
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="mt-6 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <select className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
                  <option value="ev-oda">Kiralık Ev / Ev Arkadaşı</option>
                  <option value="yurt">KYK / Özel Yurt / Apart</option>
                  <option value="part-time">Part-Time İş</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Pilot Şehir
                </label>
                <select className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm">
                  {PILOT_CITIES.map((city) => (
                    <option key={city.slug} value={city.slug}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                İlan Başlığı
              </label>
              <input
                required
                type="text"
                placeholder="Örn: Kampüse 5 dk 1+1 Eşyalı Öğrenci Dairesi"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ücret (₺)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  placeholder="9500"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  İletişim Telefonu
                </label>
                <input
                  required
                  type="tel"
                  placeholder="05XX XXX XX XX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Açıklama
              </label>
              <textarea
                required
                rows={4}
                placeholder="Kampüse ulaşım, eşya/çalışma saatleri ve önemli detayları yaz..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              İlanı Gönder
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
