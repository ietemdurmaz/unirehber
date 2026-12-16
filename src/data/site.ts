export const SITE_NAME = "ÜniAlo";

export const SITE_DESCRIPTION =
  "Kampüsüne yakın ev, oda ve ev arkadaşı ilanları. İlanları başvurusu incelenen ev sahipleri ve apartlar verir.";

/** Company details are not final yet; every value shows as a visible placeholder until filled in. */
export const COMPANY = {
  legalName: "[YER TUTUCU: şirket unvanı]",
  address: "[YER TUTUCU: açık adres]",
  mersis: "[YER TUTUCU: MERSİS no]",
  email: "[YER TUTUCU: destek e-posta adresi]",
  kep: "[YER TUTUCU: KEP adresi]",
  phone: "[YER TUTUCU: telefon]",
} as const;

const FALLBACK_SITE_URL = "https://unirehber.app";

/** Absolute site origin for metadata, robots and sitemap. Bad env values fall back instead of crashing the build. */
export function resolveSiteUrl(
  env: Record<string, string | undefined> = process.env
): URL {
  const candidates = [
    env.NEXT_PUBLIC_SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`,
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const url = new URL(raw.trim());
      if (url.protocol === "https:" || url.protocol === "http:") return new URL(url.origin);
    } catch {
      // not a URL, try the next source
    }
  }
  return new URL(FALLBACK_SITE_URL);
}

export const SITE_URL = resolveSiteUrl();
