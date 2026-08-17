"use client";

import { LayoutGrid, List } from "lucide-react";
import type { UiSettings } from "@/lib/types";
import ModalShell from "./ModalShell";

export default function SettingsModal({
  settings,
  onChange,
  onClose,
}: {
  settings: UiSettings;
  onChange: (s: UiSettings) => void;
  onClose: () => void;
}) {
  return (
    <ModalShell title="Sozlamalar" onClose={onClose}>
      <div className="mb-[7px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        EʼLONLAR KOʻRINISHI
      </div>
      <div className="flex gap-[6px]">
        {(
          [
            ["grid", "Katakcha", LayoutGrid],
            ["list", "Roʻyxat", List],
          ] as const
        ).map(([id, label, Icon]) => {
          const on = settings.view === id;
          return (
            <button
              key={id}
              onClick={() => onChange({ ...settings, view: id })}
              className={`flex h-9 items-center gap-[7px] rounded-full border-[1.5px] px-[15px] text-[13px] transition-all duration-150 active:scale-[.96] ${
                on
                  ? "border-primary bg-primary font-extrabold text-white"
                  : "border-line2 bg-white font-semibold text-body"
              }`}
            >
              <Icon size={15} strokeWidth={2} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="mb-[7px] mt-[14px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        VALYUTA BELGISI
      </div>
      <div className="flex gap-[6px]">
        {(["soʻm", "UZS"] as const).map((cur) => {
          const on = settings.currency === cur;
          return (
            <button
              key={cur}
              onClick={() => onChange({ ...settings, currency: cur })}
              className={`h-9 rounded-full border-[1.5px] px-[15px] text-[13px] transition-all duration-150 active:scale-[.96] ${
                on
                  ? "border-primary bg-primary font-extrabold text-white"
                  : "border-line2 bg-white font-semibold text-body"
              }`}
            >
              {cur}
            </button>
          );
        })}
      </div>

      <p className="mb-0 mt-4 rounded-xl bg-cell p-3 text-[12.5px] leading-[1.55] text-muted">
        Sozlamalar shu brauzerda saqlanadi va keyingi tashrifda ham amal qiladi.
      </p>
    </ModalShell>
  );
}
