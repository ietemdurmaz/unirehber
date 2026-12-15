import type { MetadataRoute } from "next";
import { LEGAL_DOCS } from "@/data/legalDocs";
import { SITE_URL } from "@/data/site";

// shortcut: static routes only; add approved /ilan/[id] pages once listings are fetchable at build time.
const ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/kesfet", priority: 0.9 },
  { path: "/barinma", priority: 0.9 },
  { path: "/is-ilanlari", priority: 0.9 },
  { path: "/rehber", priority: 0.8 },
  { path: "/basvuru", priority: 0.6 },
  { path: "/hakkimizda", priority: 0.5 },
  { path: "/katki", priority: 0.5 },
  { path: "/iletisim", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ROUTES.map(({ path, priority }) => ({
    url: new URL(path, SITE_URL).href,
    priority,
  }));
  const legal = Object.keys(LEGAL_DOCS).map((slug) => ({
    url: new URL(`/yasal/${slug}`, SITE_URL).href,
    priority: 0.3,
  }));
  return [...pages, ...legal];
}
