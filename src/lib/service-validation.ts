import { SERVICE_CATS, REGIONS, PRICE_UNITS } from "./constants";

export const MAX_PRICE = 2_000_000_000; // 2 mlrd soʻm (DB Int ustuniga sigʻadigan chegara)
export const MAX_TITLE = 120;
export const MAX_DESC = 4000;
export const MAX_MEDIA_URL = 300;
export const MAX_MEDIA = 8;

export type ServiceBody = {
  title?: string;
  price?: number;
  priceUnit?: string;
  category?: string;
  region?: string;
  description?: string;
  media?: string[];
};

export function validateServiceBody(b: ServiceBody) {
  const title = (b.title ?? "").trim();
  // Xizmatda narx 0 boʻlishi mumkin ("Kelishiladi")
  const price = Math.floor(Number(b.price) || 0);
  const priceUnit = b.priceUnit ?? "";
  const category = b.category ?? "";
  const region = b.region ?? "";
  const description = (b.description ?? "").trim();
  const media = Array.isArray(b.media) ? b.media.slice(0, MAX_MEDIA) : [];

  if (!title) return { error: "Xizmat nomini kiriting" } as const;
  if (title.length > MAX_TITLE)
    return { error: `Nom ${MAX_TITLE} belgidan oshmasin` } as const;
  if (price < 0 || !Number.isFinite(price) || !Number.isSafeInteger(price) || price > MAX_PRICE)
    return { error: "Narx notoʻgʻri" } as const;
  if (!PRICE_UNITS.includes(priceUnit as (typeof PRICE_UNITS)[number]))
    return { error: "Tarif birligi notoʻgʻri" } as const;
  if (description.length > MAX_DESC)
    return { error: `Tavsif ${MAX_DESC} belgidan oshmasin` } as const;
  if (!SERVICE_CATS.some((c) => c.id === category))
    return { error: "Xizmat turi notoʻgʻri" } as const;
  if (!REGIONS.slice(1).includes(region as (typeof REGIONS)[number]))
    return { error: "Hudud notoʻgʻri" } as const;
  if (
    media.some(
      (u) => typeof u !== "string" || !u.startsWith("/media/") || u.length > MAX_MEDIA_URL
    )
  )
    return { error: "Media manzili notoʻgʻri" } as const;

  return { data: { title, price, priceUnit, category, region, description, media } };
}
