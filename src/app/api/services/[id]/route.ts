import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeService, premiumFirst } from "@/lib/serialize";
import { validateServiceBody, type ServiceBody } from "@/lib/service-validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const service = await prisma.service.findUnique({
    where: { id },
    include: { provider: true },
  });
  if (!service) {
    return NextResponse.json({ error: "Xizmat topilmadi" }, { status: 404 });
  }

  if (req.nextUrl.searchParams.get("peek") !== "1") {
    await prisma.service.update({ where: { id }, data: { views: { increment: 1 } } });
    service.views += 1;
  }

  const similarRows = await prisma.service.findMany({
    where: { category: service.category, id: { not: id }, status: "active" },
    include: { provider: true },
  });
  const similar = premiumFirst(similarRows).slice(0, 4);

  return NextResponse.json({
    service: { ...serializeService(service), similar: similar.map(serializeService) },
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let body: ServiceBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) return NextResponse.json({ error: "Xizmat topilmadi" }, { status: 404 });
  if (!me || service.providerId !== me.id) {
    return NextResponse.json({ error: "Bu xizmat sizniki emas" }, { status: 403 });
  }

  const v = validateServiceBody(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { title, price, priceUnit, category, region, description, media } = v.data;

  const updated = await prisma.service.update({
    where: { id },
    data: {
      title,
      price,
      priceUnit,
      category,
      region,
      description,
      media: JSON.stringify(media),
    },
    include: { provider: true },
  });
  return NextResponse.json({ service: serializeService(updated) });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) return NextResponse.json({ error: "Xizmat topilmadi" }, { status: 404 });
  if (!me || service.providerId !== me.id) {
    return NextResponse.json({ error: "Bu xizmat sizniki emas" }, { status: 403 });
  }
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
