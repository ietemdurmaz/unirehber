"use client";

import { useEffect, useMemo, useState } from "react";
import { ListingCard } from "@/components/ListingCard";
import { PILOT_CITIES, SAMPLE_LISTINGS } from "@/data/pilotData";
import { fetchApprovedListings } from "@/lib/listings";
import { Listing, ListingCategory, PilotCitySlug } from "@/types/listing";

interface ListingExplorerProps {
  mode: "all" | "barinma" | "part-time";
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
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");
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
      mode === "all"
        ? ["ev-oda", "yurt", "part-time"]
        : mode === "barinma"
        ? ["ev-oda", "yurt"]
        : ["part-time"];

    const filtered = allListings.filter((item) => {
      if (!allowedCategories.includes(item.category)) return false;
      if (mode !== "part-time" && selectedType !== "all" && item.category !== selectedType) {
        return false;
      }
      if (selectedCity !== "all" && item.citySlug !== (selectedCity as PilotCitySlug)) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const haystack =
          `${item.title} ${item.summary} ${item.university} ${item.district} ${item.subCategory} ${item.cityName}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [allListings, mode, selectedCity, selectedType, sortBy, query]);

  return (
    <div>
      {/* Hızlı Şehir Çipleri */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCity("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedCity === "all"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
          }`}
        >
          Tüm Şehirler
        </button>
        {PILOT_CITIES.map((city) => (
          <button
            key={city.slug}
            type="button"
            onClick={() => setSelectedCity(city.slug)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCity === city.slug
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* Filtre & Sıralama Çubuğu */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 sm:grid-cols-4">
          {mode !== "part-time" && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                Kategori
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
              >
                <option value="all">Tümü</option>
                <option value="ev-oda">Kiralık Ev / Oda</option>
                <option value="yurt">Yurt &amp; Apart</option>
                {mode === "all" && <option value="part-time">Part-Time İş</option>}
              </select>
            </div>
          )}

          <div className={mode === "part-time" ? "sm:col-span-3" : "sm:col-span-2"}>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Üniversite, Semt veya Anahtar Kelime
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Örn: Yalnızbağ, Beşiktaş, barista, eşyalı..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">
              Sıralama
            </label>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "default" | "price-asc" | "price-desc")
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none"
            >
              <option value="default">Önerilen</option>
              <option value="price-asc">En Düşük Fiyat</option>
              <option value="price-desc">En Yüksek Fiyat</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
        <span>
          <strong className="text-slate-900">{filteredListings.length}</strong> ilan listeleniyor
        </span>
        {(selectedCity !== "all" || selectedType !== "all" || query || sortBy !== "default") && (
          <button
            type="button"
            onClick={() => {
              setSelectedCity("all");
              setSelectedType("all");
              setSortBy("default");
              setQuery("");
            }}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Filtreleri Sıfırla
          </button>
        )}
      </div>

      {filteredListings.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            Seçtiğin kriterlere uygun ilan bulunamadı.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Başka bir şehir seçebilir veya arama kelimesini sadeleştirebilirsin.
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
