"use client";

import { Phone } from "lucide-react";
import type { ServiceDTO } from "@/lib/types";
import { fmtTariff } from "@/lib/format";
import { SERVICE_CATS, type ServiceCatId } from "@/lib/constants";
import ServiceIcon from "./ServiceIcon";
import MediaFill from "./MediaFill";

function CatChip({ cat, small }: { cat: string; small?: boolean }) {
  const label = SERVICE_CATS.find((c) => c.id === (cat as ServiceCatId))?.label ?? "Xizmat";
  const cls = small
    ? "gap-1 rounded-md px-[6px] py-[2px] text-[9.5px]"
    : "gap-[5px] rounded-[7px] px-2 py-[3px] text-[10.5px]";
  return (
    <span className={`absolute left-2 top-2 flex items-center bg-[rgba(20,26,22,.62)] font-extrabold tracking-[.03em] text-white backdrop-blur-[3px] ${cls}`}>
      <ServiceIcon cat={cat} size={small ? 11 : 13} color="#fff" strokeWidth={2.2} />
      {label}
    </span>
  );
}

export default function ServicesCard({
  service,
  onOpen,
  view = "grid",
  currency,
}: {
  service: ServiceDTO;
  onOpen: () => void;
  view?: "grid" | "list";
  currency?: string;
}) {
  if (view === "list") {
    return (
      <article
        onClick={onOpen}
        className="group flex cursor-pointer overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_1px_2px_rgba(23,36,32,.05)] transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_10px_22px_-10px_rgba(23,36,32,.2)]"
      >
        <div className="relative h-[104px] w-[130px] flex-none overflow-hidden bg-[#E7E4DB] md:h-[128px] md:w-[176px]">
          <MediaFill
            kind="service"
            category={service.category}
            images={service.media}
            iconSize={46}
            playBadgeSize={30}
            className="transition-transform duration-[400ms] ease-[ease] group-hover:scale-[1.07]"
          />
          <CatChip cat={service.category} small />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-[3px] px-[13px] py-[10px]">
          <div className="text-[15px] font-extrabold tracking-[-.2px] text-primary md:text-[15.5px]">
            {fmtTariff(service.price, service.priceUnit, currency)}
          </div>
          <div className="line-clamp-2 text-[13px] font-medium leading-[1.35] text-body2 md:text-[13.5px]">
            {service.title}
          </div>
          <div className="mt-[2px] text-xs font-semibold text-muted2">
            {service.region} • {service.timeLabel}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={onOpen}
      className="group relative cursor-pointer overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_1px_2px_rgba(23,36,32,.05)] transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_12px_26px_-10px_rgba(23,36,32,.2)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#E7E4DB]">
        <MediaFill
          kind="service"
          category={service.category}
          images={service.media}
          iconSize={80}
          className="transition-transform duration-[400ms] ease-[ease] group-hover:scale-[1.07]"
        />
        <CatChip cat={service.category} />
      </div>
      <div className="px-[13px] pb-[13px] pt-[11px]">
        <div className="text-[16px] font-extrabold tracking-[-.2px] text-primary">
          {fmtTariff(service.price, service.priceUnit, currency)}
        </div>
        <div className="mb-2 mt-[5px] line-clamp-2 min-h-[36px] text-[13.5px] font-medium leading-[1.35] text-body2">
          {service.title}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-muted2">
            {service.region}
          </span>
          <span className="flex flex-none items-center gap-1 text-[11.5px] font-bold text-muted">
            <Phone size={12} strokeWidth={2.4} />
            {service.provider.name.split(" ")[0]}
          </span>
        </div>
      </div>
    </article>
  );
}
