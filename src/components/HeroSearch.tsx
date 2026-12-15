"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";

export function HeroSearch() {
  const router = useRouter();
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState("barinma");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cityParam = city !== "all" ? `sehir=${city}` : "";

    if (category === "part-time") {
      router.push(cityParam ? `/is-ilanlari?${cityParam}` : "/is-ilanlari");
      return;
    }

    const params = new URLSearchParams();
    if (city !== "all") params.set("sehir", city);
    if (category === "ev-oda" || category === "yurt") params.set("tur", category);
    const qs = params.toString();
    router.push(qs ? `/barinma?${qs}` : "/barinma");
  };

  return (
    <form
      onSubmit={handleSearch}
      className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
    >
      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="Şehir seç"
        className="flex-1 rounded-xl bg-transparent px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:bg-slate-50 focus:outline-none"
      >
        <option value="all">Tüm Pilot Şehirler</option>
        {PILOT_CITIES.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <div className="hidden h-6 w-px bg-slate-200 sm:block" />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        aria-label="Kategori seç"
        className="flex-1 rounded-xl bg-transparent px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:bg-slate-50 focus:outline-none"
      >
        <option value="barinma">Ev, Oda &amp; Yurt</option>
        <option value="ev-oda">Kiralık Ev / Ev Arkadaşı</option>
        <option value="yurt">Yurt &amp; Apart</option>
        <option value="part-time">Part-Time İş</option>
      </select>

      <button
        type="submit"
        className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        Ara
      </button>
    </form>
  );
}
