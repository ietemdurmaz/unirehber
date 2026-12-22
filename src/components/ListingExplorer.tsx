"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ListingsFallback, PhotoSlot } from "@/app/_ui/PageIntro";
import { ListingRow, ListingRowHeader } from "@/components/ListingCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldHint, Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import { PILOT_CITIES, campusHint } from "@/data/pilotData";
import { fetchApprovedListings } from "@/lib/listings";
import {
  TYPE_LABELS,
  filterListings,
  parseBudget,
  parseMaxTravel,
  TRAVEL_OPTIONS,
  parseTypeFilter,
  type ListingFilters,
  type ListingType,
  type SortOrder,
  type TypeFilter,
} from "@/lib/listingFilters";
import { cn } from "@/lib/utils";
import { Listing, ListingCategory } from "@/types/listing";

export type ExplorerMode = "all" | "barinma" | "ev-oda" | "part-time";

const ALLOWED: Record<ExplorerMode, ListingCategory[]> = {
  all: ["ev-oda", "yurt", "part-time"],
  barinma: ["ev-oda", "yurt"],
  "ev-oda": ["ev-oda"],
  "part-time": ["part-time"],
};

const TYPES_BY_MODE: Record<ExplorerMode, ListingType[]> = {
  all: ["daire", "oda", "ev-arkadasi", "yurt", "part-time"],
  barinma: ["daire", "oda", "ev-arkadasi", "yurt"],
  "ev-oda": ["daire", "oda", "ev-arkadasi"],
  "part-time": [],
};

export interface ExplorerParams {
  sehir?: string;
  universite?: string;
  tip?: string;
  butce?: string;
  sure?: string;
}

type FurnishedFilter = ListingFilters["furnished"];
type RoommateFilter = ListingFilters["roommate"];


