import { Truck, Wheat, Stethoscope, Scissors, HeartHandshake, Tractor, type LucideProps } from "lucide-react";
import type { ServiceCatId } from "@/lib/constants";

const MAP: Record<ServiceCatId, React.ComponentType<LucideProps>> = {
  transport: Truck,
  delivery: Wheat,
  vet: Stethoscope,
  shear: Scissors,
  breeding: HeartHandshake,
  equipment: Tractor,
};

// Xizmat kategoriyasi ikonkasi (Lucide). Notoʻgʻri kategoriyada Truck.
export default function ServiceIcon({
  cat,
  size = 16,
  ...rest
}: { cat: string; size?: number } & Omit<LucideProps, "size">) {
  const Icon = MAP[cat as ServiceCatId] ?? Truck;
  return <Icon size={size} {...rest} />;
}
