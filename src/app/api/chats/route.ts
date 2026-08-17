import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const convos = await prisma.conversation.findMany({
    where: { buyerId: me.id },
    include: {
      seller: true,
      listing: true,
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  const unreadCounts = await prisma.message.groupBy({
    by: ["conversationId"],
    where: { conversation: { buyerId: me.id }, fromMe: false, read: false },
    _count: { id: true },
  });
  const unreadMap = new Map(unreadCounts.map((u) => [u.conversationId, u._count.id]));

  const conversations = convos.map((c) => ({
    id: c.id,
    seller: {
      name: c.seller.name,
      tgUsername: c.seller.tgUsername,
      verified: c.seller.verified,
    },
    listing: c.listing
      ? {
          id: c.listing.id,
          title: c.listing.title,
          category: c.listing.category,
          images: (() => {
            try {
              return JSON.parse(c.listing.images) as string[];
            } catch {
              return [];
            }
          })(),
        }
      : null,
    lastMessage: c.messages[0]
      ? {
          id: c.messages[0].id,
          fromMe: c.messages[0].fromMe,
          text: c.messages[0].text,
          createdAt: c.messages[0].createdAt.toISOString(),
        }
      : null,
    unread: unreadMap.get(c.id) ?? 0,
    updatedAt: c.updatedAt.toISOString(),
  }));

  return NextResponse.json({
    conversations,
    unreadTotal: conversations.reduce((a, c) => a + c.unread, 0),
  });
}

export async function POST(req: NextRequest) {
  let body: { sellerTg?: string; listingId?: string; text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const sellerTg = (body.sellerTg ?? "").trim();
  const listingId = (body.listingId ?? "").trim() || null;
  const text = (body.text ?? "").trim();

  if (!text || text.length > 1000) {
    return NextResponse.json({ error: "Xabar matni 1–1000 belgi boʻlsin" }, { status: 400 });
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const seller = await prisma.user.findUnique({ where: { tgUsername: sellerTg } });
  if (!seller) return NextResponse.json({ error: "Sotuvchi topilmadi" }, { status: 404 });
  if (seller.id === me.id) {
    return NextResponse.json({ error: "Oʻzingizga xabar yozib boʻlmaydi" }, { status: 400 });
  }
  if (listingId) {
    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });
  }

  let convo = await prisma.conversation.findFirst({
    where: { buyerId: me.id, sellerId: seller.id, listingId },
  });
  if (!convo) {
    convo = await prisma.conversation.create({
      data: { buyerId: me.id, sellerId: seller.id, listingId },
    });
  }

  await prisma.$transaction([
    prisma.message.create({
      data: { conversationId: convo.id, fromMe: true, text },
    }),
    prisma.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } }),
  ]);

  return NextResponse.json({ conversationId: convo.id }, { status: 201 });
}