export function ListingExplorer({ mode, params }: { mode: ExplorerMode; params: ExplorerParams }) {
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const initialCity = PILOT_CITIES.some((c) => c.slug === params.sehir) ? params.sehir! : "all";
  const [city, setCity] = useState(initialCity);
  const [universitySlug, setUniversitySlug] = useState(typeof params.universite === "string" ? params.universite : "all");
  const initialType = parseTypeFilter(params.tip);
  const [type, setType] = useState<TypeFilter>(
    TYPES_BY_MODE[mode].includes(initialType as ListingType) ? initialType : "all"
  );
  const [budget, setBudget] = useState(typeof params.butce === "string" ? params.butce : "");
  const [maxTravel, setMaxTravel] = useState(parseMaxTravel(params.sure));
  const [furnished, setFurnished] = useState<FurnishedFilter>("all");
  const [roommate, setRoommate] = useState<RoommateFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOrder>("new");
  const [view, setView] = useState<"list" | "map">("list");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchApprovedListings()
      .then((items) => {
        if (!active) return;
        setAllListings(items);
        setLoadError(false);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const universities = useMemo(
    () =>
      PILOT_CITIES.filter((c) => city === "all" || c.slug === city).flatMap((c) =>
        c.universities
      ),
    [city]
  );
  const selectedUniversity = universities.find((u) => u.slug === universitySlug) ?? null;
  const campusHintText = campusHint(selectedUniversity);
  const housing = mode !== "part-time";
  const maxPrice = housing ? parseBudget(budget) : null;
  const filters: ListingFilters = {
    city,
    universityName: selectedUniversity?.name ?? null,
    type,
    maxPrice,
    maxTravel: housing ? maxTravel : null,
    furnished: housing ? furnished : "all",
    roommate: housing ? roommate : "all",
    query,
    sort,
  };

  const results = filterListings(allListings, filters, ALLOWED[mode]);

  const activeCount = [
    city !== "all",
    selectedUniversity !== null,
    type !== "all",
    maxPrice !== null,
    filters.maxTravel !== null,
    filters.furnished !== "all",
    filters.roommate !== "all",
    query.trim() !== "",
  ].filter(Boolean).length;
  const filtered = activeCount > 0;

  const reset = () => {
    setCity("all");
    setUniversitySlug("all");
    setType("all");
    setBudget("");
    setMaxTravel(null);
    setFurnished("all");
    setRoommate("all");
    setQuery("");
    setSort("new");
  };

  return (
    <div className="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="border-b border-line py-4 lg:border-b-0 lg:border-r lg:py-8 lg:pr-8">
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          aria-controls="ilan-filtreleri"
          className={cn(buttonVariants({ variant: "outline" }), "w-full justify-between lg:hidden")}
        >
          <span>
            Filtreler
            {activeCount > 0 && <span className="ml-2 font-mono text-xs text-ink-2">{activeCount} seçili</span>}
          </span>
          <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("h-4 w-4 transition-transform", filtersOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
        <form
          id="ilan-filtreleri"
          aria-label="İlan filtreleri"
          onSubmit={(e) => e.preventDefault()}
          className={cn("content-start gap-4 pt-4 sm:grid-cols-2 lg:grid lg:grid-cols-1 lg:pt-0", filtersOpen ? "grid" : "hidden")}
        >
          <div>
            <Label htmlFor="f-sehir">Şehir</Label>
            <Select
              id="f-sehir"
              value={city}
              onValueChange={(v) => {
                setCity(v);
                setUniversitySlug("all");
              }}
              options={[
                { value: "all", label: "Bütün şehirler" },
                ...PILOT_CITIES.map((c) => ({ value: c.slug, label: c.name })),
              ]}
            />
          </div>

          <div>
            <Label htmlFor="f-kampus">Kampüs</Label>
            <Select
              id="f-kampus"
              value={selectedUniversity ? universitySlug : "all"}
              onValueChange={setUniversitySlug}
              aria-describedby={campusHintText ? "f-kampus-ipucu" : undefined}
              options={[
                { value: "all", label: "Bütün kampüsler" },
                ...(city === "all" ? [] : universities.map((u) => ({ value: u.slug, label: u.name }))),
              ]}
              groups={
                city === "all"
                  ? PILOT_CITIES.map((c) => ({
                      label: c.name,
                      options: c.universities.map((u) => ({ value: u.slug, label: u.name })),
                    }))
                  : undefined
              }
            />
            {campusHintText && <FieldHint id="f-kampus-ipucu">{campusHintText}</FieldHint>}
          </div>

          {TYPES_BY_MODE[mode].length > 0 && (
            <div>
              <Label htmlFor="f-tip">Ne arıyorsun?</Label>
              <Select
                id="f-tip"
                value={type}
                onValueChange={(v) => setType(parseTypeFilter(v))}
                options={[
                  { value: "all", label: "Hepsi" },
                  ...TYPES_BY_MODE[mode].map((t) => ({ value: t, label: TYPE_LABELS[t] })),
                ]}
              />
            </div>
          )}

          {mode !== "part-time" && (
            <div>
              <Label htmlFor="f-butce">En fazla aylık kira (₺)</Label>
              <Input
                id="f-butce"
                type="number"
                inputMode="numeric"
                min={0}
                step={500}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Örnek: 9000"
                className="tabular-nums"
              />
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-1">
            <Label htmlFor="f-ara">Kelime ara</Label>
            <Input
              id="f-ara"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mahalle, sokak, başlık"
            />
          </div>

          {housing && (
            <>
            <div>
              <Label htmlFor="f-ulasim">Kampüse en fazla</Label>
              <Select
                id="f-ulasim"
                value={maxTravel === null ? "all" : String(maxTravel)}
                onValueChange={(v) => setMaxTravel(parseMaxTravel(v))}
                options={[
                  { value: "all", label: "Fark etmez" },
                  ...TRAVEL_OPTIONS.map((m) => ({ value: String(m), label: `${m} dakika` })),
                ]}
              />
            </div>
            <div>
              <Label htmlFor="f-esya">Eşya</Label>
              <Select
                id="f-esya"
                value={furnished}
                onValueChange={(v) => setFurnished(v as FurnishedFilter)}
                options={[
                  { value: "all", label: "Fark etmez" },
                  { value: "evet", label: "Eşyalı" },
                  { value: "hayir", label: "Eşyasız" },
                ]}
              />
            </div>
            <div>
              <Label htmlFor="f-arkadas">Ev arkadaşı tercihi</Label>
              <Select
                id="f-arkadas"
                value={roommate}
                onValueChange={(v) => setRoommate(v as RoommateFilter)}
                options={[
                  { value: "all", label: "Fark etmez" },
                  { value: "kadin", label: "Kadın" },
                  { value: "erkek", label: "Erkek" },
                ]}
              />
            </div>
              <FieldHint className="mt-0 border-t border-line pt-4 sm:col-span-2 lg:col-span-1">
                Bu üç filtre, bilgiyi yazmayan ilanları göstermez.
              </FieldHint>
            </>
          )}
        </form>
      </div>

      <section aria-labelledby="sonuc-baslik" className="min-w-0 py-4 lg:py-8 lg:pl-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <h2 id="sonuc-baslik" className="text-sm font-normal tracking-normal text-ink-2" aria-live="polite">
            {loading ? (
              "İlanlar yükleniyor…"
            ) : loadError ? (
              "İlanlar yüklenemedi"
            ) : (
              <>
                <strong className="font-mono font-medium tabular-nums text-ink">{results.length}</strong> ilan
              </>
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {filtered && (
              <Button variant="ghost" size="sm" onClick={reset}>
                Filtreleri temizle
              </Button>
            )}
            <Select
              id="f-sira"
              aria-label="Sıralama"
              value={sort}
              onValueChange={(v) => setSort(v as SortOrder)}
              className="h-8 w-auto gap-3 border-line-2 text-[13px]"
              options={[
                { value: "new", label: "En yeni" },
                { value: "price-asc", label: "Ucuzdan pahalıya" },
                { value: "price-desc", label: "Pahalıdan ucuza" },
              ]}
            />
            <div role="group" aria-label="Görünüm" className="flex h-8 rounded-md border border-line-2 p-0.5">
              {(["list", "map"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "rounded px-2.5 text-[13px] transition-colors",
                    view === v ? "bg-paper-3 font-medium text-ink" : "text-ink-2 hover:text-ink"
                  )}
                >
                  {v === "list" ? "Liste" : "Harita"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view === "map" ? (
          <PhotoSlot
            label="[YER TUTUCU: harita görünümü. Harita servisi bağlanınca ilanlar burada konumlarıyla görünecek.]"
            className="aspect-[4/3] w-full sm:aspect-[16/9]"
          />
        ) : loading ? (
          <ListingsFallback rows={3} />
        ) : loadError ? (
          <Alert tone="error" className="flex flex-wrap items-center justify-between gap-3">
            İlanlar yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
            >
              Tekrar dene
            </Button>
          </Alert>
        ) : results.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line-2 px-6 py-12 text-center">
            <p className="text-base font-medium text-ink">
              {allListings.length === 0 ? "Henüz yayında ilan yok." : "Bu filtrelere uyan ilan yok."}
            </p>
            <p className="mx-auto mt-2 max-w-prose text-sm text-ink-2">
              {allListings.length === 0
                ? "Pilot sürümdeyiz ve örnek ilan göstermiyoruz. İlk ilanlar, başvurusu incelenen ev sahiplerinden gelecek."
                : "Bütçeyi artırmayı ya da başka bir kampüs seçmeyi dene."}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {filtered ? (
                <Button variant="outline" onClick={reset}>
                  Filtreleri temizle
                </Button>
              ) : (
                <Link href="/ev-sahipleri#basvuru" className={buttonVariants({ variant: "outline" })}>
                  {mode === "part-time" ? "İşverensen başvur" : "Ev sahibiysen ilan ver"}
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <ListingRowHeader />
            <ul>
              {results.map((listing) => (
                <ListingRow key={listing.id} listing={listing} />
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
