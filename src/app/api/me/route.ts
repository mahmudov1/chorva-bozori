import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { serializeListing, serializeSeller } from "@/lib/serialize";
import { approvePendingListings } from "@/lib/moderation";

export async function GET() {
  await approvePendingListings();

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const [favorites, myAds] = await Promise.all([
    prisma.favorite.findMany({ where: { userId: me.id }, select: { listingId: true } }),
    prisma.listing.findMany({
      where: { sellerId: me.id },
      include: { seller: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    user: serializeSeller(me),
    balance: me.balance,
    favoriteIds: favorites.map((f) => f.listingId),
    myAds: myAds.map(serializeListing),
    stats: {
      active: myAds.filter((l) => l.status === "active").length,
      views: myAds.reduce((a, l) => a + l.views, 0),
      rating: me.rating,
    },
  });
}

export async function PUT(req: NextRequest) {
  let body: { name?: string; phone?: string; tgUsername?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const name = (body.name ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const tgUsername = (body.tgUsername ?? "").trim().replace(/^@/, "");

  if (name.length < 2 || name.length > 60) {
    return NextResponse.json({ error: "Ism 2–60 belgi boʻlsin" }, { status: 400 });
  }
  if (!/^\+?[\d\s\-()]{7,20}$/.test(phone)) {
    return NextResponse.json({ error: "Telefon raqam notoʻgʻri" }, { status: 400 });
  }
  if (!/^[A-Za-z0-9_]{3,32}$/.test(tgUsername)) {
    return NextResponse.json(
      { error: "Username 3–32 belgi: lotin harflari, raqam va _" },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.user.update({
      where: { id: me.id },
      data: { name, phone, tgUsername },
    });
    return NextResponse.json({ user: serializeSeller(updated) });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return NextResponse.json({ error: "Bu username band" }, { status: 400 });
    }
    throw e;
  }
}
