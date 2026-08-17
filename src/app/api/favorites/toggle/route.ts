import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  let body: { listingId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }
  const listingId = body.listingId ?? "";

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });

  // Atomik toggle: parallel soʻrovlarda ham 500 bermaydi
  const removed = await prisma.favorite.deleteMany({
    where: { userId: me.id, listingId },
  });
  let saved: boolean;
  if (removed.count > 0) {
    saved = false;
  } else {
    try {
      await prisma.favorite.create({ data: { userId: me.id, listingId } });
    } catch {
      // P2002: parallel soʻrov allaqachon yaratgan — natija baribir "saqlangan"
    }
    saved = true;
  }

  const count = await prisma.favorite.count({ where: { userId: me.id } });
  return NextResponse.json({ saved, count });
}
