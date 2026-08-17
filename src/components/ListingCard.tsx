"use client";

import { Heart } from "lucide-react";
import type { ListingDTO } from "@/lib/types";
import { fmtPrice } from "@/lib/format";
import MediaFill from "./MediaFill";

function Badges({ listing, small }: { listing: ListingDTO; small?: boolean }) {
  const cls = small
    ? "rounded-md px-[6px] py-[2px] text-[9.5px]"
    : "rounded-[7px] px-2 py-[3px] text-[10.5px]";
  return (
    <div className="absolute left-2 top-2 flex gap-[5px]">
      {listing.badge === "top" && (
        <span className={`${cls} bg-[#FFB020] font-extrabold tracking-[.05em] text-[#2A1D00]`}>
          TOP
        </span>
      )}
      {listing.badge === "zot" && (
        <span className={`${cls} bg-primary font-extrabold tracking-[.05em] text-white`}>
          ZOTDOR
        </span>
      )}
    </div>
  );
}

export default function ListingCard({
  listing,
  saved,
  onOpen,
  onFav,
  view = "grid",
  currency,
}: {
  listing: ListingDTO;
  saved: boolean;
  onOpen: () => void;
  onFav: () => void;
  view?: "grid" | "list";
  currency?: string;
}) {
  const favBtn = (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onFav();
      }}
      aria-label={saved ? "Saqlanganlardan olib tashlash" : "Saqlash"}
      className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[rgba(255,255,255,.84)] shadow-[0_1px_4px_rgba(0,0,0,.14)] backdrop-blur-[6px] transition-all duration-150 hover:bg-white active:scale-[.88]"
    >
      <Heart
        size={18}
        strokeWidth={2}
        stroke={saved ? "#E5484D" : "#3A453E"}
        fill={saved ? "#E5484D" : "none"}
      />
    </button>
  );

  if (view === "list") {
    return (
      <article
        onClick={onOpen}
        className="group flex cursor-pointer overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_1px_2px_rgba(23,36,32,.05)] transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_10px_22px_-10px_rgba(23,36,32,.2)]"
      >
        <div className="relative h-[104px] w-[130px] flex-none overflow-hidden bg-[#E7E4DB] md:h-[128px] md:w-[176px]">
          <MediaFill
            category={listing.category}
            images={listing.images}
            iconSize={46}
            className="transition-transform duration-[400ms] ease-[ease] group-hover:scale-[1.07]"
          />
          <Badges listing={listing} small />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-[3px] px-[13px] py-[10px]">
          <div className="text-[16px] font-extrabold tracking-[-.2px] md:text-[16.5px]">
            {fmtPrice(listing.price, currency)}
          </div>
          <div className="line-clamp-2 text-[13px] font-medium leading-[1.35] text-body2 md:text-[13.5px]">
            {listing.title}
          </div>
          <div className="mt-[2px] text-xs font-semibold text-muted2">
            {listing.region} • {listing.timeLabel}
          </div>
        </div>
        <div className="flex-none self-start p-[10px]">{favBtn}</div>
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
          category={listing.category}
          images={listing.images}
          iconSize={82}
          className="transition-transform duration-[400ms] ease-[ease] group-hover:scale-[1.07]"
        />
        <Badges listing={listing} />
        <div className="absolute right-2 top-2">{favBtn}</div>
      </div>
      <div className="px-[13px] pb-[13px] pt-[11px]">
        <div className="text-[16.5px] font-extrabold tracking-[-.2px]">
          {fmtPrice(listing.price, currency)}
        </div>
        <div className="mb-2 mt-[5px] line-clamp-2 min-h-[36px] text-[13.5px] font-medium leading-[1.35] text-body2">
          {listing.title}
        </div>
        <div className="text-xs font-semibold text-muted2">
          {listing.region} • {listing.timeLabel}
        </div>
      </div>
    </article>
  );
}
