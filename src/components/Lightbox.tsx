"use client";

import { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { isVideo } from "@/lib/media";

// To'liq ekran media koʻrgichi (Lightbox / Zoom).
// Qora fon (bg-black/90), markazda object-contain media, X bilan yopiladi,
// bir nechta media boʻlsa strelkalar bilan almashadi.
export default function Lightbox({
  items,
  index = 0,
  onClose,
}: {
  items: string[];
  index?: number;
  onClose: () => void;
}) {
  const [i, setI] = useState(index);
  const count = items.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") onClose();
      if (count > 1 && e.key === "ArrowRight") setI((g) => (g + 1) % count);
      if (count > 1 && e.key === "ArrowLeft") setI((g) => (g - 1 + count) % count);
    };
    // capture: DetailModal'ning oʻz keydown handleridan oldin ushlaymiz
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [count, onClose]);

  if (count === 0) return null;
  const url = items[Math.min(i, count - 1)];
  const go = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation();
    setI((g) => (g + d + count) % count);
  };

  return (
    <div
      onClick={onClose}
      className="anim-fade fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-8"
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        aria-label="Yopish"
        className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-[6px] transition-colors duration-150 hover:bg-white/22 md:right-5 md:top-5"
      >
        <X size={22} strokeWidth={2.4} />
      </button>

      {count > 1 && (
        <>
          <button
            onClick={go(-1)}
            aria-label="Oldingi"
            className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-[6px] transition-colors duration-150 hover:bg-white/22 md:left-5"
          >
            <ChevronLeft size={26} strokeWidth={2.2} />
          </button>
          <button
            onClick={go(1)}
            aria-label="Keyingi"
            className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-[6px] transition-colors duration-150 hover:bg-white/22 md:right-5"
          >
            <ChevronRight size={26} strokeWidth={2.2} />
          </button>
        </>
      )}

      {/* Media markazda, maksimal kattalikda (object-contain), boshqaruv tugmasi bosilganda yopilmasin */}
      {isVideo(url) ? (
        <video
          key={url}
          src={url}
          controls
          autoPlay
          playsInline
          loop
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={url}
          src={url}
          alt=""
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
        />
      )}

      {count > 1 && (
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/12 px-3 py-1 text-[13px] font-semibold text-white backdrop-blur-[6px]">
          {i + 1} / {count}
        </span>
      )}
    </div>
  );
}
