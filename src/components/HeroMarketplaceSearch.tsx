"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PILOT_CITIES } from "@/data/pilotData";

type Need = "ev-oda" | "yurt" | "is";

const NEEDS: { value: Need; label: string }[] = [
  { value: "ev-oda", label: "Ev ya da oda" },
  { value: "yurt", label: "Yurt" },
  { value: "is", label: "Part-time iş" },
];

export function HeroMarketplaceSearch() {
  const router = useRouter();
  const [need, setNeed] = useState<Need>("ev-oda");
  const [city, setCity] = useState("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (PILOT_CITIES.some((c) => c.slug === city)) params.set("sehir", city);

    if (need !== "is") params.set("tur", need);
    const qs = params.toString();
    const path = need === "is" ? "/is-ilanlari" : "/barinma";
    router.push(qs ? `${path}?${qs}` : path);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-md border-2 border-ink bg-surface p-4 sm:p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-end"
    >
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold text-ink">Ne arıyorsun?</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {NEEDS.map((n) => (
            <label key={n.value} className="relative">
              <input
                type="radio"
                name="ihtiyac"
                value={n.value}
                checked={need === n.value}
                onChange={() => setNeed(n.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-12 cursor-pointer items-center justify-center rounded-sm border border-ink-3 px-2 text-center text-[15px] font-medium leading-tight text-ink transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-placard peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                {n.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="min-w-0">
        <label htmlFor="hero-sehir" className="mb-2 block text-sm font-semibold text-ink">
          Şehir
        </label>
        <select
          id="hero-sehir"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="h-12 w-full rounded-sm border border-ink-3 bg-surface px-3 text-[15px] font-medium text-ink hover:border-ink"
        >
          <option value="all">6 pilot şehrin hepsi</option>
          {PILOT_CITIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="h-12 rounded-sm bg-ink px-6 text-[15px] font-semibold text-placard transition-colors hover:bg-ink-2"
      >
        İlanları göster
      </button>
    </form>
  );
}
