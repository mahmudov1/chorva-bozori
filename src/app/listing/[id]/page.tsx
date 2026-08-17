import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import Marketplace from "@/components/Marketplace";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const listing = await prisma.listing.findUnique({
    where: { id: decodeURIComponent(id) },
    select: { title: true },
  });
  return listing
    ? { title: `${listing.title} — Chorva Bozori` }
    : { title: "Eʼlon topilmadi — Chorva Bozori" };
}

export default async function ListingPage({ params }: Params) {
  const { id } = await params;
  const decoded = decodeURIComponent(id);
  const listing = await prisma.listing.findUnique({
    where: { id: decoded },
    select: { id: true },
  });
  if (!listing) notFound();
  return <Marketplace initialListingId={decoded} />;
}
