"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";

export function HeroMarketplaceSearch() {
  const router = useRouter();
  const [tab, setTab] = useState<"konaklama" | "is">("konaklama");
  const [city, setCity] = useState("all");
  const [subType, setSubType] = useState("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city !== "all") params.set("sehir", city);

    if (tab === "is") {
      const qs = params.toString();
      router.push(qs ? `/is-ilanlari?${qs}` : "/is-ilanlari");
      return;
    }

    if (subType !== "all") params.set("tur", subType);
    const qs = params.toString();
    router.push(qs ? `/barinma?${qs}` : "/barinma");
  };

  return (
    <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-5">
      <div className="flex gap-6 border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={() => setTab("konaklama")}
          className={`relative pb-1 text-sm font-bold transition ${
            tab === "konaklama"
              ? "text-blue-600 after:absolute after:-bottom-[13px] after:inset-x-0 after:h-0.5 after:bg-blue-600"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Konaklama (Ev &amp; Yurt)
        </button>
        <button
          type="button"
          onClick={() => setTab("is")}
          className={`relative pb-1 text-sm font-bold transition ${
            tab === "is"
              ? "text-blue-600 after:absolute after:-bottom-[13px] after:inset-x-0 after:h-0.5 after:bg-blue-600"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Yarı Zamanlı İş
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-12">
        <div className={tab === "konaklama" ? "sm:col-span-5" : "sm:col-span-8"}>
          <label className="mb-1 block text-xs font-semibold text-slate-500">
            Şehir veya Üniversite
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            <option value="all">Tüm Pilot Şehirler (6)</option>
            {PILOT_CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} ({c.plateCode})
              </option>
            ))}
          </select>
        </div>

        {tab === "konaklama" && (
          <div className="sm:col-span-4">
            <label className="mb-1 block text-xs font-semibold text-slate-500">
              Tercih
            </label>
            <select
              value={subType}
              onChange={(e) => setSubType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="all">Öğrenci Evi / Yurt</option>
              <option value="ev-oda">Kiralık Ev / Oda</option>
              <option value="yurt">KYK &amp; Özel Yurt</option>
            </select>
          </div>
        )}

        <div className={`flex items-end ${tab === "konaklama" ? "sm:col-span-3" : "sm:col-span-4"}`}>
          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-blue-700"
          >
            İlanları Ara
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-medium text-slate-400">Hızlı erişim:</span>
        {PILOT_CITIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => router.push(`/kesfet?sehir=${c.slug}`)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
