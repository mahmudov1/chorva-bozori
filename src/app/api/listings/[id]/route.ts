import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { serializeListing, premiumFirst } from "@/lib/serialize";
import { genderOf, vaccinatedOf } from "@/lib/params";
import { validateListingBody, type ListingBody } from "@/lib/listing-validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { seller: true },
  });
  if (!listing) {
    return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });
  }

  if (req.nextUrl.searchParams.get("peek") !== "1") {
    await prisma.listing.update({ where: { id }, data: { views: { increment: 1 } } });
    listing.views += 1;
  }

  const similarRows = await prisma.listing.findMany({
    where: { category: listing.category, id: { not: id }, status: "active" },
    include: { seller: true },
  });
  const similar = premiumFirst(similarRows).slice(0, 4);

  return NextResponse.json({
    listing: { ...serializeListing(listing), similar: similar.map(serializeListing) },
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let body: ListingBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Notoʻgʻri soʻrov" }, { status: 400 });
  }

  const me = await prisma.user.findFirst({ where: { isMe: true } });
  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing) return NextResponse.json({ error: "Eʼlon topilmadi" }, { status: 404 });
  if (!me || listing.sellerId !== me.id) {
    return NextResponse.json({ error: "Bu eʼlon sizniki emas" }, { status: 403 });
  }

  const v = validateListingBody(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const { title, price, category, region, description, images, params: prms } = v.data;

  const updated = await prisma.listing.update({
    where: { id },
    data: {
      title,
      price,
      category,
      region,
      description,
      images: JSON.stringify(images),
      params: JSON.stringify(prms),
      gender: genderOf(prms),
      vaccinated: vaccinatedOf(prms),
    },
    include: { seller: true },
  });
  return NextResponse.json({ listing: serializeListing(updated) });
}

export async function DELETE(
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
  await prisma.listing.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
