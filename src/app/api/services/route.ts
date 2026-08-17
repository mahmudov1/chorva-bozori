import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { serializeService, premiumFirst } from "@/lib/serialize";
import { REGIONS } from "@/lib/constants";
import { validateServiceBody, type ServiceBody } from "@/lib/service-validation";

function numParam(v: string | null, fallback: number) {
  if (v === null || v.trim() === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().toLowerCase();
  const cat = sp.get("cat") ?? "all";
  const region = sp.get("region") ?? "";
  const provider = (sp.get("provider") ?? "").trim();
  const limit = Math.min(Math.max(Math.floor(numParam(sp.get("limit"), 100)), 1), 100);
  const offset = Math.max(Math.floor(numParam(sp.get("offset"), 0)), 0);

  const where: Record<string, unknown> = { status: "active" };
  if (cat !== "all") where.category = cat;
  if (region && region !== REGIONS[0]) where.region = region;
  if (provider) where.provider = { tgUsername: provider };

  let rows = await prisma.service.findMany({ where, include: { provider: true } });
  if (q) rows = rows.filter((s) => s.title.toLowerCase().includes(q));
  rows = premiumFirst(rows);

  const total = rows.length;
  const page = rows.slice(offset, offset + limit);
  return NextResponse.json({ total, services: page.map(serializeService) });
}

export async function POST(req: NextRequest) {
  let body: ServiceBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const v = validateServiceBody(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { title, price, priceUnit, category, region, description, media } = v.data;

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  // Navbatdagi XZ-#### id; parallel soʻrovlar toʻqnashsa (P2002) keyingi raqam bilan qayta uriniladi
  const ids = await prisma.service.findMany({ select: { id: true } });
  const next = ids.reduce((m, { id }) => {
    const n = Number(id.replace("XZ-", ""));
    return Number.isFinite(n) && n > m ? n : m;
  }, 2000) + 1;

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const created = await prisma.service.create({
        data: {
          id: `XZ-${next + attempt}`,
          title,
          price,
          priceUnit,
          category,
          region,
          description,
          media: JSON.stringify(media),
          status: "active",
          providerId: me.id,
        },
        include: { provider: true },
      });
      return NextResponse.json({ service: serializeService(created) }, { status: 201 });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  return NextResponse.json(
    { error: "Xizmat yaratilmadi, qayta urinib koʻring" },
    { status: 500 }
  );
}
