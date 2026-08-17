import { CATS, REGIONS } from "./constants";
import { sanitizeParams } from "./params";

export const MAX_PRICE = 2_000_000_000; // 2 mlrd soʻm (DB Int ustuniga sigʻadigan chegara)
export const MAX_TITLE = 120;
export const MAX_DESC = 4000;
export const MAX_IMG_URL = 300;

export type ListingBody = {
  title?: string;
  price?: number;
  category?: string;
  region?: string;
  description?: string;
  images?: string[];
  params?: unknown;
};

export function validateListingBody(b: ListingBody) {
  const title = (b.title ?? "").trim();
  const price = Math.floor(Number(b.price) || 0);
  const category = b.category ?? "";
  const region = b.region ?? "";
  const description = (b.description ?? "").trim();
  const images = Array.isArray(b.images) ? b.images.slice(0, 8) : [];
  const params = sanitizeParams(b.params);

  if (!title || price <= 0) return { error: "Sarlavha va narxni kiriting" } as const;
  if (!Number.isFinite(price) || !Number.isSafeInteger(price) || price > MAX_PRICE)
    return { error: "Narx notoʻgʻri" } as const;
  if (title.length > MAX_TITLE)
    return { error: `Sarlavha ${MAX_TITLE} belgidan oshmasin` } as const;
  if (description.length > MAX_DESC)
    return { error: `Tavsif ${MAX_DESC} belgidan oshmasin` } as const;
  if (!CATS.some((c) => c.id === category && c.id !== "all"))
    return { error: "Boʻlim notoʻgʻri" } as const;
  if (!REGIONS.slice(1).includes(region as (typeof REGIONS)[number]))
    return { error: "Hudud notoʻgʻri" } as const;
  if (
    images.some(
      (u) => typeof u !== "string" || !u.startsWith("/media/") || u.length > MAX_IMG_URL
    )
  )
    return { error: "Rasm manzili notoʻgʻri" } as const;
  if (params === null) return { error: "Xususiyatlar notoʻgʻri" } as const;

  return { data: { title, price, category, region, description, images, params } };
}
