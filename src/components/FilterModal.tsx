"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export type Filters = {
  min: string;
  max: string;
  gender: "all" | "e" | "u";
  vaccinatedOnly: boolean;
};

export const EMPTY_FILTERS: Filters = { min: "", max: "", gender: "all", vaccinatedOnly: false };

export function activeFilterCount(f: Filters) {
  return (f.min || f.max ? 1 : 0) + (f.gender !== "all" ? 1 : 0) + (f.vaccinatedOnly ? 1 : 0);
}

const digits = (v: string) => v.replace(/[^\d]/g, "");

export default function FilterModal({
  filters,
  onChange,
  resultCount,
  currency,
  onClose,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  resultCount: number;
  currency?: string;
  onClose: () => void;
}) {
  // Boshqa modallar kabi fon skrollini qulflaymiz
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (document.body.style.overflow === "hidden") {
        document.body.style.overflow = prev;
      }
    };
  }, []);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="anim-fade-fast fixed inset-0 z-[75] flex items-end justify-center bg-[rgba(20,26,22,.5)] p-0 backdrop-blur-[2px] md:items-center md:p-5"
    >
      <div className="anim-up-med w-full max-w-[430px] rounded-t-[18px] bg-white p-[18px] md:rounded-[18px]">
        <div className="mb-[14px] flex items-center justify-between">
          <span className="text-base font-extrabold">Filtrlar</span>
          <button
            onClick={onClose}
            aria-label="Yopish"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-input2 hover:bg-[#E5E2D6]"
          >
            <X size={14} strokeWidth={2.4} className="text-body" />
          </button>
        </div>

        <div className="mb-[7px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
          NARX ({(currency ?? "soʻm").toUpperCase()})
        </div>
        <div className="flex gap-2">
          <input
            value={filters.min}
            onChange={(e) => onChange({ ...filters, min: digits(e.target.value) })}
            placeholder="dan"
            inputMode="numeric"
            className="h-[42px] min-w-0 flex-1 rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 outline-none transition-all duration-150 focus:border-primary focus:bg-white"
          />
          <input
            value={filters.max}
            onChange={(e) => onChange({ ...filters, max: digits(e.target.value) })}
            placeholder="gacha"
            inputMode="numeric"
            className="h-[42px] min-w-0 flex-1 rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 outline-none transition-all duration-150 focus:border-primary focus:bg-white"
          />
        </div>

        <div className="mb-[7px] mt-[14px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
          JINSI
        </div>
        <div className="flex gap-[6px]">
          {(
            [
              ["all", "Hammasi"],
              ["e", "Erkak"],
              ["u", "Urgʻochi"],
            ] as const
          ).map(([id, label]) => {
            const on = filters.gender === id;
            return (
              <button
                key={id}
                onClick={() => onChange({ ...filters, gender: id })}
                className={`h-9 rounded-full border-[1.5px] px-[15px] text-[13px] transition-all duration-150 active:scale-[.96] ${
                  on
                    ? "border-primary bg-primary font-extrabold text-white"
                    : "border-line2 bg-white font-semibold text-body"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-cell p-3">
          <span className="text-sm font-semibold">Faqat emlanganlar</span>
          <button
            onClick={() => onChange({ ...filters, vaccinatedOnly: !filters.vaccinatedOnly })}
            role="switch"
            aria-checked={filters.vaccinatedOnly}
            className={`relative h-[26px] w-[44px] flex-none rounded-full transition-colors duration-200 ${
              filters.vaccinatedOnly ? "bg-primary" : "bg-[#D8D5CA]"
            }`}
          >
            <span
              className="absolute top-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-[left] duration-200"
              style={{ left: filters.vaccinatedOnly ? 21 : 3 }}
            />
          </button>
        </div>

        <div className="mt-4 flex gap-[10px]">
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="h-11 rounded-xl border-[1.5px] border-line2 px-4 text-[13.5px] font-bold text-body transition-all duration-150 hover:border-[#B4574A] hover:text-[#B4574A]"
          >
            Tozalash
          </button>
          <button
            onClick={onClose}
            className="h-11 flex-1 rounded-xl bg-primary text-sm font-bold text-white transition-all duration-150 hover:bg-primary-dark active:scale-[.98]"
          >
            {resultCount} ta eʼlonni koʻrsatish
          </button>
        </div>
      </div>
    </div>
  );
}
