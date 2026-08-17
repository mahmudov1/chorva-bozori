import Marketplace from "@/components/Marketplace";
import { CATS, REGIONS, type CategoryId } from "@/lib/constants";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string; region?: string }>;
}) {
  const sp = await searchParams;
  const cat = CATS.some((c) => c.id === sp.cat) ? (sp.cat as CategoryId) : "all";
  const region = REGIONS.includes(sp.region as (typeof REGIONS)[number])
    ? (sp.region as string)
    : REGIONS[0];
  return <Marketplace initialQ={sp.q ?? ""} initialCat={cat} initialRegion={region} />;
}
