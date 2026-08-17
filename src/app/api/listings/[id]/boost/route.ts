import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { BOOST_PRICE } from "@/lib/constants";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const listing = await prisma.listing.findUnique({ where: { id } });

  if (!listing) return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });
  if (!me || listing.sellerId !== me.id) {
    return NextResponse.json({ error: "Bu eʼlon sizniki emas" }, { status: 403 });
  }
  if (listing.status !== "active") {
    return NextResponse.json(
      { error: "Avval eʼlon moderatsiyadan oʻtishi kerak" },
      { status: 400 }
    );
  }
  if (listing.badge === "top") {
    return NextResponse.json({ error: "Bu eʼlon allaqachon TOPda" }, { status: 400 });
  }
  if (me.balance < BOOST_PRICE) {
    return NextResponse.json(
      { error: "Balans yetarli emas", needTopup: true, balance: me.balance },
      { status: 402 }
    );
  }

  // Balansdan yechish + badge + tranzaksiya — bitta atomik operatsiya
  const [user] = await prisma.$transaction([
    prisma.user.update({
      where: { id: me.id },
      data: { balance: { decrement: BOOST_PRICE } },
    }),
    prisma.listing.update({ where: { id }, data: { badge: "top" } }),
    prisma.transaction.create({
      data: {
        userId: me.id,
        amount: -BOOST_PRICE,
        type: "boost",
        note: `${listing.id} — TOPga chiqarish`,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, balance: user.balance });
}
