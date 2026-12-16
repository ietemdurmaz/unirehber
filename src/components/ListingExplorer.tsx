"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PhotoSlot } from "@/app/_ui/PageIntro";
import { ListingRow, ListingRowHeader } from "@/components/ListingCard";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldHint, Input, Label, NativeSelect } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { PILOT_CITIES, campusHint } from "@/data/pilotData";
import { fetchApprovedListings } from "@/lib/listings";
import {
  TYPE_LABELS,
  filterListings,
  parseBudget,
  parseMaxTravel,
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
const TRAVEL_OPTIONS = [10, 15, 20, 30];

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

  const filtered =
    city !== "all" ||
    selectedUniversity !== null ||
    type !== "all" ||
    maxPrice !== null ||
    filters.maxTravel !== null ||
    filters.furnished !== "all" ||
    filters.roommate !== "all" ||
    query.trim() !== "";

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
    <div className="grid gap-8 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:gap-10">
      <form
        aria-label="İlan filtreleri"
        onSubmit={(e) => e.preventDefault()}
        className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1"
      >
        <div>
          <Label htmlFor="f-sehir">Şehir</Label>
          <NativeSelect
            id="f-sehir"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setUniversitySlug("all");
            }}
          >
            <option value="all">Bütün şehirler</option>
            {PILOT_CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div>
          <Label htmlFor="f-kampus">Kampüs</Label>
          <NativeSelect
            id="f-kampus"
            value={selectedUniversity ? universitySlug : "all"}
            onChange={(e) => setUniversitySlug(e.target.value)}
            aria-describedby={campusHintText ? "f-kampus-ipucu" : undefined}
          >
            <option value="all">Bütün kampüsler</option>
            {city === "all"
              ? PILOT_CITIES.map((c) => (
                  <optgroup key={c.slug} label={c.name}>
                    {c.universities.map((u) => (
                      <option key={u.slug} value={u.slug}>
                        {u.name}
                      </option>
                    ))}
                  </optgroup>
                ))
              : universities.map((u) => (
                  <option key={u.slug} value={u.slug}>
                    {u.name}
                  </option>
                ))}
          </NativeSelect>
          {campusHintText && <FieldHint id="f-kampus-ipucu">{campusHintText}</FieldHint>}
        </div>

        {TYPES_BY_MODE[mode].length > 0 && (
          <div>
            <Label htmlFor="f-tip">Ne arıyorsun?</Label>
            <NativeSelect id="f-tip" value={type} onChange={(e) => setType(parseTypeFilter(e.target.value))}>
              <option value="all">Hepsi</option>
              {TYPES_BY_MODE[mode].map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </NativeSelect>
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
              <NativeSelect
                id="f-ulasim"
                value={maxTravel ?? ""}
                onChange={(e) => setMaxTravel(parseMaxTravel(e.target.value))}
              >
                <option value="">Fark etmez</option>
                {TRAVEL_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m} dakika
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="f-esya">Eşya</Label>
              <NativeSelect
                id="f-esya"
                value={furnished}
                onChange={(e) => setFurnished(e.target.value as FurnishedFilter)}
              >
                <option value="all">Fark etmez</option>
                <option value="evet">Eşyalı</option>
                <option value="hayir">Eşyasız</option>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="f-arkadas">Ev arkadaşı tercihi</Label>
              <NativeSelect
                id="f-arkadas"
                value={roommate}
                onChange={(e) => setRoommate(e.target.value as RoommateFilter)}
              >
                <option value="all">Fark etmez</option>
                <option value="kadin">Kadın</option>
                <option value="erkek">Erkek</option>
              </NativeSelect>
            </div>
            <FieldHint className="mt-0 sm:col-span-2 lg:col-span-1">
              Bu üç filtre, bilgiyi yazmayan ilanları göstermez.
            </FieldHint>
          </>
        )}
      </form>

      <section aria-labelledby="sonuc-baslik" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <h2 id="sonuc-baslik" className="font-sans text-[15px] font-normal tracking-normal text-ink-2" aria-live="polite">
            {loading ? (
              "İlanlar yükleniyor…"
            ) : loadError ? (
              "İlanlar yüklenemedi"
            ) : (
              <>
                <strong className="font-semibold tabular-nums text-ink">{results.length}</strong> ilan
              </>
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {filtered && (
              <Button variant="ghost" size="sm" onClick={reset}>
                Filtreleri temizle
              </Button>
            )}
            <label htmlFor="f-sira" className="sr-only">
              Sıralama
            </label>
            <NativeSelect
              id="f-sira"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOrder)}
              className="h-9 w-auto text-sm"
            >
              <option value="new">En yeni</option>
              <option value="price-asc">Ucuzdan pahalıya</option>
              <option value="price-desc">Pahalıdan ucuza</option>
            </NativeSelect>
            <div role="group" aria-label="Görünüm" className="flex rounded-md border border-line-strong p-0.5">
              {(["list", "map"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "h-8 rounded px-3 text-sm",
                    view === v ? "bg-ink text-white" : "text-ink-2 hover:text-ink"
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
            className="mt-6 aspect-[4/3] w-full text-sm sm:aspect-[16/9]"
          />
        ) : loading ? (
          <div role="status" className="mt-0">
            <span className="sr-only">İlanlar yükleniyor…</span>
            <ul aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <li key={n} className="h-28 animate-pulse border-b border-line bg-paper-2/60" />
              ))}
            </ul>
          </div>
        ) : loadError ? (
          <Alert tone="error" className="mt-6">
            İlanlar yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.
            <Button
              variant="outline"
              size="sm"
              className="ml-3"
              onClick={() => {
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
            >
              Tekrar dene
            </Button>
          </Alert>
        ) : results.length === 0 ? (
          <div className="py-12">
            <p className="text-lg font-semibold text-ink">
              {allListings.length === 0 ? "Henüz yayında ilan yok." : "Bu filtrelere uyan ilan yok."}
            </p>
            <p className="mt-2 max-w-prose text-ink-2">
              {allListings.length === 0
                ? "Pilot sürümdeyiz ve örnek ilan göstermiyoruz. İlk ilanlar, başvurusu incelenen ev sahiplerinden gelecek."
                : "Bütçeyi artırmayı ya da başka bir kampüs seçmeyi dene."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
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
