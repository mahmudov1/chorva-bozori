import { CURRENCY } from "./constants";

export function fmtPrice(price: number, currency: string = CURRENCY) {
  if (!price) return "Kelishiladi";
  return String(price).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + currency;
}

// Xizmat tarifi: 0 → "Kelishiladi", aks holda narx + (bor boʻlsa) birlik: "/ km"
export function fmtTariff(price: number, unit: string = "", currency: string = CURRENCY) {
  if (!price) return "Kelishiladi";
  const base = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + currency;
  return unit ? `${base} / ${unit}` : base;
}

export function fmtAmount(n: number) {
  const sign = n < 0 ? "-" : "+";
  return sign + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function fmtSum(n: number) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function timeLabel(iso: string | Date) {
  const d = new Date(iso);
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (diffDays <= 0) return `Bugun, ${hm}`;
  if (diffDays === 1) return `Kecha, ${hm}`;
  return `${d.getDate()}-${MONTHS[d.getMonth()]}`;
}

export function dateLabel(iso: string | Date) {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
}
