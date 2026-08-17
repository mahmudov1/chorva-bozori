export const REGIONS = [
  "Barcha viloyatlar",
  "Toshkent sh.",
  "Toshkent vil.",
  "Andijon",
  "Buxoro",
  "Fargʻona",
  "Jizzax",
  "Namangan",
  "Navoiy",
  "Qashqadaryo",
  "Samarqand",
  "Sirdaryo",
  "Surxondaryo",
  "Xorazm",
  "Qoraqalpogʻiston",
] as const;

export type CategoryId =
  | "all" | "cow" | "sheep" | "horse" | "bird" | "rabbit" | "pet" | "bee" | "feed";

// Prototipdan koʻchirilgan maxsus hayvon ikonkalari (24×24, stroke 1.8, round caps)
export const ICONS: Record<CategoryId, string> = {
  all: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
  cow: "M7 5C5.5 6.5 3.5 6.5 2.5 5.5 2.5 8 4 9.5 6 9.5M17 5c1.5 1.5 3.5 1.5 4.5.5 0 2.5-1.5 4-3.5 4M7 9a5 5 0 0 1 10 0v1.5a5 5 0 0 1-10 0zM9 15h6a2.5 2.5 0 0 1 0 5H9a2.5 2.5 0 0 1 0-5ZM10.5 17.5h.01M13.5 17.5h.01",
  sheep: "M7.5 17A4 4 0 0 1 6 9.3 4.5 4.5 0 0 1 14.5 7 4 4 0 0 1 20 11a4 4 0 0 1-3.5 6zM8.5 17v4M15.5 17v4M8 17h8.5",
  horse: "M7 21h10M8.5 21c-.5-5 .5-8.5 3.5-10.5L15 8.6 14 4l3.5 2.5c1.6 1.1 2.4 3 2 5l-.6 2.4c-.4 1.4-1.9 2.2-3.3 1.7l-1.1-.4M15.6 7.6h.01",
  bird: "M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.75V21M7 18a6 6 0 0 0 3.84-10.61",
  rabbit: "M9.2 10.5C7.3 9.6 6 6.9 6.6 4.4c.2-.8 1.1-1.2 1.8-.7C10.3 5 11.3 7.4 11 9.8M14.8 10.5c1.9-.9 3.2-3.6 2.6-6.1-.2-.8-1.1-1.2-1.8-.7C13.7 5 12.7 7.4 13 9.8M6.8 15.7a5.2 5.2 0 1 0 10.4 0 5.2 5.2 0 1 0-10.4 0M12 15.2h.01",
  pet: "M9 4a2 2 0 1 0 4 0 2 2 0 1 0-4 0M16 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z",
  bee: "M12 6.5c3.6 0 6 2.3 6 5.25S15.6 18.5 12 18.5s-6-3.8-6-6.75S8.4 6.5 12 6.5ZM7 10.5h10M6.5 13.5h11M8 16.5h8M10.5 6.8 8.5 3.5M13.5 6.8l2-3.3",
  feed: "M12 21V9M12 9C12 5.7 9.8 3.5 6.5 3.5 6.5 6.8 8.7 9 12 9ZM12 9c0-3.3 2.2-5.5 5.5-5.5 0 3.3-2.2 5.5-5.5 5.5ZM12 15c0-3.3-2.2-5.5-5.5-5.5 0 3.3 2.2 5.5 5.5 5.5ZM12 15c0-3.3 2.2-5.5 5.5-5.5 0 3.3-2.2 5.5-5.5 5.5Z",
};

export const CATS: { id: CategoryId; label: string }[] = [
  { id: "all", label: "Barchasi" },
  { id: "cow", label: "Qoramol" },
  { id: "sheep", label: "Qoʻy / Echki" },
  { id: "horse", label: "Otlar" },
  { id: "bird", label: "Parrandalar" },
  { id: "rabbit", label: "Quyonlar" },
  { id: "pet", label: "Uy hayvonlari" },
  { id: "bee", label: "Asalarichilik" },
  { id: "feed", label: "Yem-xashak" },
];

export const GRADS: Record<string, [string, string]> = {
  cow: ["#7FA08B", "#4E7561"],
  sheep: ["#C4B295", "#94805F"],
  horse: ["#A98F76", "#7A5F49"],
  bird: ["#D9A76A", "#AE7C3E"],
  rabbit: ["#B3A8C6", "#867AA1"],
  pet: ["#8FA7BF", "#5E7A98"],
  bee: ["#E0B54D", "#BB8D2C"],
  feed: ["#C6B675", "#A08F41"],
};

export function grad(cat: string, i: number) {
  const g = GRADS[cat] ?? GRADS.cow;
  const a = [160, 25, 295, 205][i % 4];
  return `linear-gradient(${a}deg,${i % 2 ? g[1] : g[0]},${i % 2 ? g[0] : g[1]})`;
}

// ---- Xizmatlar (Services) ----
export type ServiceCatId =
  | "transport" | "delivery" | "vet" | "shear" | "breeding" | "equipment";

export const SERVICE_CATS: { id: ServiceCatId; label: string }[] = [
  { id: "transport", label: "Yuk tashish" },
  { id: "delivery", label: "Yem yetkazish" },
  { id: "vet", label: "Veterinar" },
  { id: "shear", label: "Jun qirqish" },
  { id: "breeding", label: "Naslchilik" },
  { id: "equipment", label: "Jihoz ijarasi" },
];

// Tarif birligi (narx nimaga nisbatan) — boʻsh = qatʼiy narx
export const PRICE_UNITS = ["", "km", "soat", "kun", "bosh", "oy"] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

export const SERVICE_GRADS: Record<ServiceCatId, [string, string]> = {
  transport: ["#6E93B8", "#3E6488"],
  delivery: ["#C6B675", "#A08F41"],
  vet: ["#7FA08B", "#4E7561"],
  shear: ["#B3A8C6", "#867AA1"],
  breeding: ["#D19A9A", "#A96A6A"],
  equipment: ["#A98F76", "#7A5F49"],
};

export function sgrad(cat: string, i: number) {
  const g = SERVICE_GRADS[cat as ServiceCatId] ?? SERVICE_GRADS.transport;
  const a = [160, 25, 295, 205][i % 4];
  return `linear-gradient(${a}deg,${i % 2 ? g[1] : g[0]},${i % 2 ? g[0] : g[1]})`;
}

export const CURRENCY = "soʻm";

// Tariflar (soʻm)
export const BOOST_PRICE = 50_000;
export const TOPUP_MIN = 10_000;
export const TOPUP_MAX = 10_000_000;
