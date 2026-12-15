"use client";

import { useEffect, useMemo, useState } from "react";
import { ListingCard } from "@/components/ListingCard";
import { PILOT_CITIES, SAMPLE_LISTINGS } from "@/data/pilotData";
import { fetchApprovedListings } from "@/lib/listings";
import { Listing, ListingCategory, PilotCitySlug } from "@/types/listing";

interface ListingExplorerProps {
  mode: "barinma" | "part-time";
  initialCity?: string;
  initialType?: string;
}

export function ListingExplorer({
  mode,
  initialCity = "all",
  initialType = "all",
}: ListingExplorerProps) {
  const [allListings, setAllListings] = useState<Listing[]>(SAMPLE_LISTINGS);
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetchApprovedListings().then((items) => {
      if (active) setAllListings(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredListings = useMemo(() => {
    const allowedCategories: ListingCategory[] =
      mode === "barinma" ? ["ev-oda", "yurt"] : ["part-time"];

    return allListings.filter((item) => {
      if (!allowedCategories.includes(item.category)) return false;
      if (mode === "barinma" && selectedType !== "all" && item.category !== selectedType) {
        return false;
      }
      if (selectedCity !== "all" && item.citySlug !== (selectedCity as PilotCitySlug)) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const haystack =
          `${item.title} ${item.summary} ${item.university} ${item.district} ${item.subCategory}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allListings, mode, selectedCity, selectedType, query]);

  return (
    <div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Pilot Şehir
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
            >
              <option value="all">Tüm Pilot Şehirler (6)</option>
              {PILOT_CITIES.map((city) => (
                <option key={city.slug} value={city.slug}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>

          {mode === "barinma" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Barınma Türü
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              >
                <option value="all">Tümü (Ev, Oda, Yurt)</option>
                <option value="ev-oda">Kiralık Ev / Ev Arkadaşı</option>
                <option value="yurt">KYK &amp; Özel Yurt / Apart</option>
              </select>
            </div>
          )}

          <div className={mode === "part-time" ? "sm:col-span-2" : ""}>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Anahtar Kelime / Üniversite
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Örn: 1+1, kampüs, barista, uzaktan..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
        <span>
          <strong className="text-slate-900">{filteredListings.length}</strong> ilan bulundu
        </span>
        {(selectedCity !== "all" || selectedType !== "all" || query) && (
          <button
            type="button"
            onClick={() => {
              setSelectedCity("all");
              setSelectedType("all");
              setQuery("");
            }}
            className="font-medium text-slate-900 hover:underline"
          >
            Filtreleri Temizle
          </button>
        )}
      </div>

      {filteredListings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">
            Seçtiğin kriterlere uygun ilan bulunamadı.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Farklı bir pilot şehir seçebilir veya filtreleri temizleyebilirsin.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
