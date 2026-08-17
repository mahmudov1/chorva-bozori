"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import ModalShell from "./ModalShell";

// Server bilan bir xil roʻyxat (src/app/api/reports/route.ts)
const REASONS = [
  "Aldamchilik / firibgarlik",
  "Notoʻgʻri maʼlumot",
  "Sotilib boʻlgan",
  "Taqiqlangan tovar",
  "Boshqa sabab",
];

export default function ReportModal({
  listingId,
  onClose,
  flash,
}: {
  listingId: string;
  onClose: () => void;
  flash: (m: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!reason || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, reason, comment: comment.trim() }),
      });
      const j = await res.json();
      if (!res.ok) {
        flash(j.error ?? "Xatolik yuz berdi");
        return;
      }
      flash("Shikoyatingiz qabul qilindi. Rahmat!");
      onClose();
    } catch {
      flash("Tarmoq xatosi");
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title="Shikoyat qilish" onClose={onClose}>
      <div className="mb-[7px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        SABABNI TANLANG
      </div>
      <div className="flex flex-col gap-[6px]">
        {REASONS.map((r) => {
          const on = r === reason;
          return (
            <button
              key={r}
              onClick={() => setReason(r)}
              className={`flex items-center justify-between gap-2 rounded-xl border-[1.5px] px-[13px] py-[10px] text-left text-[13.5px] transition-all duration-150 active:scale-[.99] ${
                on
                  ? "border-primary bg-primary-soft font-extrabold text-primary"
                  : "border-line2 bg-white font-semibold text-body"
              }`}
            >
              {r}
              {on && <Check size={16} strokeWidth={2.6} className="flex-none text-primary" />}
            </button>
          );
        })}
      </div>

      <div className="mb-[7px] mt-[14px] text-[11.5px] font-extrabold tracking-[.07em] text-muted">
        IZOH (IXTIYORIY)
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="Muammoni qisqacha yozing…"
        className="w-full resize-none rounded-[10px] border-[1.5px] border-transparent bg-input2 px-3 py-[9px] text-[13.5px] outline-none transition-all duration-150 focus:border-primary focus:bg-white"
      />

      <button
        onClick={submit}
        disabled={!reason || busy}
        className="mt-3 h-[44px] w-full rounded-xl bg-danger text-[14px] font-bold text-white transition-all duration-150 hover:brightness-[1.06] active:scale-[.98] disabled:opacity-50"
      >
        {busy ? "Yuborilmoqda…" : "Shikoyat yuborish"}
      </button>
      <p className="mb-0 mt-[10px] text-[11.5px] leading-[1.5] text-muted">
        Shikoyatlar moderatorlar tomonidan koʻrib chiqiladi. Asossiz shikoyatlar eʼtiborga
        olinmaydi.
      </p>
    </ModalShell>
  );
}
