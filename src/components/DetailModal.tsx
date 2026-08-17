"use client";

import { useEffect, useState } from "react";
import { Heart, X, ChevronLeft, ChevronRight, Send, Phone, Star, BadgeCheck, MessageCircle, Maximize2 } from "lucide-react";
import type { ListingDetailDTO } from "@/lib/types";
import { fmtPrice } from "@/lib/format";
import { grad } from "@/lib/constants";
import { isVideo } from "@/lib/media";
import MediaFill from "./MediaFill";
import Lightbox from "./Lightbox";
import ReportModal from "./ReportModal";

export default function DetailModal({
  listing,
  saved,
  onFav,
  onClose,
  onOpenSimilar,
  onChat,
  currency,
  flash,
}: {
  listing: ListingDetailDTO;
  saved: boolean;
  onFav: () => void;
  onClose: () => void;
  onOpenSimilar: (id: string) => void;
  onChat?: () => void;
  currency?: string;
  flash: (msg: string) => void;
}) {
  const [gi, setGi] = useState(0);
  const [phoneShown, setPhoneShown] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const galCount = listing.images.length > 0 ? listing.images.length : 4;
  const hasImg = listing.images.length > 0;
  const current = hasImg ? listing.images[gi % listing.images.length] : null;
  const currentIsVideo = current ? isVideo(current) : false;

  useEffect(() => {
    // Shikoyat modali yoki laytboks ochiq boʻlsa, Esc/strelkalar faqat ularga tegishli
    if (reportOpen || lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setGi((g) => (g + 1) % galCount);
      if (e.key === "ArrowLeft") setGi((g) => (g - 1 + galCount) % galCount);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [galCount, onClose, reportOpen, lightbox]);

  const closeIfSelf = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const s = listing.seller;

  return (
    <div
      onClick={closeIfSelf}
      className="anim-fade fixed inset-0 z-[80] overflow-y-auto bg-[rgba(20,26,22,.55)] backdrop-blur-[3px]"
    >
      <div
        onClick={closeIfSelf}
        className="anim-up mx-auto flex max-w-[1080px] flex-wrap items-start gap-4 p-[12px_10px_46px] md:p-[26px_14px_46px]"
      >
        {/* Chap: media + kontent */}
        <div className="min-w-0 flex-[1_1_540px] overflow-hidden rounded-[18px] border border-line bg-white">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#E7E4DB]">
            {/* Rasm boʻlsa — ustiga bosilganda laytboks (tugmalar tagida turadi) */}
            {hasImg && !currentIsVideo && (
              <button
                onClick={() => setLightbox(true)}
                aria-label="Rasmni kattalashtirish"
                className="absolute inset-0 z-[1] cursor-zoom-in"
              />
            )}
            <MediaFill category={listing.category} images={listing.images} index={gi} iconSize={118} strokeWidth={1.3} iconOpacity={0.5} videoControls={currentIsVideo && !lightbox} showPlayBadge={false} className="transition-all duration-[250ms]" />
            <div className="absolute left-[10px] top-[10px] z-[2] flex gap-[5px]">
              {listing.badge === "top" && (
                <span className="rounded-[7px] bg-[#FFB020] px-[9px] py-1 text-[11px] font-extrabold tracking-[.05em] text-[#2A1D00]">TOP</span>
              )}
              {listing.badge === "zot" && (
                <span className="rounded-[7px] bg-primary px-[9px] py-1 text-[11px] font-extrabold tracking-[.05em] text-white">ZOTDOR</span>
              )}
            </div>
            <div className="absolute right-[10px] top-[10px] z-[2] flex gap-2">
              {hasImg && (
                <button
                  onClick={() => setLightbox(true)}
                  aria-label="Toʻliq ekran"
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[rgba(255,255,255,.86)] shadow-[0_1px_5px_rgba(0,0,0,.16)] backdrop-blur-[6px] transition-all duration-150 hover:bg-white active:scale-90"
                >
                  <Maximize2 size={17} strokeWidth={2.2} className="text-ink" />
                </button>
              )}
              <button
                onClick={onFav}
                aria-label="Saqlash"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[rgba(255,255,255,.86)] shadow-[0_1px_5px_rgba(0,0,0,.16)] backdrop-blur-[6px] transition-all duration-150 active:scale-90"
              >
                <Heart size={19} strokeWidth={2} stroke={saved ? "#E5484D" : "#3A453E"} fill={saved ? "#E5484D" : "none"} />
              </button>
              <button
                onClick={onClose}
                aria-label="Yopish"
                className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[rgba(255,255,255,.86)] shadow-[0_1px_5px_rgba(0,0,0,.16)] backdrop-blur-[6px] transition-all duration-150 hover:bg-white active:scale-90"
              >
                <X size={17} strokeWidth={2.4} className="text-ink" />
              </button>
            </div>
            <button
              onClick={() => setGi((g) => (g - 1 + galCount) % galCount)}
              aria-label="Oldingi rasm"
              className="absolute left-[10px] top-1/2 z-[2] flex h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,.86)] shadow-[0_1px_5px_rgba(0,0,0,.16)] backdrop-blur-[6px] transition-colors duration-150 hover:bg-white"
            >
              <ChevronLeft size={19} strokeWidth={2.4} className="text-ink" />
            </button>
            <button
              onClick={() => setGi((g) => (g + 1) % galCount)}
              aria-label="Keyingi rasm"
              className="absolute right-[10px] top-1/2 z-[2] flex h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(255,255,255,.86)] shadow-[0_1px_5px_rgba(0,0,0,.16)] backdrop-blur-[6px] transition-colors duration-150 hover:bg-white"
            >
              <ChevronRight size={19} strokeWidth={2.4} className="text-ink" />
            </button>
            <span className="pointer-events-none absolute bottom-[10px] right-3 z-[2] rounded-[7px] bg-[rgba(20,28,24,.6)] px-[9px] py-[3px] text-[11.5px] font-semibold text-white backdrop-blur-[4px]">
              {gi + 1} / {galCount}
            </span>
          </div>

          <div className="flex gap-2 px-[14px] pt-3">
            {Array.from({ length: galCount }, (_, i) => (
              <button
                key={i}
                onClick={() => setGi(i)}
                aria-label={`Rasm ${i + 1}`}
                className="relative h-[46px] w-[62px] flex-none overflow-hidden rounded-[9px] border-2 transition-all duration-150"
                style={{
                  borderColor: i === gi ? "#1878AC" : "transparent",
                  opacity: i === gi ? 1 : 0.65,
                  background: hasImg ? "#000" : grad(listing.category, i),
                }}
              >
                {hasImg && isVideo(listing.images[i]) ? (
                  <video src={`${listing.images[i]}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
                ) : hasImg ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={listing.images[i]} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : null}
              </button>
            ))}
          </div>

          <div className="px-5 pb-5 pt-2">
            <h2 className="mb-1 mt-2 text-xl font-extrabold tracking-[-.3px]">{listing.title}</h2>
            <div className="text-[12.5px] font-semibold text-muted2">
              {listing.region} • {listing.timeLabel} • {listing.views} marta koʻrildi
            </div>
            <div className="my-[15px] h-px bg-[#EEEBE2]" />
            <h3 className="mb-[10px] text-xs font-extrabold tracking-[.07em] text-muted">XUSUSIYATLARI</h3>
            <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))]">
              {listing.params.map(([label, value]) => (
                <div key={label} className="rounded-[10px] bg-cell px-[11px] py-2">
                  <div className="text-[11.5px] font-semibold text-muted2">{label}</div>
                  <div className="mt-[2px] text-[13.5px] font-bold">{value}</div>
                </div>
              ))}
            </div>
            <h3 className="mb-2 mt-[18px] text-xs font-extrabold tracking-[.07em] text-muted">TAVSIF</h3>
            <p className="m-0 text-sm leading-[1.65] text-body2">{listing.description}</p>
            <div className="mt-[18px] flex flex-wrap justify-between gap-2 text-xs text-muted2">
              <span>
                Eʼlon ID: {listing.id} • {listing.dateLabel}
              </span>
              <button
                onClick={() => setReportOpen(true)}
                className="text-xs font-semibold text-[#B4574A] hover:underline"
              >
                Shikoyat qilish
              </button>
            </div>

            {listing.similar.length > 0 && (
              <>
                <div className="mb-[14px] mt-4 h-px bg-[#EEEBE2]" />
                <h3 className="mb-[10px] text-xs font-extrabold tracking-[.07em] text-muted">
                  OʻXSHASH EʼLONLAR
                </h3>
                <div className="no-scrollbar flex gap-[10px] overflow-x-auto pb-1">
                  {listing.similar.map((sm) => (
                    <div
                      key={sm.id}
                      onClick={() => onOpenSimilar(sm.id)}
                      className="w-[150px] flex-none cursor-pointer overflow-hidden rounded-xl border border-line bg-white transition-all duration-150 hover:-translate-y-[2px] hover:shadow-[0_6px_14px_-6px_rgba(23,36,32,.25)]"
                    >
                      <div className="relative aspect-[4/3]">
                        <MediaFill category={sm.category} images={sm.images} iconSize={38} strokeWidth={1.5} />
                      </div>
                      <div className="px-[10px] pb-[10px] pt-2">
                        <div className="text-[13px] font-extrabold">{fmtPrice(sm.price, currency)}</div>
                        <div className="mt-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[11.5px] font-medium text-body2">
                          {sm.title}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Oʻng: sticky panel */}
        <div className="sticky top-[22px] flex min-w-[270px] flex-[1_1_300px] flex-col gap-[13px] self-start">
          <div className="rounded-2xl border border-line bg-white p-[18px]">
            <div className="text-[26px] font-extrabold tracking-[-.5px]">{fmtPrice(listing.price, currency)}</div>
            <div className="mt-[3px] text-[12.5px] font-semibold text-muted2">{listing.region}</div>
            <div className="mt-[15px] flex flex-col gap-[9px]">
              {onChat && (
                <button
                  onClick={onChat}
                  className="flex items-center justify-center gap-2 rounded-xl bg-primary py-[13px] text-[14.5px] font-bold text-white shadow-[0_6px_16px_-6px_rgba(24,120,172,.55)] transition-all duration-150 hover:bg-primary-dark active:scale-[.98]"
                >
                  <MessageCircle size={17} strokeWidth={2} />
                  Xabar yozish
                </button>
              )}
              <a
                href={`https://t.me/${s.tgUsername}`}
                target="_blank"
                rel="noopener"
                className="flex items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#2AABEE,#229ED9)] py-[13px] text-[14.5px] font-bold text-white no-underline shadow-[0_6px_16px_-6px_rgba(42,171,238,.6)] transition-all duration-150 hover:brightness-[1.07] hover:text-white active:scale-[.98]"
              >
                <Send size={17} strokeWidth={2} />
                Telegram orqali yozish
              </a>
              <button
                onClick={() => {
                  if (!phoneShown) setPhoneShown(true);
                  else window.open("tel:" + s.phone.replace(/[^+\d]/g, ""));
                }}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-primary py-3 text-[14.5px] font-bold text-primary transition-all duration-150 hover:bg-primary-soft active:scale-[.98]"
              >
                <Phone size={16} strokeWidth={2} />
                {phoneShown ? s.phone : "Telefon raqamni koʻrsatish"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center gap-[11px]">
              <div className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-full bg-primary-soft text-[17px] font-extrabold text-primary">
                {s.name[0]}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-[5px] text-[14.5px] font-bold">
                  {s.name}
                  {s.verified && <BadgeCheck size={15} fill="#1878AC" stroke="#FFFFFF" strokeWidth={2} />}
                </div>
                <div className="mt-[1px] text-xs font-semibold text-muted2">
                  @{s.tgUsername} • {s.memberSince}-yildan
                </div>
              </div>
            </div>
            <div className="mt-[11px] flex items-center justify-between gap-2 border-t border-[#F0EDE4] pt-[11px]">
              <span className="flex items-center gap-[5px] text-[13.5px] font-extrabold">
                <Star size={15} fill="#F5A623" stroke="#F5A623" strokeWidth={1} />
                {s.rating.toFixed(1)}{" "}
                <span className="text-xs font-semibold text-muted2">({s.reviews} baho)</span>
              </span>
              <button
                onClick={() => flash("Sotuvchi profili tez orada")}
                className="text-[12.5px] font-bold text-primary hover:underline"
              >
                Barcha eʼlonlari
              </button>
            </div>
          </div>

          <div className="rounded-[14px] border border-[#F0E2B6] bg-[#FFF7E2] px-[13px] py-[11px] text-xs leading-[1.55] text-[#7A6420]">
            <b>Xavfsizlik:</b> hayvonni koʻrmasdan turib oldindan toʻlov qilmang. Uchrashuvni ochiq
            va odamlar bor joyda belgilang.
          </div>
        </div>
      </div>

      {reportOpen && (
        <ReportModal listingId={listing.id} onClose={() => setReportOpen(false)} flash={flash} />
      )}

      {lightbox && hasImg && (
        <Lightbox items={listing.images} index={gi} onClose={() => setLightbox(false)} />
      )}
    </div>
  );
}
