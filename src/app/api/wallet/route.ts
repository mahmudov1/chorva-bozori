import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { TOPUP_MIN, TOPUP_MAX } from "@/lib/constants";

export async function GET() {
  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const transactions = await prisma.transaction.findMany({
    where: { userId: me.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({
    balance: me.balance,
    transactions: transactions.map((t) => ({
      id: t.id,
      amount: t.amount,
      type: t.type,
      note: t.note,
      createdAt: t.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  let body: { amount?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const amount = Math.floor(Number(body.amount) || 0);
  if (!Number.isSafeInteger(amount) || amount < TOPUP_MIN || amount > TOPUP_MAX) {
    return NextResponse.json(
      { error: `Summa ${TOPUP_MIN.toLocaleString()} – ${TOPUP_MAX.toLocaleString()} soʻm oraligʻida boʻlsin` },
      { status: 400 }
    );
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  if (!me) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 500 });

  const [user] = await prisma.$transaction([
    prisma.user.update({ where: { id: me.id }, data: { balance: { increment: amount } } }),
    prisma.transaction.create({
      data: { userId: me.id, amount, type: "topup", note: "Balansni toʻldirish (demo)" },
    }),
  ]);

  return NextResponse.json({ balance: user.balance });
}
