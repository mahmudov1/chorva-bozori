"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Umumiy modal qobigʻi: overlay + karta, Esc/overlay yopish, body scroll qulfi.
// Mobil: pastdan sheet (rounded-top), desktop: markazda karta — filtr modali uslubida.
export default function ModalShell({
  title,
  onClose,
  children,
  maxWidth = 430,
  zIndex = 85,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: number;
  zIndex?: number;
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // Tashqi kod (masalan, Marketplace popstate handleri) qulfni allaqachon
      // yechgan boʻlsa, "hidden"ni qayta tiklamaymiz
      if (document.body.style.overflow === "hidden") {
        document.body.style.overflow = prevOverflow;
      }
    };
  }, []);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{ zIndex }}
      className="anim-fade-fast fixed inset-0 flex items-end justify-center overflow-y-auto bg-[rgba(20,26,22,.5)] p-0 backdrop-blur-[2px] md:items-center md:p-5"
    >
      <div
        style={{ maxWidth }}
        className="anim-up-med max-h-[92vh] w-full overflow-y-auto rounded-t-[18px] bg-white p-[18px] md:rounded-[18px]"
      >
        <div className="mb-[14px] flex items-center justify-between">
          <span className="text-base font-extrabold">{title}</span>
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-input2 hover:bg-[#E5E2D6]"
          >
            <X size={14} strokeWidth={2.4} className="text-body" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
