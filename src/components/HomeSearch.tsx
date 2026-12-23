"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Select, type SelectOption } from "@/components/ui/select";
import { PILOT_CITIES, campusHint } from "@/data/pilotData";

const TYPES: SelectOption[] = [
  { value: "daire", label: "Daire" },
  { value: "oda", label: "Oda" },
  { value: "ev-arkadasi", label: "Ev arkadaşı" },
];

const CITY_OPTIONS: SelectOption[] = [
  { value: "all", label: "Bütün şehirler" },
  ...PILOT_CITIES.map((c) => ({ value: c.slug, label: c.name })),
];

// The whole segment is the hit area; the ring is drawn on the segment so it is not clipped.
const segmentTrigger =
  "h-7 min-h-7 rounded-none border-0 bg-transparent px-0 text-[15px] font-medium hover:border-0 after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent";

function Segment({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="relative min-w-0 px-4 pb-2.5 pt-2 transition-colors duration-150 hover:bg-paper-2">
      <label htmlFor={id} className="block text-xs text-ink-2">
        {label}
      </label>
      {children}
    </div>
  );
}

export function HomeSearch() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [city, setCity] = useState("all");
  const [university, setUniversity] = useState("all");
  const [type, setType] = useState("daire");
  const universities = PILOT_CITIES.find((c) => c.slug === city)?.universities ?? [];
  const hint = campusHint(universities.find((u) => u.slug === university));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ sehir: city, tip: type });
    if (university !== "all") params.set("universite", university);
    startTransition(() => router.push(`/barinma?${params}`));
  };

  return (
    <form onSubmit={handleSubmit} aria-label="İlan ara">
      <div className="grid divide-y divide-line overflow-hidden rounded-lg border border-line-strong bg-surface md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,0.9fr)_auto] md:divide-x md:divide-y-0">
        <Segment id="ara-sehir" label="Şehir">
          <Select
            id="ara-sehir"
            value={city}
            onValueChange={(v) => {
              setCity(v);
              setUniversity("all");
            }}
            options={CITY_OPTIONS}
            className={segmentTrigger}
          />
        </Segment>
        <Segment id="ara-kampus" label="Kampüs">
          <Select
            id="ara-kampus"
            value={university}
            onValueChange={setUniversity}
            options={[
              { value: "all", label: "Bütün kampüsler" },
              ...universities.map((u) => ({ value: u.slug, label: u.name })),
            ]}
            aria-describedby={hint ? "ara-kampus-ipucu" : undefined}
            className={segmentTrigger}
          />
        </Segment>
        <Segment id="ara-tip" label="Tür">
          <Select id="ara-tip" value={type} onValueChange={setType} options={TYPES} className={segmentTrigger} />
        </Segment>
        <div className="p-2">
          <Button type="submit" size="lg" className="w-full md:h-full" disabled={pending}>
            {pending ? "Açılıyor…" : "İlanları göster"}
          </Button>
        </div>
      </div>
      {hint && (
        <p id="ara-kampus-ipucu" className="mt-2 text-[13px] text-ink-2">
          {hint}
        </p>
      )}
    </form>
  );
}
