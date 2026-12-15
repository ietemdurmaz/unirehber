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
      className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-md border-2 border-ink bg-surface p-2 sm:flex-row sm:items-center"
    >
      <select
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="Şehir seç"
        className="flex-1 h-12 rounded-sm bg-transparent px-3 text-[15px] font-medium text-ink"
      >
        <option value="all">6 pilot şehrin hepsi</option>
        {PILOT_CITIES.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <div className="hidden h-6 w-px bg-line sm:block" />

      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        aria-label="Kategori seç"
        className="flex-1 h-12 rounded-sm bg-transparent px-3 text-[15px] font-medium text-ink"
      >
        <option value="barinma">Ev, oda ve yurt</option>
        <option value="ev-oda">Kiralık ev ya da ev arkadaşı</option>
        <option value="yurt">Yurt ve apart</option>
        <option value="part-time">Part-time iş</option>
      </select>

      <button
        type="submit"
        className="h-12 rounded-sm bg-ink px-6 text-[15px] font-semibold text-placard transition-colors hover:bg-ink-2"
      >
        Ara
      </button>
    </form>
  );
}
