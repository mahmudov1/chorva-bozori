import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { serializeListing, premiumFirst } from "@/lib/serialize";
import { REGIONS } from "@/lib/constants";
import { genderOf, vaccinatedOf } from "@/lib/params";
import { approvePendingListings } from "@/lib/moderation";
import { validateListingBody, type ListingBody } from "@/lib/listing-validation";

function numParam(v: string | null, fallback: number) {
  if (v === null || v.trim() === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export async function GET(req: NextRequest) {
  await approvePendingListings();

  const sp = req.nextUrl.searchParams;
  const q = (sp.get("q") ?? "").trim().toLowerCase();
  const cat = sp.get("cat") ?? "all";
  const region = sp.get("region") ?? "";
  const seller = (sp.get("seller") ?? "").trim();
  const min = numParam(sp.get("min"), 0);
  const max = numParam(sp.get("max"), Infinity);
  const gender = sp.get("gender") ?? "all";
  const vaccinated = sp.get("vaccinated") === "1";
  const saved = sp.get("saved") === "1";
  const limit = Math.min(Math.max(Math.floor(numParam(sp.get("limit"), 100)), 1), 100);
  const offset = Math.max(Math.floor(numParam(sp.get("offset"), 0)), 0);

  const where: Record<string, unknown> = { status: "active" };
  if (cat !== "all") where.category = cat;
  if (region && region !== REGIONS[0]) where.region = region;
  if (seller) where.seller = { tgUsername: seller };
  if (gender === "e" || gender === "u") where.gender = gender;
  if (vaccinated) where.vaccinated = true;
  if (saved) {
    const me = await prisma.user.findFirst({ where: { isMe: true } });
    where.favorites = { some: { userId: me?.id ?? "" } };
  }

  let rows = await prisma.listing.findMany({ where, include: { seller: true } });
  rows = rows.filter((l) => l.price >= min && l.price <= max);
  if (q) rows = rows.filter((l) => l.title.toLowerCase().includes(q));
  rows = premiumFirst(rows);

  const total = rows.length;
  const page = rows.slice(offset, offset + limit);
  return NextResponse.json({ total, listings: page.map(serializeListing) });
}

export async function POST(req: NextRequest) {
  let body: ListingBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const v = validateListingBody(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { title, price, category, region, description, images, params } = v.data;

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  // Navbatdagi CH-#### id; parallel soʻrovlar toʻqnashsa (P2002) keyingi raqam bilan qayta uriniladi
  const ids = await prisma.listing.findMany({ select: { id: true } });
  const next = ids.reduce((m, { id }) => {
    const n = Number(id.replace("CH-", ""));
    return Number.isFinite(n) && n > m ? n : m;
  }, 1100) + 1;

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const created = await prisma.listing.create({
        data: {
          id: `CH-${next + attempt}`,
          title,
          price,
          category,
          region,
          description,
          params: JSON.stringify(params),
          images: JSON.stringify(images),
          status: "moderation",
          gender: genderOf(params),
          vaccinated: vaccinatedOf(params),
          sellerId: me.id,
        },
        include: { seller: true },
      });
      return NextResponse.json({ listing: serializeListing(created) }, { status: 201 });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue;
      throw e;
    }
  }
  return NextResponse.json(
    { error: "Eʼlon yaratilmadi, qayta urinib koʻring" },
    { status: 500 }
  );
}
