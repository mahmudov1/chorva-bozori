import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const REASONS = [
  "Aldamchilik / firibgarlik",
  "Notoʻgʻri maʼlumot",
  "Sotilib boʻlgan",
  "Taqiqlangan tovar",
  "Boshqa sabab",
];

export async function POST(req: NextRequest) {
  let body: { listingId?: string; reason?: string; comment?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const listingId = body.listingId ?? "";
  const reason = body.reason ?? "";
  const comment = (body.comment ?? "").trim().slice(0, 500);

  if (!REASONS.includes(reason)) {
    return NextResponse.json({ error: "Sababni tanlang" }, { status: 400 });
  }
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });

  await prisma.report.create({ data: { listingId, reason, comment } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
