// Eʼlon xususiyatlari ([label, value] juftliklari) uchun umumiy validatsiya
// va filtr ustunlarini (gender/vaccinated) hisoblash

export function sanitizeParams(raw: unknown): [string, string][] | null {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > 10) return null;
  const out: [string, string][] = [];
  for (const p of raw) {
    if (!Array.isArray(p) || p.length !== 2) return null;
    const [l, v] = p;
    if (typeof l !== "string" || typeof v !== "string") return null;
    const label = l.trim();
    const value = v.trim();
    if (!label || !value) continue;
    if (label.length > 40 || value.length > 60) return null;
    out.push([label, value]);
  }
  return out;
}

export function genderOf(params: [string, string][]): string | null {
  const p = params.find((x) => x[0] === "Jinsi");
  if (!p) return null;
  if (p[1].includes("Urg")) return "u";
  if (p[1].includes("Erkak") || p[1].includes("Ayg")) return "e";
  return null;
}

export function vaccinatedOf(params: [string, string][]): boolean {
  const p = params.find((x) => x[0] === "Emlangan");
  return !!p && p[1] !== "Yoʻq";
}
