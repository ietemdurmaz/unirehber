"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldHint, Label, NativeSelect } from "@/components/ui/input";
import { PILOT_CITIES, campusHint } from "@/data/pilotData";

const TYPES = [
  { value: "daire", label: "Daire" },
  { value: "oda", label: "Oda" },
  { value: "ev-arkadasi", label: "Ev arkadaşı" },
];

export function HomeSearch() {
  const router = useRouter();
  const [city, setCity] = useState("all");
  const [university, setUniversity] = useState("all");
  const [type, setType] = useState("daire");
  const universities = PILOT_CITIES.find((c) => c.slug === city)?.universities ?? [];
  const hint = campusHint(universities.find((u) => u.slug === university));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({ sehir: city, tip: type });
    if (university !== "all") params.set("universite", university);
    router.push(`/barinma?${params}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="İlan ara"
      className="grid gap-3 border-t border-ink pt-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:items-start"
    >
      <div>
        <Label htmlFor="ara-sehir">Şehir</Label>
        <NativeSelect
          id="ara-sehir"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setUniversity("all");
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
        <Label htmlFor="ara-kampus">Kampüs</Label>
        <NativeSelect
          id="ara-kampus"
          value={university}
          onChange={(e) => setUniversity(e.target.value)}
          aria-describedby={hint ? "ara-kampus-ipucu" : undefined}
        >
          <option value="all">Bütün kampüsler</option>
          {universities.map((u) => (
            <option key={u.slug} value={u.slug}>
              {u.name}
            </option>
          ))}
        </NativeSelect>
        {hint && <FieldHint id="ara-kampus-ipucu">{hint}</FieldHint>}
      </div>
      <div>
        <Label htmlFor="ara-tip">Tür</Label>
        <NativeSelect id="ara-tip" value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" className="sm:self-end">
        İlanları göster
      </Button>
    </form>
  );
}
