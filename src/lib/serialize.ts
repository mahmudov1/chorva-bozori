import type { Listing, Service, User } from "@prisma/client";
import type { ListingDTO, ServiceDTO, SellerDTO } from "./types";
import { timeLabel, dateLabel } from "./format";

export function serializeSeller(u: User): SellerDTO {
  return {
    id: u.id,
    name: u.name,
    tgUsername: u.tgUsername,
    phone: u.phone,
    verified: u.verified,
    rating: u.rating,
    reviews: u.reviews,
    memberSince: u.memberSince,
  };
}

function safeParse<T>(s: string, fallback: T): T {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export function serializeListing(l: Listing & { seller: User }): ListingDTO {
  return {
    id: l.id,
    title: l.title,
    price: l.price,
    category: l.category,
    region: l.region,
    description: l.description,
    params: safeParse<[string, string][]>(l.params, []),
    images: safeParse<string[]>(l.images, []),
    badge: (l.badge as "top" | "zot" | null) ?? null,
    status: l.status as "active" | "moderation",
    views: l.views,
    timeLabel: timeLabel(l.createdAt),
    dateLabel: dateLabel(l.createdAt),
    seller: serializeSeller(l.seller),
  };
}

export function serializeService(s: Service & { provider: User }): ServiceDTO {
  return {
    id: s.id,
    title: s.title,
    category: s.category,
    region: s.region,
    price: s.price,
    priceUnit: s.priceUnit,
    description: s.description,
    media: safeParse<string[]>(s.media, []),
    badge: (s.badge as "top" | null) ?? null,
    status: s.status as "active" | "moderation",
    views: s.views,
    timeLabel: timeLabel(s.createdAt),
    dateLabel: dateLabel(s.createdAt),
    provider: serializeSeller(s.provider),
  };
}

// TOP → ZOTDOR → oddiy, har guruh ichida yangisi birinchi ("premiumFirst")
export function premiumFirst<T extends { badge: string | null; createdAt?: Date }>(list: T[]): T[] {
  const rank = (b: string | null) => (b === "top" ? 0 : b === "zot" ? 1 : 2);
  return [...list].sort((a, b) => {
    const r = rank(a.badge) - rank(b.badge);
    if (r !== 0) return r;
    const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return tb - ta;
  });
}
