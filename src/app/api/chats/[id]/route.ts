import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Demo avto-javoblar: sotuvchi bir necha soniyada "javob beradi"
const AUTO_REPLIES = [
  "Assalomu alaykum! Ha, eʼlon hali dolzarb, sotuvda bor.",
  "Narxda ozgina kelishsa boʻladi. Qachon koʻrgani kelasiz?",
  "Manzilni yuboraman, xohlagan paytingiz kelib koʻrishingiz mumkin.",
  "Yaxshi, kelishdik. Savollaringiz boʻlsa bemalol yozavering!",
];
const REPLY_DELAY_MS = 2000;

async function maybeAutoReply(conversationId: string) {
  const last = await prisma.message.findFirst({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
  });
  if (!last || !last.fromMe) return;
  if (Date.now() - last.createdAt.getTime() < REPLY_DELAY_MS) return;

  const sellerMsgCount = await prisma.message.count({
    where: { conversationId, fromMe: false },
  });
  await prisma.$transaction([
    prisma.message.create({
      data: {
        conversationId,
        fromMe: false,
        text: AUTO_REPLIES[sellerMsgCount % AUTO_REPLIES.length],
      },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    }),
  ]);
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const convo = await prisma.conversation.findUnique({
    where: { id },
    include: { seller: true, listing: true },
  });
  if (!convo || !me || convo.buyerId !== me.id) {
    return NextResponse.json({ error: "Suhbat topilmadi" }, { status: 404 });
  }

  await maybeAutoReply(id);
  await prisma.message.updateMany({
    where: { conversationId: id, fromMe: false, read: false },
    data: { read: true },
  });

  const messages = await prisma.message.findMany({
    where: { conversationId: id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    conversation: {
      id: convo.id,
      seller: {
        name: convo.seller.name,
        tgUsername: convo.seller.tgUsername,
        verified: convo.seller.verified,
      },
      listing: convo.listing
        ? { id: convo.listing.id, title: convo.listing.title, category: convo.listing.category }
        : null,
    },
    messages: messages.map((m) => ({
      id: m.id,
      fromMe: m.fromMe,
      text: m.text,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  if (!text || text.length > 1000) {
    return NextResponse.json({ error: "Xabar matni 1–1000 belgi boʻlsin" }, { status: 400 });
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const convo = await prisma.conversation.findUnique({ where: { id } });
  if (!convo || !me || convo.buyerId !== me.id) {
    return NextResponse.json({ error: "Suhbat topilmadi" }, { status: 404 });
  }

  const [message] = await prisma.$transaction([
    prisma.message.create({ data: { conversationId: id, fromMe: true, text } }),
    prisma.conversation.update({ where: { id }, data: { updatedAt: new Date() } }),
  ]);

  return NextResponse.json(
    {
      message: {
        id: message.id,
        fromMe: true,
        text: message.text,
        createdAt: message.createdAt.toISOString(),
      },
    },
    { status: 201 }
  );
}
