import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { LEGAL_DOCS } from "@/data/legalDocs";
import { SITE_URL } from "@/data/site";
import { fetchSitemapListings } from "@/lib/listings";

const ROUTES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/kesfet", priority: 0.9 },
  { path: "/barinma", priority: 0.9 },
  { path: "/is-ilanlari", priority: 0.9 },
  { path: "/rehber", priority: 0.8 },
  { path: "/ev-sahipleri", priority: 0.7 },
  { path: "/guvenlik", priority: 0.6 },
  { path: "/katki", priority: 0.5 },
  { path: "/iletisim", priority: 0.5 },
];

// Throws on failure so an outage is never cached as "no listings".
async function getListingEntries(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  return (await fetchSitemapListings(500)).map(({ id, createdAt }) => ({
    url: new URL(`/ilan/${id}`, SITE_URL).href,
    lastModified: new Date(createdAt),
    priority: 0.7,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ROUTES.map(({ path, priority }) => ({
    url: new URL(path, SITE_URL).href,
    priority,
  }));
  const legal = Object.keys(LEGAL_DOCS).map((slug) => ({
    url: new URL(`/yasal/${slug}`, SITE_URL).href,
    priority: 0.3,
  }));

  // Listings are best-effort: a DB outage must not break the static routes.
  let listings: MetadataRoute.Sitemap = [];
  try {
    listings = await getListingEntries();
  } catch (err) {
    console.error("sitemap listings query failed", err instanceof Error ? err.message : err);
  }
  return [...pages, ...legal, ...listings];
}
